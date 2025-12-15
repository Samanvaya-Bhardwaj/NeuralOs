import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader, Mic, Volume2, Bot, User } from 'lucide-react';
import { useWindowManager } from '../../context/WindowManagerContext';
import useVoice from '../../hooks/useVoice';
import { useAudio } from '../../hooks/useAudio';
import { assist } from '../../utils/assistantBrain';

const AssistantApp = () => {
  const [messages, setMessages] = useState([
    {
      id: 'm-1',
      text: "Hello! I'm your Neural OS Assistant. How can I help you today?",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { openWindow } = useWindowManager();
  const { playSound } = useAudio();

  const handlers = useMemo(
    () => ({
      openApp: (name) => {
        const appId = name.toLowerCase();
        const titles = {
          home: 'Home',
          notes: 'Notes',
          tasks: 'Tasks',
          assistant: 'Assistant',
          settings: 'Settings',
        };
        openWindow(appId, { title: titles[appId] || 'App' });
      },
      createNote: () => openWindow('notes', { title: 'New Note' }),
      showTime: () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      searchWeb: (query) => {
        // Placeholder: replace with real search integration
        console.info('searchWeb placeholder:', query);
      },
    }),
    [openWindow]
  );

  const appendMessage = (msg) => {
    setMessages((prev) => [...prev, { ...msg, id: `m-${Date.now()}-${prev.length}` }]);
  };

  const processInput = async (text) => {
    if (!text.trim()) return;
    const userMsg = {
      text,
      sender: 'user',
      timestamp: new Date(),
    };
    appendMessage(userMsg);
    setInput('');
    setIsLoading(true);

    const aiResponse = await assist({ text, handlers });
    playSound('aiMessage');
    appendMessage({ ...aiResponse, timestamp: new Date() });
    setIsLoading(false);
  };

  const { isListening, transcript, startListening, stopListening } = useVoice((finalText) => {
    processInput(finalText);
  });

  const handleSubmit = () => processInput(input);

  const bubbles = messages.map((message) => {
    const isUser = message.sender === 'user';
    return (
      <motion.div
        key={message.id}
        className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <motion.div
          className={`relative max-w-2xl px-4 py-3 rounded-2xl border transition-all duration-300 ${
            isUser
              ? 'bg-gradient-to-r from-cyan-500/20 via-cyan-500/10 to-transparent border-cyan-400/40 text-cyan-50'
              : 'bg-gradient-to-l from-slate-800/80 via-slate-900/70 to-slate-950/80 border-cyan-500/20 text-cyan-100'
          }`}
          whileHover={{ scale: 1.02 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-300/60 mb-1">
            {isUser ? <User size={14} /> : <Bot size={14} />}
            {isUser ? 'You' : 'Neural AI'}
            <span className="text-cyan-300/30">•</span>
            <span>{message.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</div>
          <div
            className={`absolute w-12 h-12 rounded-full blur-3xl opacity-30 ${
              isUser ? 'bg-cyan-500/40 -left-6 -bottom-4' : 'bg-blue-500/30 -right-6 -top-4'
            }`}
          ></div>
        </motion.div>
      </motion.div>
    );
  });

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-cyan-300 mb-2">AI Assistant</h1>
          <p className="text-cyan-300/60">Neural-powered conversation interface</p>
        </div>
        <div className="text-right text-sm text-cyan-300/60">
          {isListening ? 'Listening…' : transcript ? `Heard: ${transcript}` : 'Click mic to speak'}
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
        {bubbles}

        {isLoading && (
          <div className="flex justify-end">
            <div className="bg-slate-800/70 border border-cyan-400/30 rounded-xl px-4 py-3 text-cyan-200 flex items-center gap-3">
              <Loader size={18} className="animate-spin" />
              <span>Assistant is thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="space-y-3 pt-4 border-t border-cyan-400/20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {['Open notes', 'Open tasks', 'Show time', 'Summarize this'].map((prompt, idx) => (
            <motion.button
              key={idx}
              onClick={() => processInput(prompt)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-left px-3 py-2 rounded-lg bg-slate-800/50 border border-cyan-400/20 text-cyan-300/70 hover:text-cyan-100 hover:border-cyan-400/60 text-sm transition-all duration-300"
            >
              {prompt}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => (isListening ? stopListening() : startListening())}
            className={`relative p-3 rounded-xl border transition-all duration-300 ${
              isListening
                ? 'bg-gradient-to-br from-cyan-400/30 to-blue-600/30 border-cyan-400/80 shadow-lg shadow-cyan-500/50'
                : 'bg-slate-800/50 border-cyan-400/30 hover:border-cyan-400/60'
            }`}
          >
            {isListening ? (
              <Volume2 size={18} className="text-cyan-200 animate-pulse" />
            ) : (
              <Mic size={18} className="text-cyan-300" />
            )}
          </button>

          <div className="flex-1 bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-2 flex items-center gap-3 focus-within:border-cyan-400/70 focus-within:ring-1 focus-within:ring-cyan-400/30 transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="Type your message... (Enter to send)"
              className="flex-1 bg-transparent outline-none text-cyan-100 placeholder-cyan-300/40"
            />
            <motion.button
              onClick={handleSubmit}
              disabled={!input.trim() || isLoading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-2"
            >
              <Send size={18} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssistantApp;
