import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../../context/ToastContext.jsx';
import GitHubExplorer from '../../pages/GitHubExplorer.jsx';

const okResponse = (items, total = items.length) => ({
  ok: true,
  status: 200,
  json: async () => ({ items, total_count: total }),
});

const users = [
  { id: 1, login: 'octocat', avatar_url: 'x' },
  { id: 2, login: 'torvalds', avatar_url: 'y' },
];

function renderPage() {
  return render(<ToastProvider><GitHubExplorer /></ToastProvider>);
}

describe('GitHubExplorer (integration test, fetch is mocked)', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  test('debounces typing: only ONE request is sent for a burst of keystrokes', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    global.fetch.mockResolvedValue(okResponse(users));
    renderPage();

    await user.type(screen.getByLabelText(/search github users/i), 'octo');
    expect(global.fetch).not.toHaveBeenCalled(); // still waiting for the debounce

    await act(async () => { jest.advanceTimersByTime(500); });
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    expect(global.fetch.mock.calls[0][0]).toContain('q=octo');
    expect(await screen.findByText('octocat')).toBeInTheDocument();
    jest.useRealTimers();
  });

  test('shows an error and recovers with Retry', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    global.fetch
      .mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) })
      .mockResolvedValueOnce(okResponse(users));
    renderPage();

    await user.type(screen.getByLabelText(/search github users/i), 'octo');
    await act(async () => { jest.advanceTimersByTime(500); });

    expect(await screen.findByText(/github api error \(500\)/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByText('octocat')).toBeInTheDocument();
    jest.useRealTimers();
  });

  test('starring a user adds them to favorites and shows a toast', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    global.fetch.mockResolvedValue(okResponse(users));
    renderPage();

    await user.type(screen.getByLabelText(/search github users/i), 'o');
    await act(async () => { jest.advanceTimersByTime(500); });
    await screen.findByText('octocat');

    await user.click(screen.getByRole('button', { name: /add octocat to favorites/i }));
    expect(screen.getByText(/favorites \(1\)/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Added octocat to favorites');
    jest.useRealTimers();
  });
});
