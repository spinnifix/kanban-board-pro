import axios from 'axios';
import type { Task } from '../types'; // Import Task type if needed

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Note: We point to /api now
});

// 1. Automatic Key Injection (Interceptor)
// Before every request, check if we have a token and attach it.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// --- Auth API ---
export const loginUser = async (username: string, password: string) => {
    const response = await api.post('/login', { username, password });
    return response.data; // Returns { token, userId, username }
};

export const registerUser = async (username: string, password: string, name: string) => {
    const response = await api.post('/register', { username, password, name });
    return response.data;
};

// --- Task API (Protected) ---
export const getTasks = async () => {
    const response = await api.get('/tasks');
    return response.data;
};

export const createTask = async (title: string, columnId: string, priority: string = 'medium') => {
    const response = await api.post('/tasks', { title, columnId, priority });
    return response.data;
};

export const deleteTask = async (id: string) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
};

export const moveTask = async (id: string, columnId: string, orderIndex: number) => {
    const response = await api.put(`/tasks/${id}/move`, { columnId, orderIndex });
    return response.data;
};

export const updateTaskPriority = async (id: string, priority: string) => {
    const response = await api.put(`/tasks/${id}/details`, { priority });
    return response.data;
};

export const importTasks = async (tasks: Task[]) => {
    const response = await api.post('/tasks/import', tasks);
    return response.data;
};