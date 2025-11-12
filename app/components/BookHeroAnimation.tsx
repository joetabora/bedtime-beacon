'use client';

import { motion } from 'framer-motion';

/**
 * BookHeroAnimation Component
 * 
 * An animated open book icon with a pulsing light beam.
 * Creates a magical, cozy, and futuristic feel for the bedtime story app.
 * 
 * Features:
 * - Open book with pages
 * - Pulsing light beam that expands and contracts
 * - Gentle floating animation
 * - Soft glow effects matching bedtime palette
 */
export default function BookHeroAnimation({ size = 120 }: { size?: number }) {
  return (
    <motion.div
      className="relative"
      animate={{
        y: [0, -10, 0],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      style={{ width: size, height: size * 0.8 }}
    >
      {/* Pulsing light beam */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Outer glow */}
        <motion.div
          className="absolute w-full h-full rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(147, 51, 234, 0.2) 0%, rgba(147, 51, 234, 0) 70%)',
            filter: 'blur(20px)',
          }}
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.2,
          }}
        />
        {/* Inner beam */}
        <motion.div
          className="absolute w-3/4 h-full rounded-full"
          style={{
            background: 'linear-gradient(180deg, rgba(251, 191, 36, 0.4) 0%, rgba(147, 51, 234, 0.2) 100%)',
            filter: 'blur(15px)',
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.div>

      {/* Open book */}
      <div className="relative z-10" style={{ width: size, height: size * 0.8 }}>
        {/* Book cover - left page */}
        <motion.div
          className="absolute left-0 top-0 rounded-l-lg shadow-2xl"
          style={{
            width: size * 0.5,
            height: size * 0.8,
            background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
            transformOrigin: 'right center',
            transform: 'perspective(200px) rotateY(-15deg)',
          }}
          animate={{
            boxShadow: [
              '0 10px 30px rgba(139, 92, 246, 0.3)',
              '0 15px 40px rgba(139, 92, 246, 0.5)',
              '0 10px 30px rgba(139, 92, 246, 0.3)',
            ],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Book spine */}
          <div
            className="absolute right-0 top-0 bottom-0 w-1"
            style={{
              background: 'linear-gradient(180deg, #6d28d9 0%, #4c1d95 100%)',
            }}
          />
        </motion.div>

        {/* Book cover - right page */}
        <motion.div
          className="absolute right-0 top-0 rounded-r-lg shadow-2xl"
          style={{
            width: size * 0.5,
            height: size * 0.8,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            transformOrigin: 'left center',
            transform: 'perspective(200px) rotateY(15deg)',
          }}
          animate={{
            boxShadow: [
              '0 10px 30px rgba(139, 92, 246, 0.3)',
              '0 15px 40px rgba(139, 92, 246, 0.5)',
              '0 10px 30px rgba(139, 92, 246, 0.3)',
            ],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.1,
          }}
        />

        {/* Book pages - left */}
        <div
          className="absolute left-1 top-2 rounded-l"
          style={{
            width: size * 0.45,
            height: size * 0.75,
            background: 'linear-gradient(90deg, #faf8f3 0%, #f5f1e8 100%)',
          }}
        >
          {/* Text lines on left page */}
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute w-full h-0.5 rounded"
              style={{
                top: `${20 + i * 15}%`,
                left: '10%',
                width: '80%',
                background: 'rgba(139, 92, 246, 0.2)',
                height: '2px',
              }}
            />
          ))}
        </div>

        {/* Book pages - right */}
        <div
          className="absolute right-1 top-2 rounded-r"
          style={{
            width: size * 0.45,
            height: size * 0.75,
            background: 'linear-gradient(90deg, #f5f1e8 0%, #faf8f3 100%)',
          }}
        >
          {/* Text lines on right page */}
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute w-full h-0.5 rounded"
              style={{
                top: `${20 + i * 15}%`,
                left: '10%',
                width: '80%',
                background: 'rgba(139, 92, 246, 0.2)',
                height: '2px',
              }}
            />
          ))}
        </div>

        {/* Light beam center point (glowing from book) */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: size * 0.2,
            height: size * 0.2,
            background: 'radial-gradient(circle, rgba(251, 191, 36, 0.8) 0%, rgba(251, 191, 36, 0) 70%)',
            filter: 'blur(8px)',
          }}
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>
    </motion.div>
  );
}

