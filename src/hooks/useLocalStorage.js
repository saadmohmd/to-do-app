// Hook for syncing state with localStorage
import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook that syncs state with localStorage
 * @param {string} key - localStorage key
 * @param {T} initialValue - Default value if key doesn't exist
 * @returns {[T, (value: T | ((prev: T) => T)) => void]}
 * @template T
 */
export function useLocalStorage(key, initialValue) {
    // Initialize state with value from localStorage or initialValue
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    // Update localStorage when state changes
    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue));
        } catch (error) {
            console.error(`Error setting localStorage key "${key}":`, error);
        }
    }, [key, storedValue]);

    // Memoized setter that supports both direct values and updater functions
    const setValue = useCallback((value) => {
        setStoredValue((prev) => {
            const newValue = value instanceof Function ? value(prev) : value;
            return newValue;
        });
    }, []);

    return [storedValue, setValue];
}

export default useLocalStorage;
