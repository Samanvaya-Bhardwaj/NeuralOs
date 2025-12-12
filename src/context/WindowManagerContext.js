import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const WindowManagerContext = createContext(null);

const randomOffset = (index) => {
  const base = 120;
  const step = 28;
  return base + (index * step) % 260;
};

export const WindowManagerProvider = ({ children }) => {
  const [windows, setWindows] = useState([]);
  const zCounter = useRef(10);
  const idCounter = useRef(0);

  const openWindow = useCallback((appId, options = {}) => {
    const id = `win-${Date.now()}-${idCounter.current++}`;
    const width = options.width || 840;
    const height = options.height || 520;
    const title = options.title || 'Application';
    const icon = options.icon || null;
    const x = options.x ?? randomOffset(windows.length);
    const y = options.y ?? randomOffset(windows.length + 1);
    const zIndex = ++zCounter.current;

    setWindows((prev) => [
      ...prev,
      {
        id,
        appId,
        title,
        icon,
        width,
        height,
        x,
        y,
        zIndex,
        isMinimized: false,
      },
    ]);

    return id;
  }, [windows.length]);

  const focusWindow = useCallback((id) => {
    setWindows((prev) => prev.map((win) => (win.id === id ? { ...win, zIndex: ++zCounter.current } : win)));
  }, []);

  const closeWindow = useCallback((id) => {
    setWindows((prev) => prev.filter((win) => win.id !== id));
  }, []);

  const toggleMinimize = useCallback((id) => {
    setWindows((prev) => prev.map((win) => (win.id === id ? { ...win, isMinimized: !win.isMinimized } : win)));
    focusWindow(id);
  }, [focusWindow]);

  const updateWindow = useCallback((id, payload) => {
    setWindows((prev) => prev.map((win) => (win.id === id ? { ...win, ...payload } : win)));
  }, []);

  const value = useMemo(() => ({
    windows,
    openWindow,
    focusWindow,
    closeWindow,
    toggleMinimize,
    updateWindow,
  }), [windows, openWindow, focusWindow, closeWindow, toggleMinimize, updateWindow]);

  return (
    <WindowManagerContext.Provider value={value}>
      {children}
    </WindowManagerContext.Provider>
  );
};

export const useWindowManager = () => {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) {
    throw new Error('useWindowManager must be used within WindowManagerProvider');
  }
  return ctx;
};
