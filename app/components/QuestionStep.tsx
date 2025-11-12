'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';

/**
 * QuestionStep Component
 * 
 * A single question step in the wizard interface.
 * Displays one question at a time with smooth animations.
 * 
 * Features:
 * - Floating thought bubble/card design
 * - Smooth fade and slide animations
 * - Support for different input types
 * - Accessible and mobile-friendly
 */
interface QuestionStepProps {
  question: string;
  description?: string;
  children: ReactNode;
  stepNumber: number;
  totalSteps: number;
  onBack?: () => void;
  showBack?: boolean;
}

export default function QuestionStep({
  question,
  description,
  children,
  stepNumber,
  totalSteps,
  onBack,
  showBack = false,
}: QuestionStepProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepNumber}
        initial={{ opacity: 0, x: 50, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -50, scale: 0.95 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full"
      >
        {/* Progress indicator */}
        <div className="mb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            {[...Array(totalSteps)].map((_, i) => (
              <motion.div
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i < stepNumber
                    ? 'bg-purple-500 w-8'
                    : i === stepNumber
                    ? 'bg-purple-400 w-6'
                    : 'bg-purple-200 w-2'
                }`}
                initial={{ width: i === stepNumber ? 8 : 2 }}
                animate={{
                  width: i < stepNumber ? 32 : i === stepNumber ? 24 : 8,
                  backgroundColor:
                    i < stepNumber
                      ? '#8b5cf6'
                      : i === stepNumber
                      ? '#a78bfa'
                      : '#e9d5ff',
                }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </div>
          <p className="text-sm text-gray-500">
            Step {stepNumber} of {totalSteps}
          </p>
        </div>

        {/* Back button */}
        {showBack && onBack && (
          <motion.button
            onClick={onBack}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 text-purple-600 hover:text-purple-700 font-medium flex items-center gap-2 transition-colors"
            whileHover={{ x: -4 }}
          >
            <span>←</span>
            <span>Back</span>
          </motion.button>
        )}

        {/* Question card */}
        <motion.div
          className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 md:p-10 shadow-2xl border border-purple-100"
          style={{
            boxShadow: '0 20px 60px rgba(147, 51, 234, 0.15), 0 0 0 1px rgba(147, 51, 234, 0.05)',
          }}
          whileHover={{
            boxShadow: '0 25px 70px rgba(147, 51, 234, 0.2), 0 0 0 1px rgba(147, 51, 234, 0.1)',
          }}
          transition={{ duration: 0.3 }}
        >
          {/* Question */}
          <h2 className="font-whimsical text-2xl md:text-3xl font-bold text-gray-800 mb-4 text-center">
            {question}
          </h2>

          {/* Description */}
          {description && (
            <p className="text-gray-600 text-center mb-6">{description}</p>
          )}

          {/* Input area */}
          <div className="mt-6">{children}</div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

