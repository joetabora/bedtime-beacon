'use client';

import { motion } from 'framer-motion';

/**
 * AnimatedLogo Component
 * 
 * A floating, whimsical logo animation for the StoryNest brand.
 * Features a moon or nest icon that gently floats to create a magical feel.
 */
export default function AnimatedLogo({ size = 60 }: { size?: number }) {
  return (
    <motion.div
      className="relative"
      animate={{
        y: [0, -10, 0],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {/* Moon icon with stars */}
      <div className="relative" style={{ width: size, height: size }}>
        {/* Main moon */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-200 to-amber-100 shadow-lg"
          style={{ width: size, height: size }}
          animate={{
            boxShadow: [
              '0 0 20px rgba(251, 191, 36, 0.3)',
              '0 0 30px rgba(251, 191, 36, 0.5)',
              '0 0 20px rgba(251, 191, 36, 0.3)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        {/* Moon face */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full" style={{ marginTop: -size * 0.15, marginLeft: -size * 0.1 }} />
            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full" style={{ marginTop: -size * 0.15, marginLeft: size * 0.1 }} />
          </div>
          <div className="absolute bottom-0 w-4 h-3 border-2 border-amber-600 rounded-b-full border-t-transparent" style={{ marginBottom: size * 0.15 }} />
        </div>
        {/* Sparkle stars around moon */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-yellow-300 rounded-full"
            style={{
              top: `${20 + i * 30}%`,
              left: `${i % 2 === 0 ? -10 : 110}%`,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

