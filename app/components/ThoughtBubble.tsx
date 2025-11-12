'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

/**
 * ThoughtBubble Component
 * 
 * A floating, glowing card that contains form inputs.
 * Creates a magical, dreamy feel with soft shadows and glow effects.
 */
interface ThoughtBubbleProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export default function ThoughtBubble({ children, delay = 0, className = '' }: ThoughtBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay,
        ease: "easeOut",
      }}
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.2 },
      }}
      className={`
        relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 md:p-8
        shadow-lg hover:shadow-2xl
        border border-purple-100
        transition-all duration-300
        ${className}
      `}
      style={{
        boxShadow: '0 8px 32px rgba(147, 51, 234, 0.1), 0 0 0 1px rgba(147, 51, 234, 0.05)',
      }}
    >
      {/* Glow effect on hover */}
      <motion.div
        className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-200/0 via-purple-100/0 to-blue-200/0 opacity-0"
        whileHover={{ opacity: 0.3 }}
        transition={{ duration: 0.3 }}
        style={{ pointerEvents: 'none' }}
      />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}

