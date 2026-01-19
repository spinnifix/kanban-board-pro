export interface Task {
    id: string;
    title: string;
    columnId: string;
    orderIndex: number;
    priority: 'low' | 'medium' | 'high'; // Added Priority
}

export type ColumnType = "todo" | "inprogress" | "done";

export const COLUMN_TITLES: Record<ColumnType, string> = {
    todo: "To Do",
    inprogress: "In Progress",
    done: "Done"
};