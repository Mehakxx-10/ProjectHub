import { computeTaskStats } from '../../utils/calculations.js';

describe('computeTaskStats (unit test)', () => {
  const tasks = [
    { status: 'Done', priority: 'High' },
    { status: 'Done', priority: 'Low' },
    { status: 'In Progress', priority: 'Medium' },
    { status: 'To Do', priority: 'High' },
  ];

  test('counts tasks by status and priority', () => {
    const s = computeTaskStats(tasks, []);
    expect(s).toMatchObject({
      totalTasks: 4, doneTasks: 2, inProgTasks: 1, todoCount: 1,
      highPriority: 2, mediumPriority: 1, lowPriority: 1,
    });
  });

  test('averages project progress and survives empty input (no divide-by-zero)', () => {
    expect(computeTaskStats([], [{ progress: 50 }, { progress: 100 }]).avgProgress).toBe(75);
    expect(computeTaskStats([], []).avgProgress).toBe(0);
  });
});
