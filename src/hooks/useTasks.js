// Hook for managing tasks with CRUD operations and undo functionality
import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { createTask } from '../utils/taskUtils';

const STORAGE_KEY = 'todo-app-tasks';
const UNDO_TIMEOUT = 5000; // 5 seconds for undo
const API_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Custom hook for task management with backend persistence and undo
 * @returns {Object} Task state and operations
 */
export function useTasks() {
    const [tasks, setTasks] = useState([]);
    const [deletedTask, setDeletedTask] = useState(null);
    const undoTimeoutRef = useRef(null);

    // Fetch tasks on mount and setup polling
    useEffect(() => {
        fetchTasks();

        // Poll for updates every 5 seconds
        const pollInterval = setInterval(fetchTasks, 5000);

        return () => {
            clearInterval(pollInterval);
        };
    }, []);

    const fetchTasks = async () => {
        try {
            const response = await fetch(`${API_URL}/tasks`);
            const data = await response.json();
            // Map MongoDB _id to id for frontend compatibility
            const mappedTasks = data.map(task => ({ ...task, id: task._id }));
            setTasks(mappedTasks);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        }
    };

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
    const addTask = useCallback(async (taskData) => {
        try {
            const response = await fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
            const newTask = await response.json();
            const mappedTask = { ...newTask, id: newTask._id };
            setTasks((prev) => [mappedTask, ...prev]);
            return mappedTask;
        } catch (error) {
            console.error('Error adding task:', error);
        }
    }, []);

    /**
     * Update an existing task
     * @param {string} id - Task ID
     * @param {Partial<Task>} updates - Fields to update
     */
    const updateTask = useCallback(async (id, updates) => {
        try {
            const response = await fetch(`${API_URL}/tasks/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            const updatedTask = await response.json();
            const mappedTask = { ...updatedTask, id: updatedTask._id };
            setTasks((prev) =>
                prev.map((task) =>
                    task.id === id ? mappedTask : task
                )
            );
        } catch (error) {
            console.error('Error updating task:', error);
        }
    }, []);

    /**
     * Toggle task completion status
     * @param {string} id - Task ID
     */
    const toggleTask = useCallback(async (id) => {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        const newStatus = task.status === 'completed' ? 'pending' : 'completed';
        await updateTask(id, { status: newStatus });
    }, [tasks, updateTask]);

    /**
     * Delete a task (with undo capability)
     * @param {string} id - Task ID
     */
    const deleteTask = useCallback(async (id) => {
        // Clear any existing undo timeout
        if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
        }

        // Find and store the task for potential undo
        const taskToDelete = tasks.find((t) => t.id === id);
        if (!taskToDelete) return;

        try {
            await fetch(`${API_URL}/tasks/${id}`, { method: 'DELETE' });

            setDeletedTask(taskToDelete);
            setTasks((prev) => prev.filter((task) => task.id !== id));

            // Set timeout to clear undo option
            undoTimeoutRef.current = setTimeout(() => {
                setDeletedTask(null);
            }, UNDO_TIMEOUT);
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    }, [tasks]);

    /**
     * Undo the last delete
     */
    const undoDelete = useCallback(async () => {
        if (!deletedTask) return;

        // Clear the timeout
        if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
            undoTimeoutRef.current = null;
        }

        // Restore the task (re-create in backend)
        try {
            const { id, _id, __v, ...taskData } = deletedTask;
            await addTask(taskData);
            setDeletedTask(null);
        } catch (error) {
            console.error('Error undoing delete:', error);
        }
    }, [deletedTask, addTask]);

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

    /**
     * Delete all tasks
     */
    const clearTasks = useCallback(async () => {
        if (!window.confirm('Are you sure you want to clear all tasks?')) return;

        try {
            const response = await fetch(`${API_URL}/tasks/clear-all`, { method: 'POST' });
            if (response.ok) {
                setTasks([]);
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('Failed to clear tasks:', errorData.message || response.statusText);
                alert(`Failed to clear tasks (Status: ${response.status}). Please wait for the update to finish deploying.`);
            }
        } catch (error) {
            console.error('Error clearing tasks:', error);
            alert('An error occurred while clearing tasks. Check your connection.');
        }
    }, []);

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
        clearTasks,
    };
}

export default useTasks;
