'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import ThoughtBubble from './ThoughtBubble';

/**
 * LoginForm Component
 * 
 * A whimsical login/signup form with OAuth options and guest mode.
 * Features rounded inputs, soft shadows, and playful styling.
 */

export default function LoginForm() {
  const { login, signup, loginAsGuest } = useUser();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle OAuth login (mock - just shows a message)
   */
  const handleOAuth = (provider: 'google' | 'apple') => {
    // Mock OAuth - in production, implement real OAuth flow
    alert(`This is a demo. In production, ${provider} OAuth would be implemented here.`);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Toggle between Login and Signup */}
        <div className="flex gap-4 mb-8 justify-center">
          <motion.button
            onClick={() => {
              setIsLogin(true);
              setError(null);
            }}
            className={`px-6 py-3 rounded-full font-semibold transition-all ${
              isLogin
                ? 'bg-gradient-to-r from-purple-400 to-purple-600 text-white shadow-lg'
                : 'bg-white/80 text-gray-600 hover:bg-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Login
          </motion.button>
          <motion.button
            onClick={() => {
              setIsLogin(false);
              setError(null);
            }}
            className={`px-6 py-3 rounded-full font-semibold transition-all ${
              !isLogin
                ? 'bg-gradient-to-r from-purple-400 to-purple-600 text-white shadow-lg'
                : 'bg-white/80 text-gray-600 hover:bg-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Sign Up
          </motion.button>
        </div>

        {/* Form Card */}
        <ThoughtBubble delay={0.1}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-all bg-white/50"
                placeholder="your@email.com"
                autoFocus
              />
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-all bg-white/50"
                placeholder="••••••••"
              />
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-6 rounded-full shadow-lg disabled:cursor-not-allowed"
              whileHover={!isLoading ? { scale: 1.02 } : {}}
              whileTap={!isLoading ? { scale: 0.98 } : {}}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                  {isLogin ? 'Logging in...' : 'Creating account...'}
                </span>
              ) : (
                isLogin ? '✨ Login ✨' : '✨ Sign Up ✨'
              )}
            </motion.button>
          </form>
        </ThoughtBubble>

        {/* OAuth Options */}
        <div className="mt-6">
          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-gradient-to-br from-purple-50 via-blue-50 to-amber-50 text-gray-500">
                Or continue with
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            {/* Google OAuth */}
            <motion.button
              onClick={() => handleOAuth('google')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white/80 hover:bg-white border-2 border-purple-200 rounded-xl font-medium text-gray-700 transition-all shadow-md"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="text-xl">🔍</span>
              <span>Google</span>
            </motion.button>

            {/* Apple OAuth */}
            <motion.button
              onClick={() => handleOAuth('apple')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white/80 hover:bg-white border-2 border-purple-200 rounded-xl font-medium text-gray-700 transition-all shadow-md"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="text-xl">🍎</span>
              <span>Apple</span>
            </motion.button>
          </div>
        </div>

        {/* Continue as Guest */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <motion.button
            onClick={loginAsGuest}
            className="w-full px-4 py-3 bg-white/60 hover:bg-white/80 border-2 border-purple-300 rounded-xl font-medium text-purple-700 transition-all shadow-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            🎭 Continue as Guest (Free Trial)
          </motion.button>
          <p className="text-xs text-gray-500 text-center mt-2">
            Get 3 free stories per day to try Bedtime Beacon
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

