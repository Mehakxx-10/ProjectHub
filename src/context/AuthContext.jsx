import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const REGISTERED_KEY = 'projecthub:registeredUser';
const SESSION_KEY = 'projecthub:currentUser';

/** Safe localStorage helpers: never crash if storage is blocked or the JSON is corrupted. */
function readStored(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStored(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode / quota) - app still works for this session */
  }
}

/**
 * AuthProvider — Pure frontend authentication for ProjectHub (no backend).
 * The registered account and login session are saved in localStorage, so a page
 * refresh no longer logs the user out or forces them to register again.
 * NOTE: demo only - a real app must never store passwords in the browser.
 */
export function AuthProvider({ children }) {
  // Lazy initialisers read localStorage ONCE, synchronously, before the first render.
  // (So ProtectedRoute already knows the user is logged in - no redirect flash.)
  const [registeredUser, setRegisteredUser] = useState(() => readStored(REGISTERED_KEY));
  const [currentUser, setCurrentUser] = useState(() => readStored(SESSION_KEY));

  useEffect(() => writeStored(REGISTERED_KEY, registeredUser), [registeredUser]);
  useEffect(() => writeStored(SESSION_KEY, currentUser), [currentUser]);

  const isRegistered = Boolean(registeredUser);
  const isAuthenticated = Boolean(currentUser);

  /**
   * Register a new user in the current session.
   * @param {{ name: string, email: string, password: string, role: string }} userData
   */
  function register(userData) {
    const cleanUser = {
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      role: userData.role,
    };
    setRegisteredUser(cleanUser);
    return { success: true };
  }

  /**
   * Log in against the session's registered user.
   * @param {string} email
   * @param {string} password
   * @returns {{ success: boolean, error?: string }}
   */
  function login(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!registeredUser) {
      return {
        success: false,
        error: 'Please create an account before logging in.',
      };
    }

    if (
      cleanEmail !== registeredUser.email ||
      password !== registeredUser.password
    ) {
      return {
        success: false,
        error: 'Invalid email or password.',
      };
    }

    // Credentials match
    const userSession = {
      name: registeredUser.name,
      email: registeredUser.email,
      role: registeredUser.role,
    };
    setCurrentUser(userSession);
    return { success: true };
  }

  /**
   * Log out the current user.
   */
  function logout() {
    setCurrentUser(null);
  }

  const value = {
    registeredUser,
    isRegistered,
    currentUser,
    isAuthenticated,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Custom hook to consume AuthContext.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
