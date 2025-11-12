'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

/**
 * StoryContext
 * 
 * Manages interactive story state for premium users.
 * Tracks story paths, choices made, and allows navigation.
 */

interface StorySegment {
  text: string;
  decisionPoint?: {
    choices: string[];
    paths: string[]; // Continuation text for each choice
  };
}

interface StoryContextType {
  storySegments: StorySegment[];
  currentSegmentIndex: number;
  selectedChoices: number[]; // Track choices made at each decision point
  setStorySegments: (segments: StorySegment[]) => void;
  selectChoice: (choiceIndex: number) => void;
  goBack: () => void;
  resetStory: () => void;
  canGoBack: () => boolean;
}

const StoryContext = createContext<StoryContextType | undefined>(undefined);

/**
 * StoryProvider Component
 * 
 * Provides story state management for interactive stories.
 */
export function StoryProvider({ children }: { children: ReactNode }) {
  const [storySegments, setStorySegments] = useState<StorySegment[]>([]);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<number[]>([]);

  /**
   * Select a choice at the current decision point
   */
  const selectChoice = (choiceIndex: number) => {
    const currentSegment = storySegments[currentSegmentIndex];
    
    if (!currentSegment?.decisionPoint) return;

    // Record the choice
    const newChoices = [...selectedChoices];
    newChoices[currentSegmentIndex] = choiceIndex;
    setSelectedChoices(newChoices);

    // Move to next segment
    if (currentSegmentIndex < storySegments.length - 1) {
      setCurrentSegmentIndex(currentSegmentIndex + 1);
    }
  };

  /**
   * Go back to previous decision point
   */
  const goBack = () => {
    if (currentSegmentIndex > 0) {
      // Find the previous decision point
      let prevIndex = currentSegmentIndex - 1;
      while (prevIndex >= 0 && !storySegments[prevIndex].decisionPoint) {
        prevIndex--;
      }
      
      if (prevIndex >= 0) {
        setCurrentSegmentIndex(prevIndex);
        // Clear choice at this decision point
        const newChoices = [...selectedChoices];
        newChoices[prevIndex] = -1;
        setSelectedChoices(newChoices);
      }
    }
  };

  /**
   * Check if user can go back
   */
  const canGoBack = (): boolean => {
    return currentSegmentIndex > 0 && selectedChoices.some((choice, idx) => 
      choice !== -1 && storySegments[idx]?.decisionPoint
    );
  };

  /**
   * Reset story state
   */
  const resetStory = () => {
    setStorySegments([]);
    setCurrentSegmentIndex(0);
    setSelectedChoices([]);
  };

  return (
    <StoryContext.Provider
      value={{
        storySegments,
        currentSegmentIndex,
        selectedChoices,
        setStorySegments,
        selectChoice,
        goBack,
        resetStory,
        canGoBack,
      }}
    >
      {children}
    </StoryContext.Provider>
  );
}

/**
 * useStory Hook
 * 
 * Custom hook to access story context
 */
export function useStory() {
  const context = useContext(StoryContext);
  if (context === undefined) {
    throw new Error('useStory must be used within a StoryProvider');
  }
  return context;
}

