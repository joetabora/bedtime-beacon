'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useUser } from '../../contexts/UserContext';
import { useStory } from '../../contexts/StoryContext';
import InteractiveChoices from '../../components/InteractiveChoices';

/**
 * Story Display Page - Shows the generated bedtime story
 * 
 * This page displays the generated story in a cozy storybook layout with:
 * - Parchment-style background for the story text
 * - Smooth entrance animations
 * - Download and copy functionality
 * - Button to generate another story
 * 
 * PLACEHOLDER: Future features like AI-generated illustrations and voice narration
 * would be added to this page.
 */

interface StorySegment {
  text: string;
  decisionPoint?: {
    choices: string[];
    paths: string[];
  };
}

interface StoryData {
  story: string; // Linear story for free users
  segments?: StorySegment[]; // Interactive segments for premium users
  metadata: {
    childName: string;
    age: string;
    favorites: string;
    theme: string;
    tone: string;
    isInteractive?: boolean;
  };
}

export default function StoryPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { 
    storySegments, 
    currentSegmentIndex, 
    selectedChoices,
    setStorySegments, 
    selectChoice, 
    goBack, 
    canGoBack 
  } = useStory();
  const storyId = params.id as string;

  const isPremium = user?.isPremium || false;
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Determine if story is interactive (premium with segments)
  const isInteractive = isPremium && storyData?.segments && storyData.segments.length > 0;
  
  // Generate star positions only on client to avoid hydration mismatch
  const [starPositions, setStarPositions] = useState<Array<{ left: number; top: number; duration: number; delay: number }>>([]);
  const [premiumParticles, setPremiumParticles] = useState<Array<{ left: number; top: number }>>([]);

  /**
   * Fetch the story data when the page loads
   */
  useEffect(() => {
    async function fetchStory() {
      try {
        const response = await fetch(`/api/generate-story?id=${storyId}`);
        
        if (!response.ok) {
          throw new Error('Failed to load story');
        }

        const data = await response.json();
        setStoryData(data);
        
        // Initialize interactive story segments if premium and segments exist
        if (data.segments && Array.isArray(data.segments) && data.segments.length > 0) {
          setStorySegments(data.segments);
        } else {
          // Reset segments if not interactive
          setStorySegments([]);
        }
      } catch (err) {
        console.error('Error fetching story:', err);
        setError('Failed to load story. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }

    if (storyId) {
      fetchStory();
    }
  }, [storyId, isPremium]);

  useEffect(() => {
    // Generate star positions only on client side
    setStarPositions(
      Array.from({ length: 10 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: 3 + Math.random() * 2,
        delay: Math.random() * 3,
      }))
    );
    
    // Generate premium particles if premium user
    if (isPremium) {
      setPremiumParticles(
        Array.from({ length: 5 }, () => ({
          left: Math.random() * 100,
          top: Math.random() * 100,
        }))
      );
    }
  }, [isPremium]);

  /**
   * Copy story text to clipboard
   */
  const handleCopy = async () => {
    if (!storyData?.story) return;

    try {
      await navigator.clipboard.writeText(storyData.story);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('Failed to copy story. Please try again.');
    }
  };

  /**
   * Download story as a text file
   */
  const handleDownload = () => {
    if (!storyData?.story) return;

    const title = `Story for ${storyData.metadata.childName}`;
    const content = `${title}\n\n${storyData.story}`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `storynest-${storyData.metadata.childName.toLowerCase()}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Loading state with animation
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-amber-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full mx-auto mb-4"
          />
          <p className="text-gray-600 text-lg">Loading your magical story...</p>
        </motion.div>
      </div>
    );
  }

  // Error state
  if (error || !storyData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-amber-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <p className="text-red-600 mb-4 text-lg">{error || 'Story not found'}</p>
          <Link
            href="/create"
            className="inline-block bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Create a New Story
          </Link>
        </motion.div>
      </div>
    );
  }

  // Get current story content (interactive or linear)
  const getCurrentStoryContent = (): string => {
    if (isInteractive && storySegments.length > 0) {
      // Build story from segments up to current point
      let fullStory = '';
      for (let i = 0; i <= currentSegmentIndex; i++) {
        const segment = storySegments[i];
        if (segment) {
          fullStory += segment.text + '\n\n';
          
          // If this segment has a decision point and a choice was made
          if (segment.decisionPoint && selectedChoices[i] !== undefined && selectedChoices[i] !== -1) {
            const choiceIndex = selectedChoices[i];
            fullStory += segment.decisionPoint.paths[choiceIndex] + '\n\n';
          }
        }
      }
      return fullStory.trim();
    }
    // Linear story for free users
    return storyData.story;
  };

  // Format story text into paragraphs (split by double newlines)
  const storyContent = storyData ? getCurrentStoryContent() : '';
  const storyParagraphs = storyContent.split('\n\n').filter(p => p.trim());
  
  // Get current decision point if interactive
  const currentSegment = isInteractive && storySegments.length > 0 
    ? storySegments[currentSegmentIndex] 
    : null;
  const currentDecisionPoint = currentSegment?.decisionPoint;
  const hasMadeChoice = currentSegment 
    ? selectedChoices[currentSegmentIndex] !== undefined && selectedChoices[currentSegmentIndex] !== -1
    : false;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-amber-50 py-8 px-4 relative">
      {/* Animated background stars - more for premium users */}
      {starPositions.map((pos, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${pos.left}%`,
            top: `${pos.top}%`,
            width: isPremium ? '3px' : '4px',
            height: isPremium ? '3px' : '4px',
            background: isPremium
              ? `radial-gradient(circle, rgba(251, 191, 36, 0.8) 0%, rgba(147, 51, 234, 0.3) 100%)`
              : 'rgba(147, 51, 234, 0.3)',
          }}
          animate={{
            opacity: isPremium
              ? [0.3, 0.9, 0.3]
              : [0.2, 0.6, 0.2],
            scale: isPremium
              ? [0.5, 1.5, 0.5]
              : [0.5, 1, 0.5],
          }}
          transition={{
            duration: pos.duration,
            repeat: Infinity,
            delay: pos.delay,
          }}
        />
      ))}
      
      {/* Additional floating particles for premium users */}
      {isPremium && premiumParticles.map((pos, i) => (
        <motion.div
          key={`premium-${i}`}
          className="absolute w-2 h-2 rounded-full"
          style={{
            left: `${pos.left}%`,
            top: `${pos.top}%`,
            background: 'radial-gradient(circle, rgba(251, 191, 36, 0.6) 0%, transparent 70%)',
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, (Math.random() * 20 - 10) * (i % 2 === 0 ? 1 : -1), 0],
            opacity: [0.4, 0.8, 0.4],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.4,
            ease: 'easeInOut',
          }}
        />
      ))}
      
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header with navigation */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <Link 
            href="/" 
            className="text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            ← Back to Home
          </Link>
          <div className="flex gap-3">
            {/* Copy button - Premium only */}
            {isPremium ? (
              <motion.button
                onClick={handleCopy}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-white/90 hover:bg-white border-2 border-purple-200 rounded-lg text-gray-700 font-medium transition shadow-md"
              >
                {copied ? '✓ Copied!' : '📋 Copy Story'}
              </motion.button>
            ) : (
              <motion.button
                disabled
                className="px-4 py-2 bg-gray-100 border-2 border-gray-200 rounded-lg text-gray-400 font-medium cursor-not-allowed opacity-60"
                title="Premium feature - Upgrade to unlock"
              >
                🔒 Copy (Premium)
              </motion.button>
            )}
            
            {/* Download button - Premium only */}
            {isPremium ? (
              <motion.button
                onClick={handleDownload}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg font-medium transition shadow-md"
              >
                💾 Download
              </motion.button>
            ) : (
              <motion.button
                disabled
                className="px-4 py-2 bg-gray-100 border-2 border-gray-200 rounded-lg text-gray-400 font-medium cursor-not-allowed opacity-60"
                title="Premium feature - Upgrade to unlock"
              >
                🔒 Download (Premium)
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Storybook container with parchment background */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          {/* Parchment-style background */}
          <div 
            className="rounded-3xl shadow-2xl p-8 md:p-12 lg:p-16 mb-8 relative overflow-hidden"
            style={{
              background: 'linear-gradient(to bottom, #faf8f3 0%, #f5f1e8 100%)',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15), inset 0 0 100px rgba(139, 69, 19, 0.05)',
            }}
          >
            {/* Subtle texture overlay */}
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'radial-gradient(circle, #8b4513 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
            
            {/* Content */}
            <div className="relative z-10">
              {/* Story title */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="font-whimsical text-4xl md:text-5xl font-bold text-gray-800 mb-6 text-center"
              >
                A Story for {storyData.metadata.childName}
              </motion.h1>
              
              {/* Optional subtitle if we have more story metadata in the future */}
              {storyData.metadata.theme && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="text-center text-purple-600 font-medium mb-4"
                >
                  A story about {storyData.metadata.theme}
                </motion.p>
              )}

              {/* Story metadata (subtle display) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-center text-sm text-gray-600 mb-10 pb-6 border-b-2 border-amber-200"
              >
                <span className="font-semibold text-purple-600">{storyData.metadata.tone}</span>
                {storyData.metadata.theme && (
                  <>
                    <span className="mx-2 text-gray-400">•</span>
                    <span>Theme: <span className="font-medium">{storyData.metadata.theme}</span></span>
                  </>
                )}
              </motion.div>

              {/* Story content - displayed with smooth scroll-up animation */}
              <div className="prose prose-lg max-w-none">
                <div className="text-gray-800 leading-relaxed space-y-6 text-lg md:text-xl">
                  {storyParagraphs.map((paragraph, index) => (
                    <motion.p
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ 
                        delay: 0.6 + (index * 0.1), 
                        duration: 0.5,
                        ease: "easeOut"
                      }}
                      className="mb-6 text-justify md:text-left"
                    >
                      {paragraph.trim()}
                    </motion.p>
                  ))}
                </div>
              </div>

              {/* Interactive Choices for Premium Users */}
              {isInteractive && currentDecisionPoint && !hasMadeChoice && (
                <InteractiveChoices
                  choices={currentDecisionPoint.choices}
                  selectedChoice={selectedChoices[currentSegmentIndex] ?? null}
                  onChoiceSelect={selectChoice}
                  canGoBack={canGoBack()}
                  onGoBack={goBack}
                  decisionNumber={currentSegmentIndex + 1}
                />
              )}

              {/* Premium features placeholder */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                className="mt-12 pt-8 border-t-2 border-amber-200"
              >
                {isPremium ? (
                  <div className="text-center text-sm text-gray-500 space-y-2">
                    <p>🎨 Coming soon: AI-generated illustrations</p>
                    <p>🎙️ Coming soon: Voice narration</p>
                  </div>
                ) : (
                  <div className="text-center space-y-3">
                    <p className="text-sm text-gray-500">
                      🎨 AI-generated illustrations (Premium)
                    </p>
                    <p className="text-sm text-gray-500">
                      🎙️ Voice narration (Premium)
                    </p>
                    <Link href="/dashboard">
                      <motion.button
                        className="mt-2 px-4 py-2 bg-gradient-to-r from-purple-400 to-purple-600 text-white text-sm font-medium rounded-lg"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Upgrade to Premium →
                      </motion.button>
                    </Link>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="text-center space-y-4"
        >
          <Link href="/create">
            <motion.div
              className="inline-block bg-gradient-to-r from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700 text-white font-semibold text-lg px-8 py-4 rounded-full shadow-lg"
              whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(147, 51, 234, 0.4)" }}
              whileTap={{ scale: 0.95 }}
            >
              ✨ Generate Another Story ✨
            </motion.div>
          </Link>
          <p className="text-sm text-gray-500">
            Create a new personalized story for your child
          </p>
        </motion.div>
      </div>
    </div>
  );
}
