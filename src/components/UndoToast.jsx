// Undo toast notification component
import { useEffect, useState, memo } from 'react';
import './UndoToast.css';

const TOAST_DURATION = 5000; // 5 seconds

/**
 * Undo toast component
 * @param {Object} props
 * @param {Object|null} props.deletedTask - The deleted task
 * @param {() => void} props.onUndo - Undo handler
 * @param {() => void} props.onDismiss - Dismiss handler
 */
function UndoToast({ deletedTask, onUndo, onDismiss }) {
    const [progress, setProgress] = useState(100);

    // Animate progress bar
    useEffect(() => {
        if (!deletedTask) {
            setProgress(100);
            return;
        }

        setProgress(100);
        const startTime = Date.now();

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = Math.max(0, 100 - (elapsed / TOAST_DURATION) * 100);
            setProgress(remaining);

            if (remaining <= 0) {
                clearInterval(interval);
            }
        }, 50);

        return () => clearInterval(interval);
    }, [deletedTask]);

    if (!deletedTask) return null;

    return (
        <div className="undo-toast" role="alert">
            <div className="undo-toast__content">
                <span className="undo-toast__message">
                    Task deleted: <strong>{deletedTask.title}</strong>
                </span>
                <button className="undo-toast__button" onClick={onUndo}>
                    Undo
                </button>
                <button
                    className="undo-toast__close"
                    onClick={onDismiss}
                    aria-label="Dismiss"
                >
                    ×
                </button>
            </div>
            <div className="undo-toast__progress">
                <div
                    className="undo-toast__progress-bar"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
}

export default memo(UndoToast);
