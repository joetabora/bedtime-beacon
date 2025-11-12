'use client';

import { motion } from 'framer-motion';
import ChoiceBubble from './ChoiceBubble';
import ThoughtBubble from './ThoughtBubble';

/**
 * InteractiveChoices Component
 * 
 * Displays decision points in interactive stories for premium users.
 * Shows animated choice bubbles with magical effects.
 * 
 * @param choices - Array of choice options
 * @param selectedChoice - Index of currently selected choice (null if none)
 * @param onChoiceSelect - Handler for when a choice is selected
 * @param canGoBack - Whether user can go back and change choice
 * @param onGoBack - Handler for going back
 */
interface InteractiveChoicesProps {
  choices: string[];
  selectedChoice: number | null;
  onChoiceSelect: (index: number) => void;
  canGoBack?: boolean;
  onGoBack?: () => void;
  decisionNumber?: number;
}

export default function InteractiveChoices({
  choices,
  selectedChoice,
  onChoiceSelect,
  canGoBack = false,
  onGoBack,
  decisionNumber = 1,
}: InteractiveChoicesProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="my-8"
    >
      <ThoughtBubble delay={0}>
        <div className="space-y-4">
          {/* Decision header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-6"
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="text-2xl"
              >
                ✨
              </motion.div>
              <h3 className="text-xl font-bold text-gray-800 font-whimsical">
                What happens next?
              </h3>
              <motion.div
                animate={{ rotate: [0, -360] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="text-2xl"
              >
                ✨
              </motion.div>
            </div>
            <p className="text-sm text-gray-600">
              Decision {decisionNumber}: Choose your path
            </p>
          </motion.div>

          {/* Choice bubbles */}
          <div className="space-y-3">
            {choices.map((choice, index) => (
              <ChoiceBubble
                key={index}
                choice={choice}
                index={index}
                isSelected={selectedChoice === index}
                onClick={() => onChoiceSelect(index)}
              />
            ))}
          </div>

          {/* Go back button */}
          {canGoBack && selectedChoice !== null && onGoBack && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="pt-4 text-center"
            >
              <motion.button
                onClick={onGoBack}
                className="px-4 py-2 text-sm text-purple-600 hover:text-purple-700 font-medium rounded-lg hover:bg-purple-50 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ← Change your choice
              </motion.button>
            </motion.div>
          )}
        </div>
      </ThoughtBubble>
    </motion.div>
  );
}

