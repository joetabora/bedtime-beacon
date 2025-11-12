'use client';

import { motion } from 'framer-motion';

/**
 * ChoiceBubble Component
 * 
 * A whimsical, animated button for story choices.
 * Features glowing effects, sparkles, and smooth animations.
 * Used in interactive stories for premium users.
 * 
 * @param choice - The text of the choice
 * @param index - Index of the choice (for animation delays)
 * @param isSelected - Whether this choice is currently selected
 * @param onClick - Handler for when choice is clicked
 */
interface ChoiceBubbleProps {
  choice: string;
  index: number;
  isSelected: boolean;
  onClick: () => void;
}

export default function ChoiceBubble({ choice, index, isSelected, onClick }: ChoiceBubbleProps) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ 
        opacity: 1, 
        y: 0, 
        scale: isSelected ? 1.05 : 1,
      }}
      transition={{ 
        delay: index * 0.1,
        duration: 0.4,
        type: "spring",
        stiffness: 300,
        damping: 20,
      }}
      whileHover={!isSelected ? { scale: 1.05, y: -5 } : {}}
      whileTap={{ scale: 0.95 }}
      className={`
        relative w-full px-6 py-4 rounded-2xl font-medium text-lg
        transition-all duration-300 shadow-lg
        ${isSelected
          ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white border-2 border-purple-400'
          : 'bg-white/90 hover:bg-white text-gray-800 border-2 border-purple-200 hover:border-purple-300'
        }
      `}
    >
      {/* Sparkle effects when selected */}
      {isSelected && (
        <>
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-yellow-300 rounded-full"
              style={{
                left: `${20 + i * 60}%`,
                top: '50%',
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.5, 0],
                y: [-10, -20, -30],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.3,
                ease: "easeOut",
              }}
            />
          ))}
          
          {/* Glowing beam effect */}
          <motion.div
            className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400/30 to-purple-600/30"
            animate={{
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </>
      )}
      
      {/* Choice text - remove number prefix if present for cleaner display */}
      <span className="relative z-10">
        {choice.replace(/^\d+\)\s*/, '')}
      </span>
      
      {/* Selection indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg"
        >
          <span className="text-white text-lg">✓</span>
        </motion.div>
      )}
    </motion.button>
  );
}

