// Task list component
import { memo } from 'react';
import TaskItem from './TaskItem';
import './TaskList.css';

/**
 * Task list component
 * @param {Object} props
 * @param {Task[]} props.tasks - Tasks to display
 * @param {(id: string, updates: Object) => void} props.onUpdate - Update handler
 * @param {(id: string) => void} props.onToggle - Toggle handler
 * @param {(id: string) => void} props.onDelete - Delete handler
 * @param {string|null} props.selectedId - Currently selected task ID
 * @param {(id: string) => void} props.onSelect - Selection handler
 * @param {string} props.emptyMessage - Message when no tasks
 */
function TaskList({
    tasks,
    onUpdate,
    onToggle,
    onDelete,
    selectedId,
    onSelect,
    emptyMessage = 'No tasks yet'
}) {
    if (tasks.length === 0) {
        return (
            <div className="task-list task-list--empty">
                <div className="task-list__empty">
                    <span className="task-list__empty-icon">📝</span>
                    <p className="task-list__empty-text">{emptyMessage}</p>
                    <p className="task-list__empty-hint">Add a task to get started</p>
                </div>
            </div>
        );
    }

    return (
        <div className="task-list" role="list">
            {tasks.map((task) => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onUpdate={(updates) => onUpdate(task.id, updates)}
                    onToggle={() => onToggle(task.id)}
                    onDelete={() => onDelete(task.id)}
                    isSelected={selectedId === task.id}
                    onSelect={onSelect}
                />
            ))}
        </div>
    );
}

export default memo(TaskList);
