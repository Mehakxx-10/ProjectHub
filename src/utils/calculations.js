// calculations.js — data calculation utilities (implementation pending)

/**
 * computeTaskStats — pure function that derives all numbers the Reports page needs.
 * Kept outside the component so it can be unit tested and wrapped in useMemo.
 */
export function computeTaskStats(tasks, projects) {
  const count = (key, value) => tasks.filter((t) => t[key] === value).length;
  const avgProgress = Math.round(
    projects.reduce((sum, p) => sum + (p.progress || 0), 0) / (projects.length || 1),
  );
  return {
    totalTasks: tasks.length,
    doneTasks: count('status', 'Done'),
    inProgTasks: count('status', 'In Progress'),
    todoCount: count('status', 'To Do'),
    highPriority: count('priority', 'High'),
    mediumPriority: count('priority', 'Medium'),
    lowPriority: count('priority', 'Low'),
    avgProgress,
  };
}
