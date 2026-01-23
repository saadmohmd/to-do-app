// Main App component
import { useState, useCallback, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import FilterBar from './components/FilterBar';
import UndoToast from './components/UndoToast';
import { useTasks } from './hooks/useTasks';
import { useKeyboard } from './hooks/useKeyboard';
import { filterByView, filterByTag, sortTasks, getUniqueTags, getTaskCounts } from './utils/taskUtils';
import './App.css';

// View configuration
const VIEW_TITLES = {
  today: 'Today',
  upcoming: 'Upcoming',
  all: 'All Tasks',
  completed: 'Completed',
};

const VIEW_EMPTY_MESSAGES = {
  today: 'No tasks for today',
  upcoming: 'No upcoming tasks',
  all: 'No tasks yet',
  completed: 'No completed tasks',
};

function App() {
  // State
  const [currentView, setCurrentView] = useState('today');
  const [sortBy, setSortBy] = useState('createdAt');
  const [tagFilter, setTagFilter] = useState(null);
  const [hideCompleted, setHideCompleted] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Task management
  const {
    tasks,
    deletedTask,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    undoDelete,
    dismissUndo,
    clearTasks,
  } = useTasks();

  // Derived data
  const taskCounts = useMemo(() => getTaskCounts(tasks), [tasks]);
  const availableTags = useMemo(() => getUniqueTags(tasks), [tasks]);

  // Filter and sort tasks for display
  const displayedTasks = useMemo(() => {
    let filtered = filterByView(tasks, currentView);

    // Apply tag filter
    if (tagFilter) {
      filtered = filterByTag(filtered, tagFilter);
    }

    // Hide completed in 'all' view if toggle is on
    if (currentView === 'all' && hideCompleted) {
      filtered = filtered.filter(t => t.status !== 'completed');
    }

    // Sort
    return sortTasks(filtered, sortBy);
  }, [tasks, currentView, tagFilter, hideCompleted, sortBy]);

  // Keyboard shortcuts
  const handleToggleSelected = useCallback(() => {
    if (selectedTaskId) {
      toggleTask(selectedTaskId);
    }
  }, [selectedTaskId, toggleTask]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedTaskId) {
      deleteTask(selectedTaskId);
      setSelectedTaskId(null);
    }
  }, [selectedTaskId, deleteTask]);

  const handleMoveSelection = useCallback((direction) => {
    const currentIndex = displayedTasks.findIndex(t => t.id === selectedTaskId);
    let newIndex;

    if (direction === 'up') {
      newIndex = currentIndex <= 0 ? displayedTasks.length - 1 : currentIndex - 1;
    } else {
      newIndex = currentIndex >= displayedTasks.length - 1 ? 0 : currentIndex + 1;
    }

    if (displayedTasks[newIndex]) {
      setSelectedTaskId(displayedTasks[newIndex].id);
    }
  }, [displayedTasks, selectedTaskId]);

  useKeyboard({
    'mod+d': handleToggleSelected,
    'delete': handleDeleteSelected,
    'up': () => handleMoveSelection('up'),
    'down': () => handleMoveSelection('down'),
  });

  // Handlers
  const handleAddTask = useCallback(async (taskData) => {
    const newTask = await addTask(taskData);
    if (newTask) {
      setSelectedTaskId(newTask.id);
    }
  }, [addTask]);

  return (
    <div className="app">
      {/* Sidebar */}
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        counts={taskCounts}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main content */}
      <main className="main">
        {/* Mobile header */}
        <header className="main__header">
          <button
            className="main__menu-btn"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <h2 className="main__title">{VIEW_TITLES[currentView]}</h2>
          <button className="main__clear-btn" onClick={clearTasks}>
            Clear All
          </button>
        </header>

        <div className="main__content">
          {/* Desktop title */}
          <div className="main__title-wrapper">
            <h2 className="main__title main__title--desktop">
              {VIEW_TITLES[currentView]}
            </h2>
            <button className="main__clear-btn main__clear-btn--desktop" onClick={clearTasks}>
              Clear All
            </button>
          </div>

          {/* Task input - only show for non-completed views */}
          {currentView !== 'completed' && (
            <TaskInput onAdd={handleAddTask} />
          )}

          {/* Filter bar */}
          <FilterBar
            sortBy={sortBy}
            onSortChange={setSortBy}
            tagFilter={tagFilter}
            onTagFilterChange={setTagFilter}
            availableTags={availableTags}
            hideCompleted={hideCompleted}
            onHideCompletedChange={setHideCompleted}
            view={currentView}
          />

          {/* Task list */}
          <TaskList
            tasks={displayedTasks}
            onUpdate={updateTask}
            onToggle={toggleTask}
            onDelete={deleteTask}
            selectedId={selectedTaskId}
            onSelect={setSelectedTaskId}
            emptyMessage={VIEW_EMPTY_MESSAGES[currentView]}
          />
        </div>
      </main>

      {/* Undo toast */}
      <UndoToast
        deletedTask={deletedTask}
        onUndo={undoDelete}
        onDismiss={dismissUndo}
      />
    </div>
  );
}

export default App;
