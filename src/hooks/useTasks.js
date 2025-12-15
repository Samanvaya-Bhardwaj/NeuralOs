import { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'neuralos_tasks_v1';

const parseStored = (value, fallback) => {
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      // Sanitize tasks: ensure all have valid status values
      return parsed.map(task => ({
        ...task,
        status: ['todo', 'in-progress', 'done'].includes(task.status) ? task.status : 'todo'
      }));
    }
    return fallback;
  } catch (err) {
    return fallback;
  }
};

// Basic text-to-tasks heuristic for voice/AI fallbacks
export const deriveTasksFromText = (text = '') => {
  const cleaned = text.replace(/\r/g, ' ').trim();
  if (!cleaned) return [];

  // Split by newlines or sentence endings; keep short lines out
  const pieces = cleaned
    .split(/\n+|[.!?]+\s+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 2 && /[a-zA-Z0-9]/.test(p));

  // Also handle bullet prefixes
  return pieces.map((p) => p.replace(/^[-*\d).\s]+/, '').trim()).filter(Boolean);
};

export const useTasks = () => {
  const [tasks, setTasks] = useState([]);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed = parseStored(stored, []);
    setTasks(parsed);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = useCallback((title, { status = 'todo', priority = 'medium' } = {}) => {
    const trimmed = (title || '').trim();
    if (!trimmed) return null;
    // Ensure status is valid
    const validStatus = ['todo', 'in-progress', 'done'].includes(status) ? status : 'todo';
    const newTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      status: validStatus,
      priority,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask.id;
  }, []);

  const addTasksFromText = useCallback((text) => {
    const titles = deriveTasksFromText(text);
    const added = [];
    titles.forEach((t) => {
      const id = addTask(t, { status: 'todo' });
      if (id) added.push(id);
    });
    return added;
  }, [addTask]);

  const updateTaskStatus = useCallback((id, status) => {
    // Only allow valid statuses
    if (!['todo', 'in-progress', 'done'].includes(status)) return;
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, status } : task)));
  }, []);

  const updateTask = useCallback((id, payload) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...payload } : task)));
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const grouped = useMemo(() => {
    return tasks.reduce(
      (acc, task) => {
        const key = task.status || 'todo';
        if (!acc[key]) acc[key] = [];
        acc[key].push(task);
        return acc;
      },
      { todo: [], 'in-progress': [], done: [] }
    );
  }, [tasks]);

  return {
    tasks,
    grouped,
    addTask,
    addTasksFromText,
    updateTask,
    updateTaskStatus,
    deleteTask,
  };
};

export default useTasks;
