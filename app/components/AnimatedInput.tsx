'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

/**
 * AnimatedInput Component
 * 
 * A wrapper for form inputs with gentle animations and glow effects.
 * Adds sparkle animations on focus for a magical feel.
 */
interface AnimatedInputProps {
  label: string;
  required?: boolean;
  helpText?: string;
  children: ReactNode;
  delay?: number;
}

export default function AnimatedInput({ 
  label, 
  required = false, 
  helpText, 
  children, 
  delay = 0 
}: AnimatedInputProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="space-y-2"
    >
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label}
        {required && <span className="text-purple-500 ml-1">*</span>}
      </label>
      
      {/* Input container with glow effect */}
      <motion.div
        className="relative"
        whileFocus={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        {children}
        
        {/* Sparkle effect on focus */}
        <motion.div
          className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-300 rounded-full opacity-0"
          whileFocus={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
      </motion.div>
      
      {helpText && (
        <p className="text-xs text-gray-500 mt-1">{helpText}</p>
      )}
    </motion.div>
  );
}

