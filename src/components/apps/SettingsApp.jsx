import React, { useState } from 'react';
import { Volume2, Zap, Eye } from 'lucide-react';

const SettingsApp = () => {
  const [settings, setSettings] = useState({
    theme: 'dark',
    notifications: true,
    soundEffects: false,
    animationsEnabled: true,
    blurIntensity: 'medium',
  });

  const updateSetting = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-cyan-300 mb-2">Settings</h1>
        <p className="text-cyan-300/60">Customize your Neural OS experience</p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {/* Display Settings */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/30 space-y-4">
          <h2 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
            <Eye size={20} />
            Display Settings
          </h2>

          <div className="space-y-4">
            {/* Theme */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-300 font-medium">Theme</p>
                <p className="text-cyan-300/60 text-sm">Choose your preferred theme</p>
              </div>
              <select
                value={settings.theme}
                onChange={(e) => updateSetting('theme', e.target.value)}
                className="bg-slate-800/50 border border-cyan-400/30 text-cyan-300 rounded-lg px-4 py-2 focus:outline-none focus:border-cyan-400/80 transition-all duration-300"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="auto">Auto</option>
              </select>
            </div>

            {/* Blur Intensity */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-300 font-medium">Blur Intensity</p>
                <p className="text-cyan-300/60 text-sm">Adjust glassmorphism effect</p>
              </div>
              <select
                value={settings.blurIntensity}
                onChange={(e) => updateSetting('blurIntensity', e.target.value)}
                className="bg-slate-800/50 border border-cyan-400/30 text-cyan-300 rounded-lg px-4 py-2 focus:outline-none focus:border-cyan-400/80 transition-all duration-300"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/30 space-y-4">
          <h2 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
            <Zap size={20} />
            Notifications & Audio
          </h2>

          <div className="space-y-4">
            {/* Notifications Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-300 font-medium">Notifications</p>
                <p className="text-cyan-300/60 text-sm">Receive system notifications</p>
              </div>
              <button
                onClick={() => updateSetting('notifications', !settings.notifications)}
                className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                  settings.notifications
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-600'
                    : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-all duration-300 ${
                    settings.notifications ? 'translate-x-6' : ''
                  }`}
                ></div>
              </button>
            </div>

            {/* Sound Effects Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-300 font-medium">Sound Effects</p>
                <p className="text-cyan-300/60 text-sm">Enable audio feedback</p>
              </div>
              <button
                onClick={() => updateSetting('soundEffects', !settings.soundEffects)}
                className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                  settings.soundEffects
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-600'
                    : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-all duration-300 ${
                    settings.soundEffects ? 'translate-x-6' : ''
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </div>

        {/* Performance */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/30 space-y-4">
          <h2 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
            <Volume2 size={20} />
            Performance
          </h2>

          <div className="space-y-4">
            {/* Animations Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-300 font-medium">Enable Animations</p>
                <p className="text-cyan-300/60 text-sm">Smooth transitions and effects</p>
              </div>
              <button
                onClick={() => updateSetting('animationsEnabled', !settings.animationsEnabled)}
                className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                  settings.animationsEnabled
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-600'
                    : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-all duration-300 ${
                    settings.animationsEnabled ? 'translate-x-6' : ''
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/30 space-y-4">
          <h2 className="text-lg font-bold text-cyan-300">System Information</h2>

          <div className="space-y-3 text-cyan-300/70 text-sm">
            <div className="flex justify-between">
              <span>Neural OS Version</span>
              <span className="text-cyan-300">v1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span>Build Number</span>
              <span className="text-cyan-300">2025.12.001</span>
            </div>
            <div className="flex justify-between">
              <span>Last Updated</span>
              <span className="text-cyan-300">Dec 12, 2025</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4">
        <button className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300">
          Save Changes
        </button>
        <button className="px-6 py-3 border border-cyan-400/50 text-cyan-300 font-semibold rounded-lg hover:bg-cyan-400/10 transition-all duration-300">
          Reset to Defaults
        </button>
      </div>
    </div>
  );
};

export default SettingsApp;
