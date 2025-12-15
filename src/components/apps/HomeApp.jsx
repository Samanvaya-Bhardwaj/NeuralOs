import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  ArrowRight, 
  Brain, 
  CheckSquare, 
  StickyNote, 
  Mic, 
  TrendingUp,
  Activity
} from 'lucide-react';
import { Cube3D, Torus3D } from '../effects/Card3D';
import { useWindowManager } from '../../context/WindowManagerContext';
import { useAudio } from '../../hooks/useAudio';

const HomeApp = () => {
  const { openWindow } = useWindowManager();
  const { playSound } = useAudio();
  const [widgetStates, setWidgetStates] = useState({
    aiStatus: 'Online',
    taskCount: 0,
    noteCount: 0,
    productivity: 0,
    voiceActive: false,
  });

  // Mock live data updates
  useEffect(() => {
    // Simulate fetching AI health
    const fetchAIHealth = async () => {
      // Mock API call - replace with actual backend call
      setWidgetStates(prev => ({
        ...prev,
        aiStatus: 'gpt-4o-mini',
      }));
    };

    // Simulate task count from localStorage
    const updateTaskCount = () => {
      try {
        const tasks = JSON.parse(localStorage.getItem('neuralOS_tasks') || '[]');
        const todayTasks = tasks.filter(t => t.status !== 'done').length;
        setWidgetStates(prev => ({ ...prev, taskCount: todayTasks }));
      } catch {
        setWidgetStates(prev => ({ ...prev, taskCount: 0 }));
      }
    };

    // Simulate note count
    const updateNoteCount = () => {
      try {
        const notes = JSON.parse(localStorage.getItem('neuralOS_notes') || '[]');
        setWidgetStates(prev => ({ ...prev, noteCount: notes.length }));
      } catch {
        setWidgetStates(prev => ({ ...prev, noteCount: 0 }));
      }
    };

    // Simulate productivity score
    const updateProductivity = () => {
      const hour = new Date().getHours();
      const productivity = hour >= 9 && hour <= 17 ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 40) + 30;
      setWidgetStates(prev => ({ ...prev, productivity }));
    };

    fetchAIHealth();
    updateTaskCount();
    updateNoteCount();
    updateProductivity();

    // Update periodically
    const interval = setInterval(() => {
      updateTaskCount();
      updateNoteCount();
      updateProductivity();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Widget action handlers
  const widgetActions = {
    aiStatus: () => {
      playSound('notification');
      // Open assistant or show AI health modal
      openWindow('assistant', { title: 'AI Assistant' });
    },
    quickNote: () => {
      playSound('windowOpen');
      openWindow('notes', { title: 'Quick Note', mode: 'create' });
    },
    taskSummary: () => {
      playSound('windowOpen');
      // Open tasks filtered to today
      openWindow('tasks', { title: 'Today\'s Tasks', filter: 'today' });
    },
    productivity: () => {
      playSound('notification');
      // Show analytics popup (mock for now)
      alert(`📊 Productivity Analytics\n\nToday's Score: ${widgetStates.productivity}%\n\nTasks Completed: ${widgetStates.taskCount}\nNotes Created: ${widgetStates.noteCount}\n\nKeep up the great work! 🚀`);
    },
    voiceCommand: () => {
      playSound('aiMessage');
      setWidgetStates(prev => ({ ...prev, voiceActive: !prev.voiceActive }));
      // Toggle voice recognition
      if (!widgetStates.voiceActive) {
        alert('🎤 Voice command activated!\n\nTry saying:\n- "Open tasks"\n- "Create a note"\n- "What time is it?"');
      }
    },
    systemStatus: () => {
      playSound('notification');
      alert(`🖥️ System Status\n\nCPU: 45%\nMemory: 62%\nStorage: 78%\nNetwork: Online\n\nAll systems operational! ✅`);
    },
  };

  // Widget definitions
  const widgets = [
    {
      id: 'ai-status',
      icon: Brain,
      title: 'AI Status',
      description: 'Neural network health & model',
      status: widgetStates.aiStatus,
      statusColor: 'text-green-400',
      color: 'from-cyan-400 to-blue-600',
      action: widgetActions.aiStatus,
    },
    {
      id: 'quick-note',
      icon: StickyNote,
      title: 'Quick Note',
      description: 'Create note instantly',
      status: `${widgetStates.noteCount} notes`,
      statusColor: 'text-yellow-400',
      color: 'from-yellow-400 to-orange-600',
      action: widgetActions.quickNote,
    },
    {
      id: 'task-summary',
      icon: CheckSquare,
      title: 'Task Summary',
      description: 'Today\'s pending tasks',
      status: `${widgetStates.taskCount} pending`,
      statusColor: 'text-purple-400',
      color: 'from-purple-400 to-pink-600',
      action: widgetActions.taskSummary,
    },
    {
      id: 'productivity',
      icon: TrendingUp,
      title: 'Productivity',
      description: 'Your daily analytics',
      status: `${widgetStates.productivity}%`,
      statusColor: widgetStates.productivity >= 70 ? 'text-green-400' : 'text-orange-400',
      color: 'from-blue-400 to-purple-600',
      action: widgetActions.productivity,
    },
    {
      id: 'voice-command',
      icon: Mic,
      title: 'Voice Command',
      description: 'Activate voice assistant',
      status: widgetStates.voiceActive ? 'Listening...' : 'Tap to speak',
      statusColor: widgetStates.voiceActive ? 'text-red-400 animate-pulse' : 'text-cyan-400',
      color: 'from-pink-400 to-red-600',
      action: widgetActions.voiceCommand,
    },
    {
      id: 'system-status',
      icon: Activity,
      title: 'System Status',
      description: 'CPU, Memory & Network',
      status: 'All systems OK',
      statusColor: 'text-green-400',
      color: 'from-green-400 to-emerald-600',
      action: widgetActions.systemStatus,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Welcome to Neural OS
          </span>
        </h1>
        <p className="text-cyan-300/80 text-lg mb-6">
          Your futuristic AI-powered workspace. Click widgets below to interact with your OS.
        </p>
        <div className="flex items-center gap-4">
          <motion.button 
            className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playSound('windowOpen');
              openWindow('assistant', { title: 'AI Assistant' });
            }}
          >
            Get Started
            <ArrowRight className="inline ml-2" size={18} />
          </motion.button>
          <motion.button 
            className="px-6 py-3 border border-cyan-400/50 text-cyan-300 font-semibold rounded-xl hover:bg-cyan-400/10 transition-all duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => widgetActions.systemStatus()}
          >
            Learn More
          </motion.button>
        </div>
      </div>

      {/* Interactive Widgets Grid */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap size={20} className="text-cyan-400" />
          <h2 className="text-xl font-bold text-cyan-300">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {widgets.map((widget, index) => {
            const Icon = widget.icon;
            return (
              <motion.button
                key={widget.id}
                className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/20 p-6 hover:border-cyan-400/60 transition-all duration-300 text-left cursor-pointer"
                style={{
                  transformStyle: 'preserve-3d',
                }}
                whileHover={{
                  rotateX: 5,
                  rotateY: -5,
                  translateZ: 20,
                  scale: 1.02,
                }}
                whileTap={{ scale: 0.98 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 20,
                }}
                onClick={() => widget.action()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>

                {/* Icon */}
                <motion.div
                  className={`w-12 h-12 rounded-lg bg-gradient-to-br ${widget.color} flex items-center justify-center mb-4 shadow-lg`}
                  whileHover={{ scale: 1.2, rotate: 360 }}
                  transition={{ duration: 0.6 }}
                >
                  <Icon size={24} className="text-white" />
                </motion.div>

                {/* Content */}
                <h3 className="text-cyan-300 font-bold mb-1">{widget.title}</h3>
                <p className="text-cyan-300/60 text-sm mb-3">{widget.description}</p>

                {/* Live Status */}
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${widget.statusColor.includes('green') ? 'bg-green-400' : widget.statusColor.includes('yellow') ? 'bg-yellow-400' : widget.statusColor.includes('purple') ? 'bg-purple-400' : widget.statusColor.includes('orange') ? 'bg-orange-400' : widget.statusColor.includes('red') ? 'bg-red-400' : 'bg-cyan-400'} ${widget.id === 'voice-command' && widgetStates.voiceActive ? 'animate-pulse' : ''}`}></div>
                  <span className={`text-xs font-medium ${widget.statusColor}`}>
                    {widget.status}
                  </span>
                </div>

                {/* Corner Accent */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-400/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {/* Click Indicator */}
                <motion.div
                  className="absolute bottom-2 right-2 text-cyan-400/40 text-xs"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                >
                  Click to interact →
                </motion.div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* System Status */}
      <div className="mt-12 p-6 rounded-xl border border-cyan-400/20 bg-slate-800/20">
        <h3 className="text-cyan-300 font-bold mb-4">System Status</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-cyan-300/60">CPU Usage</span>
            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <motion.div 
                className="h-full w-3/4 bg-gradient-to-r from-cyan-400 to-blue-600"
                animate={{
                  boxShadow: ['0 0 10px rgba(34, 211, 238, 0.5)', '0 0 20px rgba(34, 211, 238, 0.8)', '0 0 10px rgba(34, 211, 238, 0.5)'],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              ></motion.div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-cyan-300/60">Memory</span>
            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <motion.div 
                className="h-full w-1/2 bg-gradient-to-r from-blue-400 to-purple-600"
                animate={{
                  boxShadow: ['0 0 10px rgba(59, 130, 246, 0.5)', '0 0 20px rgba(59, 130, 246, 0.8)', '0 0 10px rgba(59, 130, 246, 0.5)'],
                }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
              ></motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Elements Section */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* 3D Cube */}
        <motion.div
          className="flex flex-col items-center p-6 rounded-xl border border-purple-400/20 bg-slate-800/20"
          whileHover={{ scale: 1.02 }}
        >
          <h3 className="text-cyan-300 font-bold mb-4">3D Cube Rotation</h3>
          <div className="flex justify-center">
            <Cube3D />
          </div>
        </motion.div>

        {/* 3D Torus */}
        <motion.div
          className="flex flex-col items-center p-6 rounded-xl border border-blue-400/20 bg-slate-800/20"
          whileHover={{ scale: 1.02 }}
        >
          <h3 className="text-cyan-300 font-bold mb-4">3D Torus Rotation</h3>
          <div className="flex justify-center">
            <Torus3D />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default HomeApp;
