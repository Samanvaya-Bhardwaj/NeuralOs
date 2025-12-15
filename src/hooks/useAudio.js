import { useCallback, useRef, useEffect } from 'react';

const SOUNDS = {
  windowOpen: '/sounds/window-open.mp3',
  windowClose: '/sounds/window-close.mp3',
  aiMessage: '/sounds/ai-message.mp3',
  notification: '/sounds/notification.mp3',
};

// Shared AudioContext (persistent across hook instances)
let audioContext = null;

const getAudioContext = () => {
  if (audioContext) {
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(err => console.warn('Failed to resume audio context:', err));
    }
    return audioContext;
  }

  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    console.log('AudioContext created:', audioContext.state);
    return audioContext;
  } catch (err) {
    console.error('Failed to create AudioContext:', err);
    return null;
  }
};

// Fallback synthesized sounds using Web Audio API
const synthesizeSounds = {
  windowOpen: () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      const now = ctx.currentTime;
      const duration = 0.2;
      
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + duration);
      
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
      
      osc.start(now);
      osc.stop(now + duration);
      console.log('windowOpen sound played');
    } catch (err) {
      console.error('Failed to synthesize windowOpen sound:', err);
    }
  },
  
  windowClose: () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      const now = ctx.currentTime;
      const duration = 0.15;
      
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + duration);
      
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
      
      osc.start(now);
      osc.stop(now + duration);
      console.log('windowClose sound played');
    } catch (err) {
      console.error('Failed to synthesize windowClose sound:', err);
    }
  },
  
  aiMessage: () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      
      const now = ctx.currentTime;
      // Create a sci-fi beep with two tones
      for (let i = 0; i < 2; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        const freq = 400 + i * 200;
        const startTime = now + i * 0.12;
        const duration = 0.1;
        
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.25, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
      }
      console.log('aiMessage sound played');
    } catch (err) {
      console.error('Failed to synthesize aiMessage sound:', err);
    }
  },
  
  notification: () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'triangle';
      const now = ctx.currentTime;
      const duration = 0.1;
      
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
      
      osc.start(now);
      osc.stop(now + duration);
      console.log('notification sound played');
    } catch (err) {
      console.error('Failed to synthesize notification sound:', err);
    }
  },
};

export const useAudio = () => {
  const audioRef = useRef(null);

  // Initialize AudioContext on first interaction
  useEffect(() => {
    const initAudio = () => {
      getAudioContext();
      document.removeEventListener('click', initAudio);
      document.removeEventListener('keydown', initAudio);
    };

    document.addEventListener('click', initAudio);
    document.addEventListener('keydown', initAudio);

    return () => {
      document.removeEventListener('click', initAudio);
      document.removeEventListener('keydown', initAudio);
    };
  }, []);

  const playSound = useCallback((soundKey) => {
    if (!SOUNDS[soundKey]) {
      console.warn(`Sound '${soundKey}' not found in SOUNDS config`);
      return;
    }

    console.log('playSound called with:', soundKey);

    try {
      // Try to play file-based sound first
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      audioRef.current = new Audio(SOUNDS[soundKey]);
      audioRef.current.volume = 0.5; // 50% volume
      
      audioRef.current.play().catch((err) => {
        console.warn(`Failed to play audio file '${soundKey}', using synthesized fallback:`, err);
        // Fallback to synthesized sound if file fails to load
        if (synthesizeSounds[soundKey]) {
          synthesizeSounds[soundKey]();
        }
      });
    } catch (err) {
      console.error(`Error playing sound '${soundKey}':`, err);
      // Fallback to synthesized sound on error
      if (synthesizeSounds[soundKey]) {
        synthesizeSounds[soundKey]();
      }
    }
  }, []);

  return { playSound };
};

