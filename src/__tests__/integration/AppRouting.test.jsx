import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App.jsx';
import ErrorBoundary from '../../components/ui/ErrorBoundary.jsx';
import { ToastProvider } from '../../context/ToastContext.jsx';

describe('Routing + error handling (integration tests)', () => {
  test('unknown URL renders the lazy-loaded 404 page', async () => {
    render(
      <ToastProvider>
        <MemoryRouter initialEntries={['/this-page-does-not-exist']}>
          <App />
        </MemoryRouter>
      </ToastProvider>,
    );
    // findBy* waits for React.lazy chunk to load
    expect(await screen.findByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  test('ErrorBoundary shows a fallback instead of crashing the app', () => {
    const Bomb = () => { throw new Error('boom'); };
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary><Bomb /></ErrorBoundary>);
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/i);
    spy.mockRestore();
  });
});
