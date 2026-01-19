import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'; // 👈 NEW IMPORTS
import { COLUMN_TITLES } from '../types';
import type { Task, ColumnType } from '../types';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';

interface Props {
    id: ColumnType;
    tasks: Task[];
    onDeleteTask: (id: string) => void;
    onAddTask: (columnId: string) => void;
    onUpdatePriority: (id: string, newPriority: string) => void;
}

export const KanbanColumn = ({ id, tasks, onDeleteTask, onAddTask, onUpdatePriority }: Props) => {
    const { setNodeRef } = useDroppable({
        id: id,
    });

    return (
        <div className="flex flex-col h-full w-80 shrink-0">
            <div className="flex items-center justify-between mb-4 p-2">
                <h2 className="font-bold text-gray-700 flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${
                        id === 'todo' ? 'bg-yellow-400' : 
                        id === 'inprogress' ? 'bg-blue-400' : 'bg-green-400'
                    }`} />
                    {COLUMN_TITLES[id]}
                    <span className="ml-2 text-xs text-gray-400 font-normal bg-gray-100 px-2 py-1 rounded-full">
                        {tasks.length}
                    </span>
                </h2>
                <button 
                    onClick={() => onAddTask(id)}
                    className="p-1 hover:bg-gray-200 rounded text-gray-500 transition-colors"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>

            <div 
                ref={setNodeRef} 
                className="flex-1 bg-gray-50 rounded-xl p-4 flex flex-col gap-3 min-h-[500px] border border-gray-100/50"
            >
                {/* 👇 WRAP TASKS IN SORTABLE CONTEXT */}
                <SortableContext 
                    items={tasks.map(t => t.id)} 
                    strategy={verticalListSortingStrategy}
                >
                    {tasks.map((task) => (
                        <TaskCard 
                            key={task.id} 
                            task={task} 
                            onDelete={onDeleteTask}
                            onUpdatePriority={onUpdatePriority}
                        />
                    ))}
                </SortableContext>
                
                {tasks.length === 0 && (
                    <div className="h-full border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                        Drop items here
                    </div>
                )}
            </div>
        </div>
    );
};