import React, { useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import AppWindow from '../windows/AppWindow';
import HomeApp from '../apps/HomeApp';
import TasksApp from '../apps/TasksApp';
import NotesApp from '../apps/NotesApp';
import AssistantApp from '../apps/AssistantApp';
import SettingsApp from '../apps/SettingsApp';
import AnimatedBackground3D from '../effects/AnimatedBackground3D';
import { useWindowManager } from '../../context/WindowManagerContext';

const Workspace = () => {
  const { windows, focusWindow, closeWindow, toggleMinimize, updateWindow } = useWindowManager();

  const renderApp = useMemo(() => ({
    home: <HomeApp />,
    tasks: <TasksApp />,
    notes: <NotesApp />,
    assistant: <AssistantApp />,
    settings: <SettingsApp />,
  }), []);

  const minimized = windows.filter((win) => win.isMinimized);
  const activeWindows = windows.filter((win) => !win.isMinimized);

  return (
    <div className="fixed left-24 top-20 right-0 bottom-0 p-8 overflow-hidden">
      {/* 3D Animated Background */}
      <AnimatedBackground3D />

      {/* Legacy grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(0deg, transparent 24%, rgba(0, 255, 136, 0.05) 25%, rgba(0, 255, 136, 0.05) 26%, transparent 27%, transparent 74%, rgba(0, 255, 136, 0.05) 75%, rgba(0, 255, 136, 0.05) 76%, transparent 77%, transparent),
              linear-gradient(90deg, transparent 24%, rgba(0, 255, 136, 0.05) 25%, rgba(0, 255, 136, 0.05) 26%, transparent 27%, transparent 74%, rgba(0, 255, 136, 0.05) 75%, rgba(0, 255, 136, 0.05) 76%, transparent 77%, transparent)
            `,
            backgroundSize: '50px 50px',
          }}
        ></div>
      </div>

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-40 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/3 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative z-10 h-full">
        <AnimatePresence>
          {activeWindows.map((win) => (
            <AppWindow
              key={win.id}
              id={win.id}
              title={win.title}
              icon={win.icon}
              width={win.width}
              height={win.height}
              x={win.x}
              y={win.y}
              zIndex={win.zIndex}
              onClose={() => closeWindow(win.id)}
              onMinimize={() => toggleMinimize(win.id)}
              onFocus={() => focusWindow(win.id)}
              onUpdate={(payload) => updateWindow(win.id, payload)}
            >
              {renderApp[win.appId] || <HomeApp />}
            </AppWindow>
          ))}
        </AnimatePresence>

        {minimized.length > 0 && (
          <div className="absolute bottom-3 left-0 right-0 flex gap-3 items-center px-4">
            {minimized.map((win) => (
              <button
                key={win.id}
                onClick={() => toggleMinimize(win.id)}
                className="px-4 py-2 rounded-lg bg-slate-800/70 border border-cyan-500/30 text-cyan-200 text-sm hover:border-cyan-400/60 transition-colors"
              >
                {win.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Workspace;
