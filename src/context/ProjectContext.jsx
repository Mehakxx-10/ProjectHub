import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { initialProjects } from '../data/projects.js';
import { initialTasks } from '../data/tasks.js';
import { uid } from '../utils/helpers.js';
import { useToast } from './ToastContext.jsx';

const ProjectContext = createContext(null);

const PROJECT_COLORS = ['#6D4CF2', '#3FA66B', '#F5B833', '#F2685A', '#132A1D'];

/**
 * ProjectProvider — Centralized in-memory project and task state for ProjectHub.
 * Keeps projects and tasks persistent across all page navigations.
 */
export function ProjectProvider({ children }) {
  const [projects, setProjects] = useState(initialProjects);
  const [tasks, setTasks] = useState(initialTasks);
  const { showToast } = useToast();

  // Latest-value refs: lets callbacks stay referentially stable (useCallback)
  // while still reading fresh state. Stable callbacks => React.memo children skip re-render.
  const projectsRef = useRef(projects);
  const tasksRef = useRef(tasks);
  projectsRef.current = projects;
  tasksRef.current = tasks;

  /* ── Project CRUD Operations ────────────────────────────────────── */

  function addProject(projectData) {
    const colorIdx = projects.length % PROJECT_COLORS.length;
    const newProject = {
      id: uid(),
      name: projectData.name,
      description: projectData.description || '',
      deadline: projectData.deadline || '',
      priority: projectData.priority || 'Medium',
      status: projectData.status || 'In Progress',
      progress: 0,
      tasksTotal: 0,
      tasksCompleted: 0,
      color: PROJECT_COLORS[colorIdx],
      teamMembers: projectData.teamMembers || [],
      createdAt: new Date().toISOString(),
      ...projectData,
    };
    // Ensure id is set if not passed
    if (!newProject.id) newProject.id = uid();

    setProjects((prev) => [newProject, ...prev]);
    showToast(`Project "${newProject.name}" created`, { tone: 'success' });
    return newProject;
  }

  function updateProject(id, updatedData) {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedData } : p))
    );
    // If project name changed, sync task.projectName
    if (updatedData.name) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.projectId === id ? { ...t, projectName: updatedData.name } : t
        )
      );
    }
  }

  function deleteProject(id) {
    const removed = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    // Also remove associated tasks
    setTasks((prev) => prev.filter((t) => t.projectId !== id));
    showToast(`Project "${removed?.name ?? ''}" deleted`, { tone: 'info' });
  }

  function getProjectById(id) {
    return projects.find((p) => p.id === id);
  }

  /* ── Task CRUD Operations ───────────────────────────────────────── */

  function addTask(taskData) {
    const newTask = {
      id: uid(),
      title: taskData.title,
      description: taskData.description || '',
      projectId: taskData.projectId || '',
      projectName: taskData.projectName || '',
      assignee: taskData.assignee || '',
      priority: taskData.priority || 'Medium',
      status: taskData.status || 'To Do',
      deadline: taskData.deadline || '',
      createdAt: new Date().toISOString(),
      ...taskData,
    };
    if (!newTask.id) newTask.id = uid();

    setTasks((prev) => [newTask, ...prev]);

    // Recalculate project tasks total
    if (newTask.projectId) {
      setProjects((prevProjects) =>
        prevProjects.map((proj) => {
          if (proj.id === newTask.projectId) {
            const newTotal = (proj.tasksTotal || 0) + 1;
            const newCompleted =
              newTask.status === 'Done'
                ? (proj.tasksCompleted || 0) + 1
                : proj.tasksCompleted || 0;
            const newProg = Math.round((newCompleted / newTotal) * 100);
            return {
              ...proj,
              tasksTotal: newTotal,
              tasksCompleted: newCompleted,
              progress: newProg,
            };
          }
          return proj;
        })
      );
    }

    showToast(`Task "${newTask.title}" added`, { tone: 'success' });
    return newTask;
  }

  const updateTask = useCallback((id, updatedData) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedData } : t))
    );
  }, []);

  const updateTaskStatus = useCallback((id, newStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
  }, []);

  const deleteTask = useCallback(
    (id) => {
      const removed = tasksRef.current.find((t) => t.id === id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast(`Task "${removed?.title ?? ''}" deleted`, { tone: 'info' });
    },
    [showToast],
  );

  // Memoize the context value: consumers only re-render when projects/tasks actually change,
  // not every time ProjectProvider re-renders for unrelated reasons.
  const value = useMemo(
    () => ({
      projects,
      tasks,
      addProject,
      updateProject,
      deleteProject,
      getProjectById,
      addTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projects, tasks, updateTask, updateTaskStatus, deleteTask],
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return ctx;
}
