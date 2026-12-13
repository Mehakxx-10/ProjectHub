import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskCard from '../../components/app/TaskCard.jsx';

const task = {
  id: 't1', title: 'Write report', projectName: 'Alpha', assignee: 'Mehak Sharma',
  priority: 'High', deadline: '2026-12-31', status: 'To Do',
};

describe('TaskCard (component test)', () => {
  test('shows task details', () => {
    render(<TaskCard task={task} onEdit={() => {}} onDelete={() => {}} onStatusChange={() => {}} />);
    expect(screen.getByText('Write report')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  test('calls onDelete with id and onStatusChange when status select changes', async () => {
    const onDelete = jest.fn();
    const onStatusChange = jest.fn();
    render(<TaskCard task={task} onEdit={() => {}} onDelete={onDelete} onStatusChange={onStatusChange} />);

    await userEvent.click(screen.getByRole('button', { name: /delete write report/i }));
    expect(onDelete).toHaveBeenCalledWith('t1');

    await userEvent.selectOptions(screen.getByLabelText(/change task status/i), 'Done');
    expect(onStatusChange).toHaveBeenCalledWith('t1', 'Done');
  });
});
