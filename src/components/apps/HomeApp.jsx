import React from 'react';
import { Zap, ArrowRight, Code, Brain } from 'lucide-react';

const HomeApp = () => {
  const features = [
    {
      icon: Brain,
      title: 'AI Assistant',
      description: 'Advanced neural network integration for intelligent responses',
      color: 'from-cyan-400 to-blue-600',
    },
    {
      icon: Code,
      title: 'Code Integration',
      description: 'Seamless coding environment with syntax highlighting',
      color: 'from-blue-400 to-purple-600',
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Optimized performance with real-time processing',
      color: 'from-purple-400 to-pink-600',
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
          Your futuristic AI-powered workspace. Navigate through apps using the sidebar to explore features.
        </p>
        <div className="flex items-center gap-4">
          <button className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300">
            Get Started
            <ArrowRight className="inline ml-2" size={18} />
          </button>
          <button className="px-6 py-3 border border-cyan-400/50 text-cyan-300 font-semibold rounded-xl hover:bg-cyan-400/10 transition-all duration-300">
            Learn More
          </button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/20 p-6 hover:border-cyan-400/60 transition-all duration-300"
            >
              {/* Hover Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>

              {/* Icon */}
              <div
                className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}
              >
                <Icon size={24} className="text-white" />
              </div>

              {/* Content */}
              <h3 className="text-cyan-300 font-bold mb-2">{feature.title}</h3>
              <p className="text-cyan-300/60 text-sm">{feature.description}</p>

              {/* Corner Accent */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-400/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
          );
        })}
      </div>

      {/* System Status */}
      <div className="mt-12 p-6 rounded-xl border border-cyan-400/20 bg-slate-800/20">
        <h3 className="text-cyan-300 font-bold mb-4">System Status</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-cyan-300/60">CPU Usage</span>
            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full w-3/4 bg-gradient-to-r from-cyan-400 to-blue-600"></div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-cyan-300/60">Memory</span>
            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full w-1/2 bg-gradient-to-r from-blue-400 to-purple-600"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeApp;
