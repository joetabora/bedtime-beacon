'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import StoryWizard from '../components/StoryWizard';
import HeroOpenBook from '../components/HeroOpenBook';
import SoundToggle from '../components/SoundToggle';
import { useUser } from '../contexts/UserContext';

/**
 * Create Story Page - Wizard-style story input
 * 
 * This page uses a wizard interface to collect story information one question at a time.
 * Features smooth animations and a magical bedtime aesthetic.
 * 
 * Questions collected:
 * 1. Child's name
 * 2. Age
 * 3. Favorite things/hobbies
 * 4. Current challenge/theme (optional)
 * 5. Story tone (Silly, Cozy, Adventurous)
 * 6. Story length (Short, Medium, Long)
 */

interface WizardData {
  childName: string;
  age: string;
  favorites: string;
  theme: string;
  tone: 'Silly' | 'Cozy' | 'Adventurous';
  length: 'Short' | 'Medium' | 'Long';
}

export default function CreateStory() {
  const router = useRouter();
  const { user, canGenerateStory, incrementStoryCount } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (user === null) {
      router.push('/login');
    }
  }, [user, router]);

  // Check if user can generate story
  useEffect(() => {
    if (user && !canGenerateStory()) {
      setError('You\'ve reached your daily limit of 3 stories. Upgrade to Premium for unlimited stories!');
    }
  }, [user, canGenerateStory]);
  
  // Generate star positions only on client to avoid hydration mismatch
  const [starPositions, setStarPositions] = useState<Array<{ left: number; top: number; duration: number; delay: number }>>([]);
  
  useEffect(() => {
    // Generate positions only on client side
    setStarPositions(
      Array.from({ length: 20 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: 3 + Math.random() * 2,
        delay: Math.random() * 3,
      }))
    );
  }, []);

  /**
   * Handle wizard form submission
   * Sends the collected data to the API route to generate a story
   */
  const handleSubmit = async (data: WizardData) => {
    setError(null);
    
    // Check if user can generate story
    if (!canGenerateStory()) {
      setError('You\'ve reached your daily limit of 3 stories. Upgrade to Premium for unlimited stories!');
      return;
    }
    
    setIsLoading(true);

    try {
      // Send form data to our API route
      // Include premium status for interactive story generation
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          isPremium: user?.isPremium || false, // Include premium status
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.error || 'Failed to generate story';
        
        // Handle specific error cases with user-friendly messages
        if (response.status === 429) {
          throw new Error(
            'OpenAI API quota exceeded. Please check your OpenAI account billing and usage limits. ' +
            'You may need to add credits or upgrade your plan at https://platform.openai.com/account/billing'
          );
        } else if (response.status === 401) {
          throw new Error(
            'OpenAI API key is invalid or missing. Please check your .env.local file and ensure OPENAI_API_KEY is set correctly.'
          );
        } else if (response.status === 500 && errorMessage.includes('API key')) {
          if (errorMessage.includes('GEMINI_API_KEY')) {
            throw new Error(
              'Gemini API key is not configured. Please set GEMINI_API_KEY in your .env.local file. Get your free API key at https://aistudio.google.com/'
            );
          } else {
            throw new Error(
              'API key is not configured. Please check your .env.local file and ensure the required API key is set.'
            );
          }
        }
        
        throw new Error(errorMessage);
      }

      const { storyId } = await response.json();
      
      // Increment story count for free users
      incrementStoryCount();
      
      // Navigate to the story page with the generated story ID
      router.push(`/story/${storyId}`);
    } catch (err) {
      console.error('Error generating story:', err);
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-amber-50 py-12 px-4 relative overflow-hidden">
      {/* Ambient sound toggle */}
      <SoundToggle />
      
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
            opacity: [0.2, 0.6, 0.2],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: pos.duration,
            repeat: Infinity,
            delay: pos.delay,
          }}
        />
      ))}
      
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header with animated logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <Link 
            href="/" 
            className="text-purple-600 hover:text-purple-700 font-medium mb-4 inline-block transition-colors"
          >
            ← Back to Home
          </Link>
          <div className="flex justify-center mb-4">
            <HeroOpenBook size={100} glowIntensity={0.6} />
          </div>
          <h1 className="font-whimsical text-4xl md:text-5xl font-bold text-gray-800 mb-2">
            Create a Story
          </h1>
          <p className="text-gray-600 text-lg">
            Let's create a magical bedtime story together
          </p>
        </motion.div>

        {/* Wizard interface */}
        <StoryWizard
          onSubmit={handleSubmit}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
}
