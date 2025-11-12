'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

/**
 * SoundToggle Component
 * 
 * A toggle button for ambient background sounds (placeholder for future feature).
 * Positioned subtly in the corner of the page.
 */
export default function SoundToggle() {
  const [isOn, setIsOn] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={() => setIsOn(!isOn)}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1, duration: 0.3 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className={`
        fixed bottom-6 right-6 z-50
        w-14 h-14 rounded-full
        flex items-center justify-center
        shadow-lg transition-all duration-300
        ${isOn 
          ? 'bg-purple-500 text-white' 
          : 'bg-white/80 text-gray-600 hover:bg-white'
        }
        border-2 border-purple-200
      `}
      title={isOn ? 'Turn off ambient sounds' : 'Turn on ambient sounds'}
      aria-label={isOn ? 'Turn off ambient sounds' : 'Turn on ambient sounds'}
    >
      <motion.span
        animate={{ rotate: isOn ? 360 : 0 }}
        transition={{ duration: 0.5 }}
        className="text-2xl"
      >
        {isOn ? '🔊' : '🔇'}
      </motion.span>
      
      {/* Pulse effect when on */}
      {isOn && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-purple-400"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />
      )}
    </motion.button>
  );
}

