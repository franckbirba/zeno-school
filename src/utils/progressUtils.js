/**
 * Progress calculation and assignee display utilities for retro-planning tasks.
 */

/**
 * Calculate estimated progress based on elapsed time between start and end dates.
 * Returns 0-100.
 */
export function calculateEstimatedProgress(startDate, endDate) {
  if (!startDate || !endDate) return 0;

  const start = new Date(startDate);
  const end = new Date(endDate);
  const now = new Date();

  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);

  const totalDuration = end - start;
  if (totalDuration <= 0) return now >= end ? 100 : 0;

  const elapsed = now - start;
  if (elapsed <= 0) return 0;
  if (elapsed >= totalDuration) return 100;

  return Math.round((elapsed / totalDuration) * 100);
}

/**
 * Determine if a task is overdue (end date has passed).
 */
export function isTaskOverdue(endDate) {
  if (!endDate) return false;
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  return new Date() > end;
}

/**
 * Get display string for task assignees, falling back to legacy lead field.
 * @param {Object} task - Task with assignees[] and/or lead
 * @param {Array} allIntervenants - Array of { id, firstName, lastName, tag }
 * @returns {string} Comma-separated display names, or legacy lead string
 */
export function getAssigneesDisplay(task, allIntervenants = []) {
  if (task.assignees && task.assignees.length > 0 && allIntervenants.length > 0) {
    const names = task.assignees
      .map(id => allIntervenants.find(p => p.id === id))
      .filter(Boolean)
      .map(p => `${p.firstName} ${p.lastName}`);
    if (names.length > 0) return names.join(', ');
  }
  return task.lead || '';
}
