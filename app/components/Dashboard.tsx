'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useUser } from '../contexts/UserContext';
import ThoughtBubble from './ThoughtBubble';
import HeroOpenBook from './HeroOpenBook';
import DailyLimitTracker from './DailyLimitTracker';

/**
 * Dashboard Component
 * 
 * Shows user's account status, remaining free stories, and upgrade options.
 * Displays different content for free vs premium users.
 */
export default function Dashboard() {
  const { user, logout, upgradeToPremium, canGenerateStory, resetDay } = useUser();

  if (!user) {
    return null;
  }

  const remainingStories = user.isPremium ? 'Unlimited' : Math.max(0, 3 - user.storiesGeneratedToday);
  const canGenerate = canGenerateStory();

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="flex justify-center mb-4">
          <HeroOpenBook size={100} glowIntensity={0.6} />
        </div>
        <h1 className="font-whimsical text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Welcome to Bedtime Beacon
        </h1>
        {user.email && (
          <p className="text-gray-600">Signed in as {user.email}</p>
        )}
        {user.isGuest && (
          <p className="text-gray-600">Guest Mode - Free Trial</p>
        )}
      </motion.div>

      {/* Daily Limit Tracker - Prominently displayed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center mb-8"
      >
        <DailyLimitTracker />
      </motion.div>

      {/* Account Status Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Status Card */}
        <ThoughtBubble delay={0.1}>
          <div className="text-center">
            <div className="text-4xl mb-4">
              {user.isPremium ? '⭐' : '🎭'}
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {user.isPremium ? 'Premium Member' : 'Free Member'}
            </h2>
            <p className="text-gray-600">
              {user.isPremium
                ? 'Unlimited stories and premium features'
                : 'Enjoy 3 free stories per day'}
            </p>
          </div>
        </ThoughtBubble>

        {/* Stories Remaining - Detailed View */}
        <ThoughtBubble delay={0.2}>
          <div className="text-center">
            <div className="text-4xl mb-4">
              {canGenerate ? '📚' : '⏰'}
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Stories Today
            </h2>
            <p className="text-3xl font-bold text-purple-600 mb-2">
              {remainingStories}
            </p>
            {!user.isPremium && (
              <p className="text-sm text-gray-500">
                {user.storiesGeneratedToday} of 3 used
              </p>
            )}
            {!canGenerate && !user.isPremium && (
              <p className="text-sm text-purple-600 mt-2">
                Daily limit reached. Reset at midnight!
              </p>
            )}
            {/* Reset Day button for testing (demo only) */}
            {!user.isPremium && process.env.NODE_ENV === 'development' && (
              <motion.button
                onClick={resetDay}
                className="mt-3 px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Demo: Reset daily limit for testing"
              >
                🔄 Reset Day (Demo)
              </motion.button>
            )}
          </div>
        </ThoughtBubble>
      </div>

      {/* Upgrade Prompt for Free Users */}
      {!user.isPremium && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <ThoughtBubble delay={0}>
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white text-center">
              <h3 className="text-2xl font-bold mb-2">✨ Unlock Premium Features ✨</h3>
              <p className="mb-4 opacity-90">
                Get unlimited stories, longer story options, download & share features, and more!
              </p>
              <motion.button
                onClick={upgradeToPremium}
                className="bg-white text-purple-600 font-bold px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Upgrade to Premium
              </motion.button>
              <p className="text-xs mt-2 opacity-75">
                This is a demo - clicking upgrades your account instantly
              </p>
            </div>
          </ThoughtBubble>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/create">
          <motion.div
            className="relative"
            title={!canGenerate ? "Your bedtime magic is spent for today! Upgrade to Premium for unlimited stories." : ""}
          >
            <motion.button
              disabled={!canGenerate}
              className={`
                px-8 py-4 rounded-full font-semibold text-lg transition-all relative
                ${canGenerate
                  ? 'bg-gradient-to-r from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700 text-white shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60'
                }
              `}
              whileHover={canGenerate ? { scale: 1.05 } : {}}
              whileTap={canGenerate ? { scale: 0.95 } : {}}
            >
              {canGenerate ? '✨ Create Story ✨' : '⏰ Daily Limit Reached'}
            </motion.button>
            {/* Tooltip for disabled state */}
            {!canGenerate && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-10"
              >
                Your bedtime magic is spent for today! Upgrade to Premium for unlimited stories.
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-600 rotate-45"></div>
              </motion.div>
            )}
          </motion.div>
        </Link>

        <motion.button
          onClick={logout}
          className="px-8 py-4 rounded-full font-semibold text-lg bg-white/80 hover:bg-white border-2 border-purple-200 text-gray-700 shadow-md transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Logout
        </motion.button>
      </div>

      {/* Premium Features List */}
      {user.isPremium && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <ThoughtBubble delay={0}>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
                ⭐ Premium Features Active ⭐
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Unlimited stories</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Long story options</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Interactive stories with choices</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Download & share stories</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Voice narration (coming soon)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>AI illustrations (coming soon)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>✓</span>
                  <span>Story library (coming soon)</span>
                </div>
              </div>
            </div>
          </ThoughtBubble>
        </motion.div>
      )}
    </div>
  );
}

