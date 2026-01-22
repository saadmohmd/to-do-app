// Filter bar component for sorting and filtering
import { memo } from 'react';
import './FilterBar.css';

const SORT_OPTIONS = [
    { value: 'createdAt', label: 'Date Added' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'priority', label: 'Priority' },
];

/**
 * Filter bar component
 * @param {Object} props
 * @param {string} props.sortBy - Current sort option
 * @param {(value: string) => void} props.onSortChange - Sort change handler
 * @param {string|null} props.tagFilter - Current tag filter
 * @param {(value: string|null) => void} props.onTagFilterChange - Tag filter handler
 * @param {string[]} props.availableTags - Available tags
 * @param {boolean} props.hideCompleted - Whether completed tasks are hidden
 * @param {(value: boolean) => void} props.onHideCompletedChange - Hide completed handler
 * @param {string} props.view - Current view
 */
function FilterBar({
    sortBy,
    onSortChange,
    tagFilter,
    onTagFilterChange,
    availableTags,
    hideCompleted,
    onHideCompletedChange,
    view
}) {
    return (
        <div className="filter-bar">
            {/* Sort dropdown */}
            <div className="filter-bar__group">
                <label htmlFor="sort-select" className="filter-bar__label">
                    Sort by
                </label>
                <select
                    id="sort-select"
                    className="filter-bar__select"
                    value={sortBy}
                    onChange={(e) => onSortChange(e.target.value)}
                >
                    {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Tag filter */}
            {availableTags.length > 0 && (
                <div className="filter-bar__group">
                    <label htmlFor="tag-select" className="filter-bar__label">
                        Tag
                    </label>
                    <select
                        id="tag-select"
                        className="filter-bar__select"
                        value={tagFilter || ''}
                        onChange={(e) => onTagFilterChange(e.target.value || null)}
                    >
                        <option value="">All Tags</option>
                        {availableTags.map((tag) => (
                            <option key={tag} value={tag}>
                                {tag}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Hide completed toggle - only show in 'all' view */}
            {view === 'all' && (
                <label className="filter-bar__toggle">
                    <input
                        type="checkbox"
                        checked={hideCompleted}
                        onChange={(e) => onHideCompletedChange(e.target.checked)}
                    />
                    <span className="filter-bar__toggle-label">Hide completed</span>
                </label>
            )}
        </div>
    );
}

export default memo(FilterBar);
