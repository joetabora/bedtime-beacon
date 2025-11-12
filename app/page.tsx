'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import HeroOpenBook from './components/HeroOpenBook';
import { useUser } from './contexts/UserContext';

/**
 * Welcome Page - The landing page for Bedtime Beacon
 * 
 * This is the first page users see when they visit Bedtime Beacon.
 * It introduces the app with a magical open book animation and pulsing light beam.
 * Features smooth entrance animations and a cozy bedtime aesthetic.
 */
export default function Home() {
  const router = useRouter();
  const { user } = useUser();
  // Generate star positions only on client to avoid hydration mismatch
  const [starPositions, setStarPositions] = useState<Array<{ left: number; top: number; duration: number; delay: number }>>([]);
  
  useEffect(() => {
    // Generate positions only on client side
    setStarPositions(
      Array.from({ length: 20 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: 2 + Math.random() * 2,
        delay: Math.random() * 2,
      }))
    );
  }, []);

  /**
   * Handle Start Story click - redirect to dashboard if logged in, else login
   */
  const handleStartStory = () => {
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-amber-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background stars */}
      {starPositions.map((pos, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-purple-300 rounded-full"
          style={{
            left: `${pos.left}%`,
            top: `${pos.top}%`,
          }}
          animate={{
            opacity: [0.2, 0.8, 0.2],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: pos.duration,
            repeat: Infinity,
            delay: pos.delay,
          }}
        />
      ))}
      
      <div className="max-w-2xl w-full text-center space-y-8 relative z-10">
        {/* Hero Open Book with Pulsing Light Beam */}
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex justify-center mb-6"
          style={{ minHeight: '40vh' }}
        >
          <HeroOpenBook 
            size={160} 
            glowIntensity={0.7}
            pulseSpeed={2.5}
            floatSpeed={5}
          />
        </motion.div>
        
        {/* Main heading with whimsical font */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="font-whimsical text-5xl md:text-6xl lg:text-7xl font-bold text-gray-800 mb-4"
        >
          Bedtime Beacon
        </motion.h1>
        
        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-xl md:text-2xl text-gray-700 font-medium"
        >
          Bedtime stories that grow with your child.
        </motion.p>
        
        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="text-lg text-gray-600 max-w-xl mx-auto leading-relaxed"
        >
          Create magical, personalized bedtime stories tailored to your child's age, interests, 
          and the important life lessons they're learning. Every story is unique, just like your child.
        </motion.p>
        
        {/* Call to action buttons */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="pt-6 flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <motion.button
            onClick={handleStartStory}
            className="bg-gradient-to-r from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700 text-white font-semibold text-lg px-8 py-4 rounded-full shadow-lg"
            whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(147, 51, 234, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            Start Story ✨
          </motion.button>
          
          {!user && (
            <Link href="/login">
              <motion.button
                className="bg-white/80 hover:bg-white border-2 border-purple-300 text-purple-700 font-semibold text-lg px-8 py-4 rounded-full shadow-md"
                whileHover={{ scale: 1.05, boxShadow: "0 10px 20px rgba(147, 51, 234, 0.2)" }}
                whileTap={{ scale: 0.95 }}
              >
                Login / Sign Up
              </motion.button>
            </Link>
          )}
          
          {user && (
            <Link href="/dashboard">
              <motion.button
                className="bg-white/80 hover:bg-white border-2 border-purple-300 text-purple-700 font-semibold text-lg px-8 py-4 rounded-full shadow-md"
                whileHover={{ scale: 1.05, boxShadow: "0 10px 20px rgba(147, 51, 234, 0.2)" }}
                whileTap={{ scale: 0.95 }}
              >
                Dashboard
              </motion.button>
            </Link>
          )}
        </motion.div>
        
        {/* Decorative elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="pt-12 text-gray-400 text-sm"
        >
          <p>✨ Magical stories await ✨</p>
        </motion.div>
      </div>
    </div>
  );
}
