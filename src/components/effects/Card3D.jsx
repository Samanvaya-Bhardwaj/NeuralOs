import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const Card3D = ({ 
  children, 
  frontContent, 
  backContent,
  className = '' 
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      className={`relative w-full h-full cursor-pointer ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
      onClick={() => setIsFlipped(!isFlipped)}
      animate={{
        rotateY: isFlipped ? 180 : 0,
      }}
      transition={{
        duration: 0.6,
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
    >
      {/* Front */}
      <motion.div
        className="absolute inset-0 rounded-xl border border-cyan-400/30 bg-gradient-to-br from-slate-800/80 via-slate-900/70 to-slate-950/80 p-6 flex items-center justify-center"
        style={{
          backfaceVisibility: 'hidden',
        }}
      >
        {frontContent || children}
      </motion.div>

      {/* Back */}
      <motion.div
        className="absolute inset-0 rounded-xl border border-blue-400/30 bg-gradient-to-br from-blue-900/40 via-slate-900/70 to-purple-900/40 p-6 flex items-center justify-center"
        style={{
          backfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
        }}
      >
        {backContent}
      </motion.div>
    </motion.div>
  );
};

export const Cube3D = ({ children }) => {
  return (
    <motion.div
      className="w-48 h-48"
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1200px',
      }}
      animate={{
        rotateX: [0, 360],
        rotateY: [0, 360],
      }}
      transition={{
        duration: 10,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      {/* 6 Cube Faces */}
      {[
        { transform: 'translateZ(96px)', label: 'Front', color: 'from-cyan-500/20' },
        { transform: 'rotateY(180deg) translateZ(96px)', label: 'Back', color: 'from-blue-500/20' },
        { transform: 'rotateY(90deg) translateZ(96px)', label: 'Right', color: 'from-purple-500/20' },
        { transform: 'rotateY(-90deg) translateZ(96px)', label: 'Left', color: 'from-pink-500/20' },
        { transform: 'rotateX(90deg) translateZ(96px)', label: 'Top', color: 'from-green-500/20' },
        { transform: 'rotateX(-90deg) translateZ(96px)', label: 'Bottom', color: 'from-orange-500/20' },
      ].map((face, i) => (
        <div
          key={i}
          className={`absolute w-48 h-48 border border-cyan-400/40 bg-gradient-to-br ${face.color} to-transparent flex items-center justify-center text-cyan-200 font-bold`}
          style={{
            transform: face.transform,
            backfaceVisibility: 'hidden',
          }}
        >
          {face.label}
        </div>
      ))}
    </motion.div>
  );
};

export const Torus3D = () => {
  return (
    <motion.div
      className="w-40 h-40 relative"
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1200px',
      }}
      animate={{
        rotateX: [0, 360],
        rotateY: [0, 360],
      }}
      transition={{
        duration: 12,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute top-1/2 left-1/2 w-32 h-16 border-2 border-cyan-400/50 rounded-full"
          style={{
            transform: `translate(-50%, -50%) rotateY(${i * 30}deg) translateZ(40px)`,
          }}
        />
      ))}
    </motion.div>
  );
};
