import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Mic, Volume2, FileText, CheckSquare, Sparkles, Home as HomeIcon } from 'lucide-react';
import { useWindowManager } from '../../context/WindowManagerContext';
import useVoice from '../../hooks/useVoice';

const TopBar = () => {
  const [time, setTime] = useState(new Date());
  const { openWindow } = useWindowManager();

  const handleVoiceCommand = useCallback(
    (text) => {
      const command = text.toLowerCase();
      const actions = [
        {
          match: ['open notes', 'notes'],
          action: () => openWindow('notes', { title: 'Notes', icon: FileText, width: 960, height: 620 }),
        },
        {
          match: ['open tasks', 'tasks'],
          action: () => openWindow('tasks', { title: 'Tasks', icon: CheckSquare, width: 960, height: 620 }),
        },
        {
          match: ['open assistant', 'summarize this', 'assistant', 'ai'],
          action: () => openWindow('assistant', { title: 'Assistant', icon: Sparkles, width: 880, height: 560 }),
        },
        {
          match: ['create a new window', 'open home', 'home'],
          action: () => openWindow('home', { title: 'Home', icon: HomeIcon, width: 900, height: 560 }),
        },
      ];

      for (const item of actions) {
        if (item.match.some((phrase) => command.includes(phrase))) {
          item.action();
          return;
        }
      }
    },
    [openWindow]
  );

  const { isListening, transcript, error, startListening, stopListening } = useVoice(handleVoiceCommand);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const date = time.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="fixed top-0 left-24 right-0 h-20 bg-gradient-to-r from-slate-900/40 via-slate-900/20 to-slate-900/40 backdrop-blur-xl border-b border-cyan-500/10 flex items-center justify-between px-8 z-40 shadow-xl">
      {/* Left Section - Title/Status */}
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
          Neural OS
        </h1>
        <p className="text-xs text-cyan-300/60 uppercase tracking-widest">
          Quantum Interface v1.0
        </p>
      </div>

      {/* Center Section - Time and Date */}
      <div className="flex items-center gap-8">
        <div className="text-center">
          <div className="text-xl font-mono text-cyan-400 font-bold tracking-wider">
            {formattedTime}
          </div>
          <div className="text-xs text-cyan-300/60 uppercase tracking-widest">
            {date}
          </div>
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-gradient-to-b from-transparent via-cyan-400/30 to-transparent"></div>

        {/* System Status */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800/30 border border-cyan-400/20">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            <span className="text-xs text-cyan-300 uppercase tracking-widest">
              Online
            </span>
          </div>
        </div>
      </div>

      {/* Right Section - Controls */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl bg-slate-800/30 hover:bg-slate-700/50 border border-cyan-400/20 hover:border-cyan-400/50 transition-all duration-300 group">
          <Bell size={20} className="text-cyan-400" />
          <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></div>
          <div className="absolute inset-0 bg-cyan-400/10 rounded-xl opacity-0 group-hover:opacity-100 blur-lg transition-opacity duration-300 -z-10"></div>
        </button>

        {/* Mic Button */}
        <button
          onClick={() => (isListening ? stopListening() : startListening())}
          className={`relative p-2.5 rounded-xl border transition-all duration-300 group ${
            isListening
              ? 'bg-gradient-to-br from-cyan-400/30 to-blue-600/30 border-cyan-400/80 shadow-lg shadow-cyan-500/50'
              : 'bg-slate-800/30 border-cyan-400/20 hover:border-cyan-400/50'
          }`}
        >
          {isListening ? (
            <Volume2 size={20} className="text-cyan-400 animate-pulse" />
          ) : (
            <Mic size={20} className="text-cyan-400" />
          )}
          {isListening && (
            <>
              <div className="absolute inset-0 bg-cyan-400/15 rounded-xl animate-pulse -z-10"></div>
              <span className="absolute -top-2 -right-2 w-3 h-3 rounded-full bg-cyan-400 animate-ping"></span>
            </>
          )}
        </button>

        {/* Voice Status */}
        <div className="hidden md:flex flex-col text-right">
          <span className="text-xs uppercase tracking-widest text-cyan-300/60">Voice</span>
          <span className="text-sm text-cyan-200 line-clamp-1 max-w-xs">
            {isListening ? 'Listening… click to stop' : transcript || 'Click mic to speak'}
          </span>
          {error && <span className="text-xs text-rose-300">{error}</span>}
        </div>
      </div>
    </div>
  );
};

export default TopBar;
