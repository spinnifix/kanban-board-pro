import React, { useEffect, useState } from 'react';
import { 
    DndContext, 
    DragOverlay, 
    closestCorners, 
    KeyboardSensor, 
    PointerSensor, 
    useSensor, 
    useSensors,
} from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { KanbanColumn } from '../components/KanbanColumn';
import { TaskCard } from '../components/TaskCard';
import type { Task, ColumnType } from '../types';
import { getTasks, createTask, deleteTask, moveTask, updateTaskPriority } from '../api/axios';

interface Props {
    exportTrigger: number;
    refreshTrigger?: number;
}

export const KanbanBoard = ({ exportTrigger, refreshTrigger }: Props) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);

    useEffect(() => {
        fetchTasks();
    }, [refreshTrigger]);

    useEffect(() => {
        if (exportTrigger > 0) {
            const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const downloadAnchorNode = document.createElement('a');
            downloadAnchorNode.href = url;
            downloadAnchorNode.download = `kanban_export_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(downloadAnchorNode);
            downloadAnchorNode.click();
            downloadAnchorNode.remove();
            URL.revokeObjectURL(url);
        }
    }, [exportTrigger]);

    const fetchTasks = async () => {
        try {
            const data = await getTasks();
            setTasks(data);
        } catch (error) {
            console.error("Failed to fetch tasks", error);
        }
    };

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    // Handle moving visually between columns
    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveTask = active.data.current?.task;
        const isOverTask = over.data.current?.task;

        if (!isActiveTask) return;

        // 1. Dropping over another Task
        if (isActiveTask && isOverTask) {
            if (isActiveTask.columnId !== isOverTask.columnId) {
                setTasks((items) => {
                    const activeIndex = items.findIndex((t) => t.id === activeId);
                    const overIndex = items.findIndex((t) => t.id === overId);
                    
                    // Visually move the item to the new column immediately
                    return arrayMove(items, activeIndex, overIndex).map(t => 
                        t.id === activeId ? { ...t, columnId: isOverTask.columnId } : t
                    );
                });
            }
        }

        // 2. Dropping over an Empty Column
        const isOverColumn = ['todo', 'inprogress', 'done'].includes(overId as string);
        if (isActiveTask && isOverColumn) {
             if (isActiveTask.columnId !== overId) {
                setTasks((items) => {
                    const activeIndex = items.findIndex((t) => t.id === activeId);
                    return items.map((t, index) => 
                        index === activeIndex ? { ...t, columnId: overId as ColumnType } : t
                    );
                });
             }
        }
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        // Find positions in the current array
        const oldIndex = tasks.findIndex((t) => t.id === activeId);
        const newIndex = tasks.findIndex((t) => t.id === overId);

        // 1. Create the new sorted array
        let newTasks = arrayMove(tasks, oldIndex, newIndex);
        
        // Find the moved task and its new column
        const movedTask = newTasks.find(t => t.id === activeId);
        
        // Determine correct final column
        let finalColumnId = movedTask?.columnId;
        
        // If dropped on a column container, use that ID. If dropped on a task, use that task's column.
        if (['todo', 'inprogress', 'done'].includes(overId)) {
            finalColumnId = overId as ColumnType;
        } else {
            const overTask = tasks.find(t => t.id === overId);
            if (overTask) finalColumnId = overTask.columnId;
        }

        if (!movedTask || !finalColumnId) return;

        // 2. Calculate the new Order Index
        const columnTasks = newTasks.filter(t => t.columnId === finalColumnId);
        const indexInColumn = columnTasks.findIndex(t => t.id === activeId);
        
        const prevTask = columnTasks[indexInColumn - 1];
        const nextTask = columnTasks[indexInColumn + 1];

        let newOrderIndex = Date.now(); // Default fallback

        if (!prevTask && !nextTask) {
            newOrderIndex = Date.now();
        } else if (!prevTask && nextTask) {
            // Top of list: slightly smaller than the top item
            newOrderIndex = nextTask.orderIndex - 10000; 
        } else if (prevTask && !nextTask) {
            // Bottom of list: slightly larger than bottom item
            newOrderIndex = prevTask.orderIndex + 10000;
        } else if (prevTask && nextTask) {
            // Middle: Average of the two
            newOrderIndex = (prevTask.orderIndex + nextTask.orderIndex) / 2;
        }

        // 3. CRITICAL FIX: Update Local State AND Send to Server
        // We must update the task's column AND its orderIndex in our local state
        // so that future drags calculate correctly without needing a refresh.
        const optimisticTasks = newTasks.map(t => 
            t.id === activeId 
                ? { ...t, columnId: finalColumnId!, orderIndex: newOrderIndex } 
                : t
        );
        
        setTasks(optimisticTasks); // Update UI instantly

        try {
            await moveTask(movedTask.id, finalColumnId, newOrderIndex);
            console.log(`Saved move: ${movedTask.title} -> ${newOrderIndex}`);
        } catch (err) {
            console.error("Move failed", err);
            fetchTasks(); // Revert on error
        }
    };

    const handleAddTask = async (columnId: string) => {
        const title = prompt("Enter task title:");
        if (!title) return;
        try {
            const newTask = await createTask(title, columnId, 'medium');
            setTasks([...tasks, newTask]);
        } catch (err) {
            alert("Failed to create task");
        }
    };

    const handleDeleteTask = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        try {
            await deleteTask(id);
            setTasks(tasks.filter(t => t.id !== id));
        } catch (err) {
            alert("Failed to delete task");
        }
    };

    const handleUpdatePriority = async (id: string, newPriority: string) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, priority: newPriority as any } : t));
        try { await updateTaskPriority(id, newPriority); } 
        catch (err) { fetchTasks(); }
    };

    return (
        <DndContext 
            sensors={sensors} 
            collisionDetection={closestCorners} 
            onDragStart={handleDragStart} 
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="flex gap-6 h-full overflow-x-auto pb-4">
                {(['todo', 'inprogress', 'done'] as ColumnType[]).map((colId) => (
                    <KanbanColumn 
                        key={colId}
                        id={colId} 
                        tasks={tasks.filter(t => t.columnId === colId)} 
                        onDeleteTask={handleDeleteTask} 
                        onAddTask={handleAddTask}
                        onUpdatePriority={handleUpdatePriority}
                    />
                ))}
            </div>

            <DragOverlay>
                {activeId ? (
                    <TaskCard 
                        task={tasks.find(t => t.id === activeId)!} 
                        onDelete={() => {}} 
                        onUpdatePriority={() => {}} 
                    />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
};