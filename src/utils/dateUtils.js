// Date utility functions for the To-Do app

/**
 * Get today's date at midnight (start of day)
 * @returns {Date}
 */
export function getToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/**
 * Check if a date string represents today
 * @param {string|null} dateStr - ISO date string
 * @returns {boolean}
 */
export function isToday(dateStr) {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const today = getToday();
  return date.toDateString() === today.toDateString();
}

/**
 * Check if a date string represents tomorrow
 * @param {string|null} dateStr - ISO date string
 * @returns {boolean}
 */
export function isTomorrow(dateStr) {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const tomorrow = getToday();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return date.toDateString() === tomorrow.toDateString();
}

/**
 * Check if a date is in the past (before today)
 * @param {string|null} dateStr - ISO date string
 * @returns {boolean}
 */
export function isPast(dateStr) {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);
  return date < getToday();
}

/**
 * Check if a date is upcoming (today or future)
 * @param {string|null} dateStr - ISO date string
 * @returns {boolean}
 */
export function isUpcoming(dateStr) {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);
  return date >= getToday();
}

/**
 * Check if a date is within the next 7 days
 * @param {string|null} dateStr - ISO date string
 * @returns {boolean}
 */
export function isThisWeek(dateStr) {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const today = getToday();
  const weekFromNow = new Date(today);
  weekFromNow.setDate(weekFromNow.getDate() + 7);
  return date >= today && date <= weekFromNow;
}

/**
 * Format a date string for display
 * Shows "Today", "Tomorrow", or formatted date
 * @param {string|null} dateStr - ISO date string
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  
  if (isToday(dateStr)) return 'Today';
  if (isTomorrow(dateStr)) return 'Tomorrow';
  
  const date = new Date(dateStr);
  const today = getToday();
  const diffDays = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
  
  // If within 7 days, show day name
  if (diffDays > 0 && diffDays <= 7) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  
  // Otherwise show "Jan 22" format
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Format a date for the date input (YYYY-MM-DD)
 * @param {Date} date
 * @returns {string}
 */
export function toInputDate(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Get today's date as input format string
 * @returns {string}
 */
export function getTodayString() {
  return toInputDate(new Date());
}
