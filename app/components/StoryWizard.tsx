'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import QuestionStep from './QuestionStep';
import ThoughtBubble from './ThoughtBubble';
import { useUser } from '../contexts/UserContext';
import DailyLimitTracker from './DailyLimitTracker';
import UpgradePrompt from './UpgradePrompt';

/**
 * StoryWizard Component
 * 
 * Wizard-style interface that shows one question at a time.
 * Collects all story information step by step with smooth animations.
 * 
 * Questions:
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

interface StoryWizardProps {
  onSubmit: (data: WizardData) => void;
  isLoading: boolean;
  error: string | null;
}

export default function StoryWizard({ onSubmit, isLoading, error }: StoryWizardProps) {
  const { user, canGenerateStory } = useUser();
  const isPremium = user?.isPremium || false;
  const canGenerate = canGenerateStory();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<WizardData>({
    childName: '',
    age: '',
    favorites: '',
    theme: '',
    tone: 'Cozy',
    length: 'Short', // Default to Short for free users
  });

  // Check if user can generate story before proceeding
  useEffect(() => {
    if (user && !canGenerate && currentStep > 1) {
      // If user runs out of stories mid-wizard, show upgrade prompt
      // Don't block if they're already in the wizard
    }
  }, [user, canGenerate, currentStep]);

  const totalSteps = 6;

  /**
   * Handle input changes
   */
  const handleChange = (field: keyof WizardData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Move to next step
   */
  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Last step - submit the form
      onSubmit(formData);
    }
  };

  /**
   * Move to previous step
   */
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  /**
   * Check if current step is valid
   */
  const isStepValid = (): boolean => {
    switch (currentStep) {
      case 1:
        return formData.childName.trim().length > 0;
      case 2:
        return formData.age.trim().length > 0 && parseInt(formData.age) > 0 && parseInt(formData.age) <= 12;
      case 3:
        return true; // Optional
      case 4:
        return true; // Optional
      case 5:
        return true; // Always has a default
      case 6:
        return true; // Always has a default
      default:
        return false;
    }
  };

  // Show upgrade prompt if user can't generate stories at the start
  if (user && !canGenerate && currentStep === 1) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex justify-center"
        >
          <DailyLimitTracker />
        </motion.div>
        <UpgradePrompt />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Daily Limit Tracker - Floating at top */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex justify-center"
      >
        <DailyLimitTracker />
      </motion.div>

      {/* Progress indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">
            Step {currentStep} of {totalSteps}
          </span>
          <span className="text-sm text-gray-500">
            {Math.round((currentStep / totalSteps) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <motion.div
            className="bg-gradient-to-r from-purple-400 to-purple-600 h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </motion.div>

      {/* Step 1: Child's Name */}
      {currentStep === 1 && (
        <QuestionStep
          question="What's your child's name?"
          description="We'll personalize the story just for them"
          stepNumber={1}
          totalSteps={totalSteps}
          showBack={false}
        >
          <input
            type="text"
            value={formData.childName}
            onChange={(e) => handleChange('childName', e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && isStepValid() && handleNext()}
            className="w-full px-6 py-4 text-lg border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-all bg-white/50"
            placeholder="e.g., Emma or Alex"
            autoFocus
          />
        </QuestionStep>
      )}

      {/* Step 2: Age */}
      {currentStep === 2 && (
        <QuestionStep
          question={formData.childName ? `How old is ${formData.childName}?` : "How old is your child?"}
          description="We'll make the story age-appropriate"
          stepNumber={2}
          totalSteps={totalSteps}
          onBack={handleBack}
          showBack={true}
        >
          <input
            type="number"
            value={formData.age}
            onChange={(e) => handleChange('age', e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && isStepValid() && handleNext()}
            min="1"
            max="12"
            className="w-full px-6 py-4 text-lg border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-all bg-white/50"
            placeholder="e.g., 5"
            autoFocus
          />
        </QuestionStep>
      )}

      {/* Step 3: Favorites */}
      {currentStep === 3 && (
        <QuestionStep
          question={formData.childName ? `What does ${formData.childName} love?` : "What does your child love?"}
          description="Tell us about their favorite things, hobbies, or interests"
          stepNumber={3}
          totalSteps={totalSteps}
          onBack={handleBack}
          showBack={true}
        >
          <textarea
            value={formData.favorites}
            onChange={(e) => handleChange('favorites', e.target.value)}
            rows={4}
            className="w-full px-6 py-4 text-lg border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-all resize-none bg-white/50"
            placeholder="e.g., dinosaurs, space, painting, soccer, unicorns..."
            autoFocus
          />
        </QuestionStep>
      )}

      {/* Step 4: Theme (Optional) */}
      {currentStep === 4 && (
        <QuestionStep
          question="Any special lesson or theme?"
          description="What life lesson would you like the story to teach? (Optional)"
          stepNumber={4}
          totalSteps={totalSteps}
          onBack={handleBack}
          showBack={true}
        >
          <input
            type="text"
            value={formData.theme}
            onChange={(e) => handleChange('theme', e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleNext()}
            className="w-full px-6 py-4 text-lg border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition-all bg-white/50"
            placeholder="e.g., sharing, honesty, bravery, patience, kindness"
            autoFocus
          />
          <p className="text-sm text-gray-500 mt-2 text-center">
            Leave blank if you'd like a general story
          </p>
        </QuestionStep>
      )}

      {/* Step 5: Tone */}
      {currentStep === 5 && (
        <QuestionStep
          question="What story tone do you prefer?"
          description="Choose the mood for your bedtime story"
          stepNumber={5}
          totalSteps={totalSteps}
          onBack={handleBack}
          showBack={true}
        >
          <div className="flex flex-wrap gap-4 justify-center">
            {(['Cozy', 'Silly', 'Adventurous'] as const).map((tone) => {
              const isSelected = formData.tone === tone;
              const icons = { Cozy: '🌙', Silly: '🎭', Adventurous: '🗺️' };
              const descriptions = {
                Cozy: 'Warm & comforting',
                Silly: 'Fun & playful',
                Adventurous: 'Exciting journeys',
              };
              return (
                <motion.button
                  key={tone}
                  type="button"
                  onClick={() => handleChange('tone', tone)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    flex flex-col items-center gap-2 px-6 py-4 rounded-xl
                    transition-all duration-300 cursor-pointer
                    ${isSelected
                      ? 'bg-gradient-to-br from-purple-400 to-purple-600 text-white shadow-lg scale-105'
                      : 'bg-white/80 text-gray-700 hover:bg-white shadow-md hover:shadow-lg'
                    }
                    border-2 ${isSelected ? 'border-purple-500' : 'border-purple-200'}
                  `}
                >
                  <span className="text-3xl">{icons[tone]}</span>
                  <span className="font-semibold">{tone}</span>
                  <span className={`text-xs ${isSelected ? 'text-purple-100' : 'text-gray-500'}`}>
                    {descriptions[tone]}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </QuestionStep>
      )}

      {/* Step 6: Story Length */}
      {currentStep === 6 && (
        <QuestionStep
          question="How long should the story be?"
          description="Choose the perfect length for bedtime"
          stepNumber={6}
          totalSteps={totalSteps}
          onBack={handleBack}
          showBack={true}
        >
          <div className="flex flex-col gap-4">
            {([
              { value: 'Short' as const, label: 'Short', desc: 'Minimum 1,000 words', time: '~10 min', premium: false },
              { value: 'Medium' as const, label: 'Medium', desc: 'Minimum 2,000 words', time: '~20 min', premium: true },
              { value: 'Long' as const, label: 'Long', desc: 'Minimum 3,000 words', time: '~30 min', premium: true },
            ]).map((option) => {
              const isSelected = formData.length === option.value;
              const isDisabled = option.premium && !isPremium;
              
              return (
                <div key={option.value} className="relative">
                  <motion.button
                    type="button"
                    onClick={() => !isDisabled && handleChange('length', option.value)}
                    disabled={isDisabled}
                    whileHover={!isDisabled ? { scale: 1.02, x: 4 } : {}}
                    whileTap={!isDisabled ? { scale: 0.98 } : {}}
                    className={`
                      w-full px-6 py-4 rounded-xl text-left relative
                      transition-all duration-300
                      ${isDisabled
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                        : isSelected
                        ? 'bg-gradient-to-r from-purple-400 to-purple-600 text-white shadow-lg'
                        : 'bg-white/80 text-gray-700 hover:bg-white shadow-md hover:shadow-lg'
                      }
                      border-2 ${isDisabled ? 'border-gray-200' : isSelected ? 'border-purple-500' : 'border-purple-200'}
                    `}
                    title={isDisabled ? 'Premium only - Upgrade to unlock' : ''}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-lg">{option.label}</span>
                          {isDisabled && (
                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">
                              ⭐ Premium
                            </span>
                          )}
                        </div>
                        <div className={`text-sm ${isSelected ? 'text-purple-100' : isDisabled ? 'text-gray-400' : 'text-gray-500'}`}>
                          {option.desc} • {option.time}
                        </div>
                      </div>
                      {isSelected && !isDisabled && <span className="text-2xl">✓</span>}
                      {isDisabled && <span className="text-xl">🔒</span>}
                    </div>
                  </motion.button>
                  
                  {/* Premium tooltip on hover */}
                  {isDisabled && (
                    <div className="absolute top-full left-0 mt-2 w-full bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-10 opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                      Premium feature - Upgrade to unlock longer stories
                    </div>
                  )}
                </div>
              );
            })}
            
            {/* Premium upgrade prompt */}
            {!isPremium && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 bg-purple-50 border-2 border-purple-200 rounded-xl p-4 text-center"
              >
                <p className="text-sm text-purple-700">
                  <span className="font-semibold">⭐ Upgrade to Premium</span> to unlock Medium and Long story options
                </p>
              </motion.div>
            )}
          </div>
        </QuestionStep>
      )}

      {/* Error message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 bg-red-50 border-2 border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-lg"
        >
          <div className="flex items-start gap-3">
            <span className="text-xl flex-shrink-0">⚠️</span>
            <div className="flex-1">
              <p className="font-semibold mb-1">Oops! Something went wrong</p>
              <p className="text-sm leading-relaxed">{error}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Navigation buttons */}
      <div className="mt-8 flex justify-between items-center">
        <motion.button
          onClick={handleBack}
          disabled={currentStep === 1}
          className={`
            px-6 py-3 rounded-lg font-medium transition-all
            ${currentStep === 1
              ? 'text-gray-400 cursor-not-allowed'
              : 'text-purple-600 hover:text-purple-700 hover:bg-purple-50'
            }
          `}
          whileHover={currentStep !== 1 ? { x: -4 } : {}}
          whileTap={currentStep !== 1 ? { scale: 0.95 } : {}}
        >
          ← Back
        </motion.button>

        <div className="relative">
          {/* Show upgrade prompt if limit reached on final step */}
          {!canGenerate && currentStep === totalSteps && !isPremium && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4"
            >
              <UpgradePrompt 
                message="You've reached your daily limit! Upgrade to Premium to generate this story."
                compact={true}
                showButton={false}
              />
            </motion.div>
          )}
          
          <motion.button
            onClick={handleNext}
            disabled={!isStepValid() || isLoading || (currentStep === totalSteps && !canGenerate)}
            className={`
              px-8 py-3 rounded-full font-semibold text-lg transition-all relative
              ${!isStepValid() || isLoading || (currentStep === totalSteps && !canGenerate)
                ? 'bg-gray-400 text-white cursor-not-allowed opacity-60'
                : 'bg-gradient-to-r from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700 text-white shadow-lg'
              }
            `}
            whileHover={isStepValid() && !isLoading && (currentStep !== totalSteps || canGenerate) ? { scale: 1.05, boxShadow: "0 20px 40px rgba(147, 51, 234, 0.4)" } : {}}
            whileTap={isStepValid() && !isLoading && (currentStep !== totalSteps || canGenerate) ? { scale: 0.95 } : {}}
            title={currentStep === totalSteps && !canGenerate ? "Your bedtime magic is spent for today! Upgrade to Premium for unlimited stories." : ""}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                Creating magic...
              </span>
            ) : currentStep === totalSteps ? (
              !canGenerate ? '⏰ Daily Limit Reached' : '✨ Generate Story ✨'
            ) : (
              'Next →'
            )}
          </motion.button>
          
          {/* Tooltip for disabled state */}
          {currentStep === totalSteps && !canGenerate && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-72 bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-10"
            >
              Your bedtime magic is spent for today! Upgrade to Premium for unlimited stories.
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-600 rotate-45"></div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

