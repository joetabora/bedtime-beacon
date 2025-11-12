'use client';

import { motion } from 'framer-motion';

/**
 * ToneSelector Component
 * 
 * Interactive toggle buttons for selecting story tone.
 * Features icons (🌙 Cozy, 🎭 Silly, 🗺️ Adventurous) with smooth animations.
 */
interface ToneSelectorProps {
  selectedTone: 'Silly' | 'Cozy' | 'Adventurous';
  onToneChange: (tone: 'Silly' | 'Cozy' | 'Adventurous') => void;
}

const tones = [
  { value: 'Cozy' as const, icon: '🌙', label: 'Cozy', description: 'Warm & comforting' },
  { value: 'Silly' as const, icon: '🎭', label: 'Silly', description: 'Fun & playful' },
  { value: 'Adventurous' as const, icon: '🗺️', label: 'Adventurous', description: 'Exciting journeys' },
];

export default function ToneSelector({ selectedTone, onToneChange }: ToneSelectorProps) {
  return (
    <div className="flex flex-wrap gap-4 justify-center">
      {tones.map((tone, index) => {
        const isSelected = selectedTone === tone.value;
        return (
          <motion.button
            key={tone.value}
            type="button"
            onClick={() => onToneChange(tone.value)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              relative flex flex-col items-center gap-2 px-6 py-4 rounded-xl
              transition-all duration-300 cursor-pointer
              ${isSelected
                ? 'bg-gradient-to-br from-purple-400 to-purple-600 text-white shadow-lg'
                : 'bg-white/80 text-gray-700 hover:bg-white shadow-md hover:shadow-lg'
              }
              border-2 ${isSelected ? 'border-purple-500' : 'border-purple-200'}
            `}
          >
            {/* Sparkle effect when selected */}
            {isSelected && (
              <motion.div
                className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-300 rounded-full"
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                }}
              />
            )}
            
            {/* Icon */}
            <span className="text-3xl">{tone.icon}</span>
            
            {/* Label */}
            <span className="font-semibold text-sm">{tone.label}</span>
            
            {/* Description */}
            <span className={`text-xs ${isSelected ? 'text-purple-100' : 'text-gray-500'}`}>
              {tone.description}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

