import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Home, CheckSquare, FileText, Sparkles, Settings } from 'lucide-react';
import { useWindowManager } from '../../context/WindowManagerContext';

const Sidebar = () => {
  const [hoveredApp, setHoveredApp] = useState(null);
  const { windows, openWindow } = useWindowManager();

  const apps = useMemo(() => ([
    { id: 'home', icon: Home, label: 'Home', width: 900, height: 560 },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks', width: 960, height: 620 },
    { id: 'notes', icon: FileText, label: 'Notes', width: 960, height: 620 },
    { id: 'assistant', icon: Sparkles, label: 'Assistant', width: 840, height: 540 },
    { id: 'settings', icon: Settings, label: 'Settings', width: 820, height: 520 },
  ]), []);

  const openAppWindow = (app) => {
    openWindow(app.id, {
      title: app.label,
      icon: app.icon,
      width: app.width,
      height: app.height,
    });
  };

  return (
    <div className="fixed left-0 top-0 h-screen w-24 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/80 backdrop-blur-lg border-r border-cyan-500/20 flex flex-col items-center justify-center gap-8 py-12 shadow-2xl">
      {/* Logo Area */}
      <motion.div 
        className="mb-4"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      >
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-cyan-500/50">
          AI
        </div>
      </motion.div>

      {/* App Icons */}
      <div className="flex flex-col gap-6">
        {apps.map((app) => {
          const Icon = app.icon;
          const isActive = windows.some((w) => w.appId === app.id && !w.isMinimized);

          return (
            <div
              key={app.id}
              className="relative group"
              onMouseEnter={() => setHoveredApp(app.id)}
              onMouseLeave={() => setHoveredApp(null)}
            >
              <motion.button
                onClick={() => openAppWindow(app)}
                whileHover={{ 
                  scale: 1.15,
                  boxShadow: isActive 
                    ? '0 0 20px 0 rgba(34, 211, 238, 0.6)' 
                    : '0 0 15px 0 rgba(34, 211, 238, 0.3)'
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ 
                  type: 'spring',
                  stiffness: 400,
                  damping: 17
                }}
                className={`p-4 rounded-2xl transition-all duration-300 relative overflow-hidden ${
                  isActive
                    ? 'bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-lg shadow-cyan-500/50'
                    : 'bg-slate-800/50 text-slate-400 hover:text-cyan-400 hover:bg-slate-700/50'
                }`}
              >
                {/* Glow effect for active */}
                {isActive && (
                  <motion.div 
                    className="absolute inset-0 bg-cyan-400/20 blur-xl -z-10"
                    animate={{ opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  ></motion.div>
                )}
                <Icon size={24} />
              </motion.button>

              {/* Tooltip */}
              {hoveredApp === app.id && (
                <motion.div 
                  className="absolute left-full ml-4 top-1/2 -translate-y-1/2 bg-slate-950 border border-cyan-400/50 rounded-lg px-3 py-2 whitespace-nowrap text-sm text-cyan-300 pointer-events-none z-50"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  {app.label}
                  <div className="absolute right-full w-2 h-2 border-r border-t border-cyan-400/50 -mr-1"></div>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;

