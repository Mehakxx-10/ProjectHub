import { render, screen, fireEvent, within } from '@testing-library/react';
import KanbanBoard from '../../components/app/KanbanBoard.jsx';

const tasks = [
  { id: 't1', title: 'Design login', priority: 'High', status: 'To Do', deadline: '2026-12-01' },
  { id: 't2', title: 'Build API', priority: 'Low', status: 'In Progress', deadline: '2026-12-02' },
];

// jsdom has no DataTransfer, so we provide a tiny fake one
function makeDataTransfer() {
  const store = {};
  return {
    setData: (k, v) => { store[k] = v; },
    getData: (k) => store[k],
    effectAllowed: '',
    dropEffect: '',
  };
}

describe('KanbanBoard (integration test)', () => {
  test('groups tasks into their status columns', () => {
    render(<KanbanBoard tasks={tasks} onEdit={() => {}} onDelete={() => {}} onStatusChange={() => {}} />);

    const todo = screen.getByTestId('kanban-column-To Do');
    const doing = screen.getByTestId('kanban-column-In Progress');
    expect(within(todo).getByText('Design login')).toBeInTheDocument();
    expect(within(doing).getByText('Build API')).toBeInTheDocument();
    expect(within(screen.getByTestId('kanban-column-Done')).getByText(/no tasks in done/i)).toBeInTheDocument();
  });

  test('dragging a card onto another column calls onStatusChange', () => {
    const onStatusChange = jest.fn();
    render(<KanbanBoard tasks={tasks} onEdit={() => {}} onDelete={() => {}} onStatusChange={onStatusChange} />);

    const dataTransfer = makeDataTransfer();
    const card = screen.getByTestId('task-card-t1');
    const doneColumn = screen.getByTestId('kanban-column-Done');

    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(doneColumn, { dataTransfer });
    fireEvent.drop(doneColumn, { dataTransfer });

    expect(onStatusChange).toHaveBeenCalledWith('t1', 'Done');
  });

  test('dropping a card on its own column does nothing', () => {
    const onStatusChange = jest.fn();
    render(<KanbanBoard tasks={tasks} onEdit={() => {}} onDelete={() => {}} onStatusChange={onStatusChange} />);

    const dataTransfer = makeDataTransfer();
    fireEvent.dragStart(screen.getByTestId('task-card-t1'), { dataTransfer });
    fireEvent.drop(screen.getByTestId('kanban-column-To Do'), { dataTransfer });

    expect(onStatusChange).not.toHaveBeenCalled();
  });
});
