import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import {
    getTasksRealtime,
    addTask as firebaseAddTask,
    updateTask as firebaseUpdateTask,
    deleteTask as firebaseDeleteTask,
    toggleTaskStatus as firebaseToggleTaskStatus,
    Task,
} from '../services/firebaseTaskService';

interface TaskContextType {
    tasks: Task[];
    isLoading: boolean;
    addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
    updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
    deleteTask: (id: string) => Promise<void>;
    toggleTaskStatus: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    // Setup real-time listener
    useEffect(() => {
        if (!user?.nim) {
            setIsLoading(false);
            setTasks([]);
            return;
        }

        setIsLoading(true);

        // Subscribe to real-time updates
        const unsubscribe = getTasksRealtime(user.nim, (updatedTasks) => {
            setTasks(updatedTasks);
            setIsLoading(false);
        });

        // Cleanup listener on unmount
        return () => {
            unsubscribe();
        };
    }, [user?.nim]);

    const addTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
        if (!user?.nim) {
            throw new Error('User not logged in');
        }

        try {
            await firebaseAddTask(user.nim, taskData);
            // Real-time listener will update the UI automatically
        } catch (error: any) {
            // Handle Firebase permission errors gracefully
            if (error?.code === 'permission-denied' || error?.message?.includes('permission')) {
                console.warn('Firestore not available. Task saved locally only.');
                // Add task locally
                const newTask: Task = {
                    ...taskData,
                    id: `local_${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };
                setTasks(prev => [newTask, ...prev]);
            } else {
                console.warn('Error adding task:', error?.message || error);
                throw error;
            }
        }
    };

    const updateTask = async (id: string, updates: Partial<Task>) => {
        if (!user?.nim) {
            throw new Error('User not logged in');
        }

        try {
            await firebaseUpdateTask(user.nim, id, updates);
            // Real-time listener will update the UI automatically
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    };

    const deleteTask = async (id: string) => {
        if (!user?.nim) {
            throw new Error('User not logged in');
        }

        try {
            await firebaseDeleteTask(user.nim, id);
            // Real-time listener will update the UI automatically
        } catch (error) {
            console.error('Error deleting task:', error);
            throw error;
        }
    };

    const toggleTaskStatus = async (id: string) => {
        if (!user?.nim) {
            throw new Error('User not logged in');
        }

        const task = tasks.find(t => t.id === id);
        if (!task) {
            throw new Error('Task not found');
        }

        try {
            await firebaseToggleTaskStatus(user.nim, id, task.status);
            // Real-time listener will update the UI automatically
        } catch (error) {
            console.error('Error toggling task status:', error);
            throw error;
        }
    };

    return (
        <TaskContext.Provider
            value={{
                tasks,
                isLoading,
                addTask,
                updateTask,
                deleteTask,
                toggleTaskStatus,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
}

export function useTasks() {
    const context = useContext(TaskContext);
    if (context === undefined) {
        throw new Error('useTasks must be used within a TaskProvider');
    }
    return context;
}

// Re-export Task type for convenience
export type { Task };
