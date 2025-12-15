import React from 'react';
import { motion } from 'framer-motion';

const AnimatedBackground3D = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden perspective" style={{ perspective: '1000px' }}>
      {/* 3D Rotating Cube Background */}
      <motion.div
        className="absolute top-20 left-1/4 w-64 h-64"
        style={{
          transformStyle: 'preserve-3d',
        }}
        animate={{
          rotateX: [0, 360],
          rotateY: [0, 360],
          rotateZ: [0, 360],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="absolute inset-0 border-2 border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-transparent"
            style={{
              transform: `rotateY(${i * 60}deg) translateZ(128px)`,
              backfaceVisibility: 'hidden',
            }}
          />
        ))}
      </motion.div>

      {/* 3D Rotating Sphere (using layered circles) */}
      <motion.div
        className="absolute bottom-40 right-1/4 w-96 h-96"
        style={{
          transformStyle: 'preserve-3d',
        }}
        animate={{
          rotateX: [0, 360],
          rotateY: [0, -360],
          rotateZ: [0, 180],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute top-1/2 left-1/2 w-48 h-48 border-2 border-purple-400/30 rounded-full"
            style={{
              transform: `translate(-50%, -50%) rotateX(${i * 45}deg) rotateZ(${i * 45}deg)`,
              boxShadow: `inset 0 0 20px rgba(168, 85, 247, 0.2)`,
            }}
          />
        ))}
      </motion.div>

      {/* 3D Floating Particles */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={`particle-${i}`}
          className="absolute w-2 h-2 rounded-full bg-cyan-400/60"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            transformStyle: 'preserve-3d',
          }}
          animate={{
            rotateX: [0, 360],
            rotateY: [0, 360],
            y: [0, -100, 0],
            x: [0, Math.random() * 100 - 50, 0],
            z: [0, 100, 0],
          }}
          transition={{
            duration: 15 + Math.random() * 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* 3D Grid Floor Effect */}
      <div
        className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-cyan-500/5 via-transparent to-transparent"
        style={{
          perspective: '1200px',
          backgroundImage: `
            linear-gradient(0deg, rgba(34, 211, 238, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34, 211, 238, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          transformStyle: 'preserve-3d',
          transform: 'perspective(1000px) rotateX(60deg) translateZ(-100px)',
        }}
      />

      {/* 3D Light Effect Orbs */}
      {[
        { color: 'cyan', delay: 0 },
        { color: 'purple', delay: 2 },
        { color: 'blue', delay: 4 },
      ].map((item, idx) => (
        <motion.div
          key={`orb-${idx}`}
          className={`absolute w-80 h-80 rounded-full blur-3xl opacity-30`}
          style={{
            backgroundColor: `var(--color-${item.color})`,
            transformStyle: 'preserve-3d',
          }}
          animate={{
            x: [
              Math.random() * 200 - 100,
              Math.random() * 200 - 100,
              Math.random() * 200 - 100,
            ],
            y: [
              Math.random() * 200 - 100,
              Math.random() * 200 - 100,
              Math.random() * 200 - 100,
            ],
            z: [-100, 100, -100],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 15 + item.delay,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: item.delay,
          }}
          className={`absolute ${idx === 0 ? 'top-20 left-1/3 bg-cyan-500' : idx === 1 ? 'top-1/2 right-1/4 bg-purple-500' : 'bottom-20 right-1/3 bg-blue-500'}`}
        />
      ))}
    </div>
  );
};

export default AnimatedBackground3D;
