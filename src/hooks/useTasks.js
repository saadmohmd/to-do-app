// Hook for managing tasks with CRUD operations and undo functionality
import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { createTask } from '../utils/taskUtils';

const STORAGE_KEY = 'todo-app-tasks';
const UNDO_TIMEOUT = 5000; // 5 seconds for undo

/**
 * Custom hook for task management with persistence and undo
 * @returns {Object} Task state and operations
 */
export function useTasks() {
    const [tasks, setTasks] = useLocalStorage(STORAGE_KEY, []);
    const [deletedTask, setDeletedTask] = useState(null);
    const undoTimeoutRef = useRef(null);

    // Clear undo timeout on unmount
    useEffect(() => {
        return () => {
            if (undoTimeoutRef.current) {
                clearTimeout(undoTimeoutRef.current);
            }
        };
    }, []);

    /**
     * Add a new task
     * @param {Partial<Task>} taskData - Task data (title required)
     * @returns {Task} The created task
     */
    const addTask = useCallback((taskData) => {
        const newTask = createTask(taskData);
        setTasks((prev) => [newTask, ...prev]);
        return newTask;
    }, [setTasks]);

    /**
     * Update an existing task
     * @param {string} id - Task ID
     * @param {Partial<Task>} updates - Fields to update
     */
    const updateTask = useCallback((id, updates) => {
        setTasks((prev) =>
            prev.map((task) =>
                task.id === id ? { ...task, ...updates } : task
            )
        );
    }, [setTasks]);

    /**
     * Toggle task completion status
     * @param {string} id - Task ID
     */
    const toggleTask = useCallback((id) => {
        setTasks((prev) =>
            prev.map((task) => {
                if (task.id !== id) return task;
                const newStatus = task.status === 'completed' ? 'pending' : 'completed';
                return {
                    ...task,
                    status: newStatus,
                    completedAt: newStatus === 'completed' ? new Date().toISOString() : null,
                };
            })
        );
    }, [setTasks]);

    /**
     * Delete a task (with undo capability)
     * @param {string} id - Task ID
     */
    const deleteTask = useCallback((id) => {
        // Clear any existing undo timeout
        if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
        }

        // Find and store the task for potential undo
        const taskToDelete = tasks.find((t) => t.id === id);
        if (!taskToDelete) return;

        setDeletedTask(taskToDelete);
        setTasks((prev) => prev.filter((task) => task.id !== id));

        // Set timeout to clear undo option
        undoTimeoutRef.current = setTimeout(() => {
            setDeletedTask(null);
        }, UNDO_TIMEOUT);
    }, [tasks, setTasks]);

    /**
     * Undo the last delete
     */
    const undoDelete = useCallback(() => {
        if (!deletedTask) return;

        // Clear the timeout
        if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
            undoTimeoutRef.current = null;
        }

        // Restore the task
        setTasks((prev) => [deletedTask, ...prev]);
        setDeletedTask(null);
    }, [deletedTask, setTasks]);

    /**
     * Dismiss the undo notification without restoring
     */
    const dismissUndo = useCallback(() => {
        if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
            undoTimeoutRef.current = null;
        }
        setDeletedTask(null);
    }, []);

    /**
     * Get a task by ID
     * @param {string} id - Task ID
     * @returns {Task|undefined}
     */
    const getTask = useCallback((id) => {
        return tasks.find((t) => t.id === id);
    }, [tasks]);

    return {
        tasks,
        deletedTask,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        undoDelete,
        dismissUndo,
        getTask,
    };
}

export default useTasks;
