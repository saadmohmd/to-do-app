// Task utility functions for filtering, sorting, and manipulation
import { isToday, isUpcoming, isPast } from './dateUtils';

/**
 * Generate a unique ID for a task
 * @returns {string}
 */
export function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new task object with defaults
 * @param {Partial<Task>} data - Task data overrides
 * @returns {Task}
 */
export function createTask(data = {}) {
    return {
        id: generateId(),
        title: '',
        description: '',
        status: 'pending',
        priority: 'medium',
        dueDate: null,
        tag: null,
        createdAt: new Date().toISOString(),
        completedAt: null,
        ...data,
    };
}

/**
 * Priority order for sorting (higher = more important)
 */
const PRIORITY_ORDER = {
    high: 3,
    medium: 2,
    low: 1,
};

/**
 * Filter tasks by view type
 * @param {Task[]} tasks - All tasks
 * @param {string} view - View type: 'today', 'upcoming', 'all', 'completed'
 * @returns {Task[]}
 */
export function filterByView(tasks, view) {
    switch (view) {
        case 'today':
            // Tasks due today or overdue, excluding completed
            return tasks.filter(task =>
                task.status !== 'completed' &&
                (isToday(task.dueDate) || isPast(task.dueDate) || !task.dueDate)
            );

        case 'upcoming':
            // Tasks with future due dates (including today), excluding completed
            return tasks.filter(task =>
                task.status !== 'completed' &&
                task.dueDate &&
                isUpcoming(task.dueDate)
            );

        case 'completed':
            return tasks.filter(task => task.status === 'completed');

        case 'all':
        default:
            return tasks.filter(task => task.status !== 'completed');
    }
}

/**
 * Filter tasks by tag
 * @param {Task[]} tasks - Tasks to filter
 * @param {string|null} tag - Tag to filter by, null for all
 * @returns {Task[]}
 */
export function filterByTag(tasks, tag) {
    if (!tag) return tasks;
    return tasks.filter(task => task.tag === tag);
}

/**
 * Sort tasks by priority (high to low)
 * @param {Task[]} tasks - Tasks to sort
 * @returns {Task[]}
 */
export function sortByPriority(tasks) {
    return [...tasks].sort((a, b) => {
        return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
    });
}

/**
 * Sort tasks by due date (earliest first, null dates last)
 * @param {Task[]} tasks - Tasks to sort
 * @returns {Task[]}
 */
export function sortByDueDate(tasks) {
    return [...tasks].sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
    });
}

/**
 * Sort tasks by creation date (newest first)
 * @param {Task[]} tasks - Tasks to sort
 * @returns {Task[]}
 */
export function sortByCreatedAt(tasks) {
    return [...tasks].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
}

/**
 * Apply sorting based on sort type
 * @param {Task[]} tasks - Tasks to sort
 * @param {string} sortBy - Sort type: 'priority', 'dueDate', 'createdAt'
 * @returns {Task[]}
 */
export function sortTasks(tasks, sortBy) {
    switch (sortBy) {
        case 'priority':
            return sortByPriority(tasks);
        case 'dueDate':
            return sortByDueDate(tasks);
        case 'createdAt':
        default:
            return sortByCreatedAt(tasks);
    }
}

/**
 * Get unique tags from all tasks
 * @param {Task[]} tasks - All tasks
 * @returns {string[]}
 */
export function getUniqueTags(tasks) {
    const tags = new Set(tasks.map(t => t.tag).filter(Boolean));
    return Array.from(tags).sort();
}

/**
 * Count tasks by view
 * @param {Task[]} tasks - All tasks
 * @returns {Object}
 */
export function getTaskCounts(tasks) {
    return {
        today: filterByView(tasks, 'today').length,
        upcoming: filterByView(tasks, 'upcoming').length,
        all: filterByView(tasks, 'all').length,
        completed: filterByView(tasks, 'completed').length,
    };
}
