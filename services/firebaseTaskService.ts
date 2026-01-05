import {
    collection,
    doc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    orderBy,
    Unsubscribe,
    Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface Task {
    id: string;
    title: string;
    description: string;
    mataKuliah: string;
    deadline: string;
    status: 'pending' | 'completed';
    createdAt: string;
    updatedAt: string;
}

// Real-time listener for tasks
export const getTasksRealtime = (
    nim: string,
    callback: (tasks: Task[]) => void
): Unsubscribe => {
    const tasksRef = collection(db, `students/${nim}/tasks`);
    const q = query(tasksRef, orderBy('createdAt', 'desc'));

    return onSnapshot(q, (snapshot) => {
        const tasks: Task[] = [];
        snapshot.forEach((doc) => {
            tasks.push({
                id: doc.id,
                ...doc.data(),
            } as Task);
        });
        callback(tasks);
    }, (error) => {
        // Silently handle all errors in development
        if (error.code === 'permission-denied') {
            console.warn('Firestore permissions not configured. Using local data. See FIRESTORE_SETUP.md');
        } else {
            console.warn('Error in tasks real-time listener:', error.message || error);
        }
        callback([]);
    });
};

// Get all tasks (one-time fetch)
export const getTasks = async (nim: string): Promise<Task[]> => {
    try {
        const tasksRef = collection(db, `students/${nim}/tasks`);
        const snapshot = await getDocs(tasksRef);

        const tasks: Task[] = [];
        snapshot.forEach((doc) => {
            tasks.push({
                id: doc.id,
                ...doc.data(),
            } as Task);
        });

        return tasks;
    } catch (error: any) {
        console.warn('Error fetching tasks:', error?.message || error);
        return []; // Return empty array instead of throwing
    }
};

// Add a new task
export const addTask = async (
    nim: string,
    task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
    try {
        const taskId = `task_${Date.now()}`;
        const taskRef = doc(db, `students/${nim}/tasks`, taskId);

        const now = new Date().toISOString();
        await setDoc(taskRef, {
            ...task,
            createdAt: now,
            updatedAt: now,
        });

        console.log('Task added successfully:', taskId);
        return taskId;
    } catch (error: any) {
        console.warn('Error adding task:', error?.message || error);
        throw error;
    }
};

// Update a task
export const updateTask = async (
    nim: string,
    taskId: string,
    updates: Partial<Omit<Task, 'id' | 'createdAt'>>
): Promise<void> => {
    try {
        const taskRef = doc(db, `students/${nim}/tasks`, taskId);

        await updateDoc(taskRef, {
            ...updates,
            updatedAt: new Date().toISOString(),
        });

        console.log('Task updated successfully:', taskId);
    } catch (error: any) {
        console.warn('Error updating task:', error?.message || error);
        throw error;
    }
};

// Delete a task
export const deleteTask = async (nim: string, taskId: string): Promise<void> => {
    try {
        const taskRef = doc(db, `students/${nim}/tasks`, taskId);
        await deleteDoc(taskRef);
        console.log('Task deleted successfully:', taskId);
    } catch (error: any) {
        console.warn('Error deleting task:', error?.message || error);
        throw error;
    }
};

// Toggle task status
export const toggleTaskStatus = async (
    nim: string,
    taskId: string,
    currentStatus: 'pending' | 'completed'
): Promise<void> => {
    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
    await updateTask(nim, taskId, { status: newStatus });
};
