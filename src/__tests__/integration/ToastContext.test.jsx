import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../../context/ToastContext.jsx';
import { ProjectProvider, useProjects } from '../../context/ProjectContext.jsx';

function AddProjectButton() {
  const { addProject, projects } = useProjects();
  return (
    <>
      <button onClick={() => addProject({ name: 'Test Project' })}>add</button>
      <span data-testid="count">{projects.length}</span>
    </>
  );
}

describe('Toast + Context (integration test)', () => {
  test('adding a project updates global state AND shows a success toast', async () => {
    render(
      <ToastProvider>
        <ProjectProvider>
          <AddProjectButton />
        </ProjectProvider>
      </ToastProvider>,
    );

    const before = Number(screen.getByTestId('count').textContent);
    await userEvent.click(screen.getByText('add'));

    expect(Number(screen.getByTestId('count').textContent)).toBe(before + 1);
    expect(screen.getByRole('status')).toHaveTextContent('Project "Test Project" created');
  });

  test('toast disappears automatically after its duration', () => {
    jest.useFakeTimers();
    function Trigger() {
      const { useToast } = require('../../context/ToastContext.jsx');
      const { showToast } = useToast();
      return <button onClick={() => showToast('Hello', { duration: 1000 })}>go</button>;
    }
    render(<ToastProvider><Trigger /></ToastProvider>);

    act(() => { screen.getByText('go').click(); });
    expect(screen.getByText('Hello')).toBeInTheDocument();

    act(() => { jest.advanceTimersByTime(1100); });
    expect(screen.queryByText('Hello')).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  test('useToast throws outside of ToastProvider', () => {
    const { useToast } = require('../../context/ToastContext.jsx');
    function Bad() { useToast(); return null; }
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Bad />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });
});
