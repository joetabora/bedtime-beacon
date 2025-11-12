'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useUser } from '../contexts/UserContext';

/**
 * UpgradePrompt Component
 * 
 * A playful, whimsical prompt encouraging users to upgrade to Premium.
 * Features soft animations and bedtime-themed styling.
 */
interface UpgradePromptProps {
  message?: string;
  showButton?: boolean;
  compact?: boolean;
}

export default function UpgradePrompt({ 
  message = "Your bedtime magic is spent for today! Upgrade to Premium for unlimited stories.",
  showButton = true,
  compact = false 
}: UpgradePromptProps) {
  const { user } = useUser();

  if (!user || user.isPremium) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={compact ? 'p-4' : 'p-6'}
    >
      <div className="bg-gradient-to-r from-purple-50 to-amber-50 border-2 border-purple-300 rounded-2xl shadow-lg p-6 relative overflow-hidden">
        {/* Background sparkles */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-purple-300 rounded-full"
            style={{
              left: `${20 + i * 20}%`,
              top: `${20 + i * 15}%`,
            }}
            animate={{
              opacity: [0.3, 0.8, 0.3],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        ))}

        <div className="relative z-10 text-center">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="text-4xl mb-3"
          >
            ✨
          </motion.div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Upgrade to Premium
          </h3>
          <p className="text-gray-600 mb-4">
            {message}
          </p>
          
          {showButton && (
            <Link href="/dashboard">
              <motion.button
                className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-full shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Upgrade to Premium →
              </motion.button>
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}

