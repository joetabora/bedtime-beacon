'use client';

import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';

/**
 * DailyLimitTracker Component
 * 
 * A whimsical, animated display of remaining free stories.
 * Shows floating stars with count, or premium badge for premium users.
 * Features pulsing animations and bedtime-themed styling.
 */
export default function DailyLimitTracker() {
  const { user, canGenerateStory } = useUser();

  if (!user) return null;

  // Premium users have unlimited stories
  if (user.isPremium) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full shadow-lg"
      >
        <motion.span
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="text-2xl"
        >
          ⭐
        </motion.span>
        <span className="text-white font-semibold">Premium - Unlimited Stories</span>
      </motion.div>
    );
  }

  // Free users: show remaining stories
  const remainingStories = Math.max(0, 3 - user.storiesGeneratedToday);
  const canGenerate = canGenerateStory();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      {/* Floating stars container */}
      <div className="flex items-center gap-3 px-5 py-3 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border-2 border-purple-200">
        {/* Star icons */}
        <div className="flex items-center gap-1">
          {[...Array(3)].map((_, index) => {
            const isActive = index < remainingStories;
            return (
              <motion.div
                key={index}
                animate={{
                  scale: isActive ? [1, 1.2, 1] : [0.8, 0.8, 0.8],
                  opacity: isActive ? [0.8, 1, 0.8] : 0.3,
                  rotate: isActive ? [0, 10, -10, 0] : 0,
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: index * 0.2,
                  ease: "easeInOut",
                }}
                className="text-2xl"
              >
                {isActive ? '⭐' : '✨'}
              </motion.div>
            );
          })}
        </div>

        {/* Count display */}
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 font-medium">Stories Remaining</span>
          <motion.span
            key={remainingStories}
            initial={{ scale: 1.5, color: '#9333ea' }}
            animate={{ scale: 1, color: canGenerate ? '#9333ea' : '#ef4444' }}
            transition={{ duration: 0.3 }}
            className="text-2xl font-bold"
            style={{ color: canGenerate ? '#9333ea' : '#ef4444' }}
          >
            {remainingStories}
          </motion.span>
        </div>

        {/* Status indicator */}
        {!canGenerate && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-1 text-red-500 text-sm font-medium"
          >
            <span>⏰</span>
            <span>Limit Reached</span>
          </motion.div>
        )}
      </div>

      {/* Glowing orb effect when stories available */}
      {canGenerate && remainingStories > 0 && (
        <motion.div
          className="absolute -inset-1 bg-purple-400 rounded-2xl opacity-20 blur-xl"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </motion.div>
  );
}

