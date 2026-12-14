import React, { lazy, Suspense, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProjectProvider } from './context/ProjectContext.jsx';
import { IS_PROD } from './config/env.js';

/*
 * Code splitting: every page below becomes its own JS chunk (React.lazy + dynamic import()).
 * Landing stays eager because it is the first page most visitors see.
 * Loaders are kept in one object so we can ALSO prefetch them (see usePrefetchPages).
 */
const pageLoaders = {
  Register:       () => import('./pages/Register.jsx'),
  Login:          () => import('./pages/Login.jsx'),
  Dashboard:      () => import('./pages/Dashboard.jsx'),
  Projects:       () => import('./pages/Projects.jsx'),
  ProjectDetails: () => import('./pages/ProjectDetails.jsx'),
  Tasks:          () => import('./pages/Tasks.jsx'),
  Team:           () => import('./pages/Team.jsx'),
  Calendar:       () => import('./pages/Calendar.jsx'),
  Reports:        () => import('./pages/Reports.jsx'),
  Notifications:  () => import('./pages/Notifications.jsx'),
  Settings:       () => import('./pages/Settings.jsx'),
  Profile:        () => import('./pages/Profile.jsx'),
  GitHubExplorer: () => import('./pages/GitHubExplorer.jsx'),
  NotFound:       () => import('./pages/NotFound.jsx'),
};

const Register       = lazy(pageLoaders.Register);
const Login          = lazy(pageLoaders.Login);
const Dashboard      = lazy(pageLoaders.Dashboard);
const Projects       = lazy(pageLoaders.Projects);
const ProjectDetails = lazy(pageLoaders.ProjectDetails);
const Tasks          = lazy(pageLoaders.Tasks);
const Team           = lazy(pageLoaders.Team);
const Calendar       = lazy(pageLoaders.Calendar);
const Reports        = lazy(pageLoaders.Reports);
const Notifications  = lazy(pageLoaders.Notifications);
const Settings       = lazy(pageLoaders.Settings);
const Profile        = lazy(pageLoaders.Profile);
const GitHubExplorer = lazy(pageLoaders.GitHubExplorer);
const NotFound       = lazy(pageLoaders.NotFound);

/**
 * usePrefetchPages — once the first screen is ready and the browser is idle, download all other
 * page chunks in the background. Later navigation then finds them in cache (no "Loading…" flash),
 * while the first load still stays small. Only runs in the production build.
 */
function usePrefetchPages() {
  useEffect(() => {
    if (!IS_PROD) return undefined;
    const run = () => Object.values(pageLoaders).forEach((load) => load().catch(() => {}));
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(run, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 1500);
    return () => window.clearTimeout(id);
  }, []);
}

function PageLoader() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center" role="status" aria-live="polite">
      <span className="font-inter text-sm text-[#132A1D]/50">Loading…</span>
    </div>
  );
}

/**
 * App — routing shell with AuthProvider and centralized ProjectProvider.
 */
function App() {
  usePrefetchPages();

  return (
    <AuthProvider>
      <ProjectProvider>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public marketing & auth pages */}
              <Route path="/"         element={<Landing />}  />
              <Route path="/register" element={<Register />} />
              <Route path="/login"    element={<Login />}    />

              {/* Protected App pages — wrapped in ProtectedRoute & AppLayout */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard"            element={<Dashboard />}      />
                  <Route path="/projects"             element={<Projects />}       />
                  <Route path="/projects/:projectId"  element={<ProjectDetails />} />
                  <Route path="/tasks"                element={<Tasks />}          />
                  <Route path="/team"                 element={<Team />}           />
                  <Route path="/calendar"             element={<Calendar />}       />
                  <Route path="/reports"              element={<Reports />}        />
                  <Route path="/notifications"        element={<Notifications />}  />
                  <Route path="/settings"             element={<Settings />}       />
                  <Route path="/profile"              element={<Profile />}        />
                  <Route path="/explorer"             element={<GitHubExplorer />} />
                </Route>
              </Route>

              {/* 404 — any unmatched URL */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </ProjectProvider>
    </AuthProvider>
  );
}

export default App;
