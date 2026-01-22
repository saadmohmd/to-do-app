// Individual task item component with inline editing
import { useState, useRef, useEffect, memo } from 'react';
import { formatDate, isPast } from '../utils/dateUtils';
import './TaskItem.css';

const PRIORITIES = ['low', 'medium', 'high'];
const TAGS = ['Work', 'Personal', 'Learning'];

/**
 * Task item component
 * @param {Object} props
 * @param {Task} props.task - The task object
 * @param {(updates: Object) => void} props.onUpdate - Update handler
 * @param {() => void} props.onToggle - Toggle completion handler
 * @param {() => void} props.onDelete - Delete handler
 * @param {boolean} props.isSelected - Whether this task is selected
 * @param {(id: string) => void} props.onSelect - Selection handler
 */
function TaskItem({ task, onUpdate, onToggle, onDelete, isSelected, onSelect }) {
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(task.title);
    const [showDetails, setShowDetails] = useState(false);
    const inputRef = useRef(null);

    // Focus input when entering edit mode
    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);

    const handleStartEdit = () => {
        setEditTitle(task.title);
        setIsEditing(true);
    };

    const handleSaveEdit = () => {
        const trimmedTitle = editTitle.trim();
        if (trimmedTitle && trimmedTitle !== task.title) {
            onUpdate({ title: trimmedTitle });
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSaveEdit();
        } else if (e.key === 'Escape') {
            setEditTitle(task.title);
            setIsEditing(false);
        }
    };

    const handleCheckboxChange = () => {
        onToggle();
    };

    const isOverdue = task.dueDate && isPast(task.dueDate) && task.status !== 'completed';

    return (
        <div
            className={`task-item ${task.status === 'completed' ? 'task-item--completed' : ''} ${isSelected ? 'task-item--selected' : ''
                } ${isOverdue ? 'task-item--overdue' : ''}`}
            onClick={() => onSelect?.(task.id)}
            role="listitem"
        >
            <div className="task-item__main">
                {/* Checkbox */}
                <label className="task-item__checkbox">
                    <input
                        type="checkbox"
                        checked={task.status === 'completed'}
                        onChange={handleCheckboxChange}
                        aria-label={`Mark "${task.title}" as ${task.status === 'completed' ? 'pending' : 'completed'}`}
                    />
                    <span className="task-item__checkmark">
                        {task.status === 'completed' && '✓'}
                    </span>
                </label>

                {/* Priority indicator */}
                <span
                    className={`task-item__priority task-item__priority--${task.priority}`}
                    title={`${task.priority} priority`}
                    aria-label={`${task.priority} priority`}
                />

                {/* Title */}
                {isEditing ? (
                    <input
                        ref={inputRef}
                        type="text"
                        className="task-item__title-input"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onBlur={handleSaveEdit}
                        aria-label="Edit task title"
                    />
                ) : (
                    <span
                        className="task-item__title"
                        onDoubleClick={handleStartEdit}
                        title="Double-click to edit"
                    >
                        {task.title}
                    </span>
                )}

                {/* Meta info */}
                <div className="task-item__meta">
                    {task.tag && (
                        <span className={`task-item__tag task-item__tag--${task.tag.toLowerCase()}`}>
                            {task.tag}
                        </span>
                    )}
                    {task.dueDate && (
                        <span className={`task-item__date ${isOverdue ? 'task-item__date--overdue' : ''}`}>
                            {formatDate(task.dueDate)}
                        </span>
                    )}
                </div>

                {/* Actions */}
                <div className="task-item__actions">
                    <button
                        className="task-item__action"
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowDetails(!showDetails);
                        }}
                        title="More options"
                        aria-label="More options"
                    >
                        ⋯
                    </button>
                    <button
                        className="task-item__action task-item__action--delete"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        title="Delete task"
                        aria-label="Delete task"
                    >
                        ×
                    </button>
                </div>
            </div>

            {/* Expanded details */}
            {showDetails && (
                <div className="task-item__details">
                    {/* Description */}
                    <div className="task-item__field">
                        <label className="task-item__label">Description</label>
                        <textarea
                            className="task-item__textarea"
                            value={task.description || ''}
                            onChange={(e) => onUpdate({ description: e.target.value })}
                            placeholder="Add a description..."
                            rows={2}
                        />
                    </div>

                    {/* Priority */}
                    <div className="task-item__field">
                        <label className="task-item__label">Priority</label>
                        <div className="task-item__buttons">
                            {PRIORITIES.map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    className={`task-item__priority-btn task-item__priority-btn--${p} ${task.priority === p ? 'task-item__priority-btn--active' : ''
                                        }`}
                                    onClick={() => onUpdate({ priority: p })}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Due date */}
                    <div className="task-item__field">
                        <label className="task-item__label">Due date</label>
                        <input
                            type="date"
                            className="task-item__date-input"
                            value={task.dueDate || ''}
                            onChange={(e) => onUpdate({ dueDate: e.target.value || null })}
                        />
                    </div>

                    {/* Tag */}
                    <div className="task-item__field">
                        <label className="task-item__label">Tag</label>
                        <div className="task-item__buttons">
                            {TAGS.map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    className={`task-item__tag-btn ${task.tag === t ? 'task-item__tag-btn--active' : ''
                                        }`}
                                    onClick={() => onUpdate({ tag: task.tag === t ? null : t })}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default memo(TaskItem);
