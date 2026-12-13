import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProjectProvider } from './context/ProjectContext.jsx';

/*
 * Code splitting: every page below becomes its own JS chunk that is downloaded
 * only when the user first visits that route (React.lazy + dynamic import()).
 * Landing stays eager because it is the first page most visitors see.
 */
const Register       = lazy(() => import('./pages/Register.jsx'));
const Login          = lazy(() => import('./pages/Login.jsx'));
const Dashboard      = lazy(() => import('./pages/Dashboard.jsx'));
const Projects       = lazy(() => import('./pages/Projects.jsx'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails.jsx'));
const Tasks          = lazy(() => import('./pages/Tasks.jsx'));
const Team           = lazy(() => import('./pages/Team.jsx'));
const Calendar       = lazy(() => import('./pages/Calendar.jsx'));
const Reports        = lazy(() => import('./pages/Reports.jsx'));
const Notifications  = lazy(() => import('./pages/Notifications.jsx'));
const Settings       = lazy(() => import('./pages/Settings.jsx'));
const Profile        = lazy(() => import('./pages/Profile.jsx'));
const GitHubExplorer = lazy(() => import('./pages/GitHubExplorer.jsx'));
const NotFound       = lazy(() => import('./pages/NotFound.jsx'));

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
