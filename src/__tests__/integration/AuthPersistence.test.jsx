import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext.jsx';

function Probe() {
  const { register, login, logout, isRegistered, isAuthenticated } = useAuth();
  return (
    <div>
      <span data-testid="registered">{String(isRegistered)}</span>
      <span data-testid="auth">{String(isAuthenticated)}</span>
      <button onClick={() => register({ name: 'Rahini', email: 'R@x.com', password: 'pw123456', role: 'Developer' })}>register</button>
      <button onClick={() => login('r@x.com', 'pw123456')}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

const click = (name) => act(() => { screen.getByText(name).click(); });

describe('AuthContext persistence (integration test)', () => {
  beforeEach(() => window.localStorage.clear());

  test('account and login survive a "page refresh" (unmount + fresh mount)', () => {
    const first = render(<AuthProvider><Probe /></AuthProvider>);
    click('register');
    click('login');
    expect(screen.getByTestId('auth')).toHaveTextContent('true');
    first.unmount(); // simulates closing / refreshing the page

    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('registered')).toHaveTextContent('true');
    expect(screen.getByTestId('auth')).toHaveTextContent('true');
  });

  test('logout is remembered too, but the registered account stays', () => {
    const first = render(<AuthProvider><Probe /></AuthProvider>);
    click('register');
    click('login');
    click('logout');
    first.unmount();

    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('registered')).toHaveTextContent('true');
    expect(screen.getByTestId('auth')).toHaveTextContent('false');
  });

  test('corrupted localStorage does not crash the app', () => {
    window.localStorage.setItem('projecthub:registeredUser', '{not valid json');
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('registered')).toHaveTextContent('false');
  });
});
