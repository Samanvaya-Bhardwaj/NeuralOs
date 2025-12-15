import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Minus, Maximize2 } from 'lucide-react';
import { useAudio } from '../../hooks/useAudio';

const AppWindow = ({
  id,
  title = 'Application',
  icon: Icon,
  width = 840,
  height = 520,
  x = 120,
  y = 120,
  zIndex = 10,
  children,
  onClose,
  onMinimize,
  onFocus,
  onUpdate,
}) => {
  const [position, setPosition] = useState({ x, y });
  const [size, setSize] = useState({ width, height });
  const [isClosing, setIsClosing] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [rotationX, setRotationX] = useState(0);
  const [rotationY, setRotationY] = useState(0);
  const { playSound } = useAudio();

  useEffect(() => {
    // Play sound when window opens
    playSound('windowOpen');
  }, [playSound]);

  // Track mouse position for 3D perspective effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => setPosition({ x, y }), [x, y]);
  useEffect(() => setSize({ width, height }), [width, height]);

  const handleDragEnd = (_, info) => {
    const nextPos = {
      x: position.x + info.offset.x,
      y: position.y + info.offset.y,
    };
    setPosition(nextPos);
    onUpdate?.(nextPos);
  };

  const startResize = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = size.width;
    const startHeight = size.height;

    const onMove = (event) => {
      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;
      const next = {
        width: Math.max(420, startWidth + deltaX),
        height: Math.max(320, startHeight + deltaY),
      };
      setSize(next);
    };

    const onUp = (event) => {
      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;
      const finalSize = {
        width: Math.max(420, startWidth + deltaX),
        height: Math.max(320, startHeight + deltaY),
      };
      setSize(finalSize);
      onUpdate?.(finalSize);

      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <motion.div
      layout
      drag
      dragMomentum={false}
      onPointerDown={() => onFocus?.(id)}
      onPointerEnter={() => {
        // Calculate 3D rotation based on mouse position
        if (mousePosition.x > 0) {
          const offsetX = (mousePosition.x - (position.x + size.width / 2)) * 0.01;
          const offsetY = (mousePosition.y - (position.y + size.height / 2)) * 0.01;
          setRotationY(Math.min(Math.max(offsetX, -5), 5));
          setRotationX(Math.min(Math.max(-offsetY, -5), 5));
        }
      }}
      onPointerLeave={() => {
        setRotationX(0);
        setRotationY(0);
      }}
      onDragEnd={handleDragEnd}
      initial={{ opacity: 0, scale: 0.95, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      transition={{ 
        type: 'spring',
        stiffness: 300,
        damping: 25,
        duration: 0.3
      }}
      style={{
        width: size.width,
        height: size.height,
        x: position.x,
        y: position.y,
        zIndex,
        transformStyle: 'preserve-3d',
        perspective: '1000px',
        rotateX: rotationX,
        rotateY: rotationY,
      }}
      className="absolute flex flex-col rounded-2xl overflow-hidden border border-cyan-500/20 bg-slate-900/70 backdrop-blur-xl shadow-2xl shadow-cyan-900/30"
    >
      <div className="bg-gradient-to-r from-slate-900/80 via-slate-800/60 to-slate-900/80 px-5 py-3 flex items-center justify-between select-none cursor-grab active:cursor-grabbing">
        <div className="flex items-center gap-3 text-cyan-300">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
          {Icon ? <Icon size={16} /> : null}
          <span className="font-semibold text-sm tracking-wide">{title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onMinimize?.(id)}
            className="p-2 rounded-lg hover:bg-slate-800/70 transition-colors"
            aria-label="Minimize"
          >
            <Minus size={16} className="text-cyan-400" />
          </button>
          <button
            onClick={() => onUpdate?.({ width: 960, height: 640 })}
            className="p-2 rounded-lg hover:bg-slate-800/70 transition-colors"
            aria-label="Maximize"
          >
            <Maximize2 size={16} className="text-cyan-400" />
          </button>
          <button
            onClick={() => {
              playSound('windowClose');
              setIsClosing(true);
              setTimeout(() => onClose?.(id), 150);
            }}
            className="p-2 rounded-lg hover:bg-red-900/60 transition-colors"
            aria-label="Close"
          >
            <X size={16} className="text-cyan-400" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-gradient-to-br from-slate-900/40 via-slate-950/60 to-slate-900/40 overflow-auto p-6">
        {children}
      </div>

      <div className="h-1 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent"></div>

      <div
        onPointerDown={startResize}
        className="absolute right-2 bottom-2 w-4 h-4 cursor-se-resize text-cyan-400"
        aria-label="Resize"
      >
        <div className="w-full h-full border-r-2 border-b-2 border-cyan-400/60"></div>
      </div>
    </motion.div>
  );
};

export default AppWindow;
