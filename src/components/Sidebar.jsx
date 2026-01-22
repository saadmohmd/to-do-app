// Sidebar component for view navigation
import { memo } from 'react';
import './Sidebar.css';

// View icons (using simple Unicode/emoji for icon-free design)
const VIEW_ICONS = {
    today: '📅',
    upcoming: '📆',
    all: '📋',
    completed: '✓',
};

const VIEWS = [
    { id: 'today', label: 'Today', icon: VIEW_ICONS.today },
    { id: 'upcoming', label: 'Upcoming', icon: VIEW_ICONS.upcoming },
    { id: 'all', label: 'All Tasks', icon: VIEW_ICONS.all },
    { id: 'completed', label: 'Completed', icon: VIEW_ICONS.completed },
];

/**
 * Sidebar navigation component
 * @param {Object} props
 * @param {string} props.currentView - Current active view
 * @param {(view: string) => void} props.onViewChange - View change handler
 * @param {Object} props.counts - Task counts per view
 * @param {boolean} props.isOpen - Whether sidebar is open (mobile)
 * @param {() => void} props.onClose - Close handler (mobile)
 */
function Sidebar({ currentView, onViewChange, counts, isOpen, onClose }) {
    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
                <div className="sidebar__header">
                    <h1 className="sidebar__logo">Tasks</h1>
                    <button
                        className="sidebar__close"
                        onClick={onClose}
                        aria-label="Close menu"
                    >
                        ✕
                    </button>
                </div>

                <nav className="sidebar__nav">
                    <ul className="sidebar__list">
                        {VIEWS.map((view) => (
                            <li key={view.id}>
                                <button
                                    className={`sidebar__item ${currentView === view.id ? 'sidebar__item--active' : ''}`}
                                    onClick={() => {
                                        onViewChange(view.id);
                                        onClose?.();
                                    }}
                                    aria-current={currentView === view.id ? 'page' : undefined}
                                >
                                    <span className="sidebar__icon" aria-hidden="true">
                                        {view.icon}
                                    </span>
                                    <span className="sidebar__label">{view.label}</span>
                                    {counts[view.id] > 0 && (
                                        <span className="sidebar__count">{counts[view.id]}</span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="sidebar__footer">
                    <p className="sidebar__hint">
                        <kbd>Ctrl</kbd>+<kbd>D</kbd> to complete
                    </p>
                </div>
            </aside>
        </>
    );
}

export default memo(Sidebar);
