// Hook for keyboard shortcuts
import { useEffect, useCallback } from 'react';

/**
 * Custom hook for registering keyboard shortcuts
 * @param {Object} shortcuts - Map of key combinations to handlers
 * @param {boolean} enabled - Whether shortcuts are active
 */
export function useKeyboard(shortcuts, enabled = true) {
    const handleKeyDown = useCallback((event) => {
        if (!enabled) return;

        // Don't trigger shortcuts when typing in input fields (unless explicitly allowed)
        const target = event.target;
        const isInputField =
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable;

        // Build key combination string
        const keys = [];
        if (event.ctrlKey || event.metaKey) keys.push('mod');
        if (event.shiftKey) keys.push('shift');
        if (event.altKey) keys.push('alt');

        // Normalize key name
        let key = event.key.toLowerCase();
        if (key === ' ') key = 'space';
        if (key === 'arrowup') key = 'up';
        if (key === 'arrowdown') key = 'down';

        keys.push(key);
        const combo = keys.join('+');

        // Check for matching shortcut
        const handler = shortcuts[combo];
        if (handler) {
            // Allow certain shortcuts in input fields
            const allowInInput = handler.allowInInput;
            if (isInputField && !allowInInput) return;

            event.preventDefault();
            const fn = typeof handler === 'function' ? handler : handler.handler;
            fn(event);
        }
    }, [shortcuts, enabled]);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
}

/**
 * Shorthand for common keyboard shortcuts
 * @param {Object} handlers - Shortcut handlers
 * @returns {Object} Formatted shortcuts object
 */
export function createShortcuts(handlers) {
    return {
        'mod+d': handlers.toggleDone,
        'mod+n': handlers.newTask,
        'escape': { handler: handlers.cancel, allowInInput: true },
        'delete': handlers.deleteTask,
        'up': handlers.moveUp,
        'down': handlers.moveDown,
        'e': handlers.edit,
    };
}

export default useKeyboard;
