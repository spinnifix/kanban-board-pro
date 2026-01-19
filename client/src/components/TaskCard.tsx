import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2, GripVertical } from 'lucide-react';
import type { Task } from '../types';

interface Props {
    task: Task;
    onDelete: (id: string) => void;
    onUpdatePriority: (id: string, newPriority: string) => void;
}

const PRIORITY_COLORS: Record<string, string> = {
    high: "bg-red-100 text-red-700 border-red-200",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    low: "bg-green-100 text-green-700 border-green-200"
};

export const TaskCard = ({ task, onDelete, onUpdatePriority }: Props) => {
    // 👇 CHANGED: useSortable instead of useDraggable
    const { 
        attributes, 
        listeners, 
        setNodeRef, 
        transform, 
        transition,
        isDragging 
    } = useSortable({
        id: task.id,
        data: { task },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1, // Fade out original while dragging
    };

    const cyclePriority = (e: React.MouseEvent) => {
        e.stopPropagation();
        const next = task.priority === 'low' ? 'medium' : task.priority === 'medium' ? 'high' : 'low';
        onUpdatePriority(task.id, next);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 group hover:shadow-md transition-all flex items-start justify-between gap-2 cursor-grab active:cursor-grabbing touch-none relative"
        >
            <div className="flex justify-between items-start w-full">
                <div className="flex flex-col gap-2 w-full">
                    <div className="flex items-center justify-between w-full">
                         {/* Grip & Priority Badge */}
                        <div className="flex items-center gap-2">
                            <GripVertical className="w-4 h-4 text-gray-400" />
                            <span 
                                onPointerDown={(e) => e.stopPropagation()} // Prevent drag when clicking badge
                                onClick={cyclePriority}
                                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border cursor-pointer select-none ${PRIORITY_COLORS[task.priority || 'medium']}`}
                            >
                                {task.priority || 'medium'}
                            </span>
                        </div>
                        
                        {/* Delete Button */}
                        <button 
                            onPointerDown={(e) => { 
                                e.stopPropagation(); 
                                onDelete(task.id); 
                            }}
                            className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                    
                    {/* Task Title */}
                    <p className="text-gray-700 font-medium text-sm pl-6 break-words">{task.title}</p>
                </div>
            </div>
        </div>
    );
};