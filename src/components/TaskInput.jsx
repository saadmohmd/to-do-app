// Quick task input component
import { useState, useRef, useEffect, memo } from 'react';
import './TaskInput.css';

const PRIORITIES = ['low', 'medium', 'high'];
const TAGS = ['Work', 'Personal', 'Learning'];

/**
 * Task input component for quick task entry
 * @param {Object} props
 * @param {(task: Object) => void} props.onAdd - Handler for adding new task
 */
function TaskInput({ onAdd }) {
    const [title, setTitle] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');
    const [tag, setTag] = useState('');
    const inputRef = useRef(null);

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleSubmit = (e) => {
        e?.preventDefault();

        const trimmedTitle = title.trim();
        if (!trimmedTitle) return;

        onAdd({
            title: trimmedTitle,
            priority,
            dueDate: dueDate || null,
            tag: tag || null,
        });

        // Reset form
        setTitle('');
        setPriority('medium');
        setDueDate('');
        setTag('');
        setIsExpanded(false);
        inputRef.current?.focus();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        } else if (e.key === 'Escape') {
            setTitle('');
            setIsExpanded(false);
            inputRef.current?.blur();
        }
    };

    const handleFocus = () => {
        setIsExpanded(true);
    };

    return (
        <form className="task-input" onSubmit={handleSubmit}>
            <div className="task-input__main">
                <span className="task-input__icon" aria-hidden="true">+</span>
                <input
                    ref={inputRef}
                    type="text"
                    className="task-input__field"
                    placeholder="Add a task... (press Enter)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={handleFocus}
                    aria-label="New task title"
                />
            </div>

            {isExpanded && title && (
                <div className="task-input__options">
                    {/* Priority selector */}
                    <div className="task-input__group">
                        <label className="task-input__label">Priority</label>
                        <div className="task-input__buttons">
                            {PRIORITIES.map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    className={`task-input__priority task-input__priority--${p} ${priority === p ? 'task-input__priority--active' : ''
                                        }`}
                                    onClick={() => setPriority(p)}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Due date */}
                    <div className="task-input__group">
                        <label className="task-input__label" htmlFor="task-due-date">
                            Due date
                        </label>
                        <input
                            id="task-due-date"
                            type="date"
                            className="task-input__date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>

                    {/* Tag selector */}
                    <div className="task-input__group">
                        <label className="task-input__label">Tag</label>
                        <div className="task-input__buttons">
                            {TAGS.map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    className={`task-input__tag ${tag === t ? 'task-input__tag--active' : ''
                                        }`}
                                    onClick={() => setTag(tag === t ? '' : t)}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="task-input__submit">
                        Add Task
                    </button>
                </div>
            )}
        </form>
    );
}

export default memo(TaskInput);
