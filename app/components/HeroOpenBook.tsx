'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * HeroOpenBook Component
 * 
 * A magical open book icon with a pulsing light beam for the Bedtime Beacon hero section.
 * Features smooth animations and a cozy bedtime aesthetic.
 * 
 * @param size - Size of the book in pixels (default: 140)
 * @param glowIntensity - Intensity of the glow effect (0-1, default: 0.6)
 * @param pulseSpeed - Speed of the pulsing beam animation in seconds (default: 2)
 * @param floatSpeed - Speed of the floating animation in seconds (default: 4)
 */
interface HeroOpenBookProps {
  size?: number;
  glowIntensity?: number;
  pulseSpeed?: number;
  floatSpeed?: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  xOffset: number;
}

export default function HeroOpenBook({
  size = 140,
  glowIntensity = 0.6,
  pulseSpeed = 2,
  floatSpeed = 4,
}: HeroOpenBookProps) {
  // Calculate dimensions based on size prop
  const bookWidth = size;
  const bookHeight = size * 0.75;
  const beamHeight = size * 2;

  // Generate sparkle particle positions on client side only to avoid hydration mismatch
  const [sparkleParticles, setSparkleParticles] = useState<SparkleParticle[]>([]);

  useEffect(() => {
    // Generate sparkle positions only on client side
    const radius = bookWidth * 0.6;
    const particles: SparkleParticle[] = [];
    
    for (let i = 0; i < 6; i++) {
      const angle = (i * 360) / 6;
      const x = Math.cos((angle * Math.PI) / 180) * radius;
      const y = Math.sin((angle * Math.PI) / 180) * radius;
      const xOffset = (Math.random() * 20 - 10) * (i % 2 === 0 ? 1 : -1);
      
      particles.push({ x, y, xOffset });
    }
    
    setSparkleParticles(particles);
  }, [bookWidth]);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: bookWidth,
        height: beamHeight,
      }}
    >
      {/* Pulsing Light Beam */}
      <motion.div
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{
          width: bookWidth * 0.6,
          height: beamHeight,
          transformOrigin: 'center bottom',
        }}
        animate={{
          scaleY: [1, 1.3, 1],
          opacity: [0.3 * glowIntensity, 0.7 * glowIntensity, 0.3 * glowIntensity],
        }}
        transition={{
          duration: pulseSpeed,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Outer glow layer */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(ellipse at center bottom, 
              rgba(147, 51, 234, ${0.3 * glowIntensity}) 0%, 
              rgba(147, 51, 234, ${0.1 * glowIntensity}) 40%, 
              transparent 70%)`,
            filter: 'blur(20px)',
          }}
        />
        {/* Inner beam layer */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `linear-gradient(to top, 
              rgba(251, 191, 36, ${0.5 * glowIntensity}) 0%, 
              rgba(147, 51, 234, ${0.3 * glowIntensity}) 50%, 
              transparent 100%)`,
            filter: 'blur(15px)',
          }}
        />
        {/* Center core */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
          style={{
            width: bookWidth * 0.3,
            height: bookWidth * 0.3,
            background: `radial-gradient(circle, 
              rgba(251, 191, 36, ${0.8 * glowIntensity}) 0%, 
              rgba(251, 191, 36, 0) 70%)`,
            filter: 'blur(10px)',
          }}
        />
      </motion.div>

      {/* Open Book Container with Floating Animation */}
      <motion.div
        className="relative z-10"
        style={{
          width: bookWidth,
          height: bookHeight,
        }}
        animate={{
          y: [0, -12, 0],
          rotate: [0, 2, 0, -2, 0],
        }}
        transition={{
          duration: floatSpeed,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Book Cover - Left Page */}
        <motion.div
          className="absolute left-0 top-0 rounded-l-lg shadow-2xl"
          style={{
            width: bookWidth * 0.5,
            height: bookHeight,
            background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
            transformOrigin: 'right center',
            transform: 'perspective(300px) rotateY(-15deg)',
            boxShadow: `0 15px 40px rgba(139, 92, 246, ${0.4 * glowIntensity})`,
          }}
          animate={{
            boxShadow: [
              `0 15px 40px rgba(139, 92, 246, ${0.4 * glowIntensity})`,
              `0 20px 50px rgba(139, 92, 246, ${0.6 * glowIntensity})`,
              `0 15px 40px rgba(139, 92, 246, ${0.4 * glowIntensity})`,
            ],
          }}
          transition={{
            duration: pulseSpeed * 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Book spine */}
          <div
            className="absolute right-0 top-0 bottom-0 w-1"
            style={{
              background: 'linear-gradient(180deg, #6d28d9 0%, #4c1d95 100%)',
            }}
          />
        </motion.div>

        {/* Book Cover - Right Page */}
        <motion.div
          className="absolute right-0 top-0 rounded-r-lg shadow-2xl"
          style={{
            width: bookWidth * 0.5,
            height: bookHeight,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            transformOrigin: 'left center',
            transform: 'perspective(300px) rotateY(15deg)',
            boxShadow: `0 15px 40px rgba(139, 92, 246, ${0.4 * glowIntensity})`,
          }}
          animate={{
            boxShadow: [
              `0 15px 40px rgba(139, 92, 246, ${0.4 * glowIntensity})`,
              `0 20px 50px rgba(139, 92, 246, ${0.6 * glowIntensity})`,
              `0 15px 40px rgba(139, 92, 246, ${0.4 * glowIntensity})`,
            ],
          }}
          transition={{
            duration: pulseSpeed * 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.1,
          }}
        />

        {/* Book Pages - Left Side */}
        <div
          className="absolute left-1 top-2 rounded-l"
          style={{
            width: bookWidth * 0.45,
            height: bookHeight * 0.9,
            background: 'linear-gradient(90deg, #faf8f3 0%, #f5f1e8 100%)',
            boxShadow: 'inset 2px 0 4px rgba(0, 0, 0, 0.1)',
          }}
        >
          {/* Text lines on left page */}
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded"
              style={{
                top: `${20 + i * 15}%`,
                left: '10%',
                width: '80%',
                height: '2px',
                background: 'rgba(139, 92, 246, 0.15)',
              }}
            />
          ))}
        </div>

        {/* Book Pages - Right Side */}
        <div
          className="absolute right-1 top-2 rounded-r"
          style={{
            width: bookWidth * 0.45,
            height: bookHeight * 0.9,
            background: 'linear-gradient(90deg, #f5f1e8 0%, #faf8f3 100%)',
            boxShadow: 'inset -2px 0 4px rgba(0, 0, 0, 0.1)',
          }}
        >
          {/* Text lines on right page */}
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded"
              style={{
                top: `${20 + i * 15}%`,
                left: '10%',
                width: '80%',
                height: '2px',
                background: 'rgba(139, 92, 246, 0.15)',
              }}
            />
          ))}
        </div>

        {/* Central Light Source (glowing from book center) */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: bookWidth * 0.25,
            height: bookWidth * 0.25,
            background: `radial-gradient(circle, 
              rgba(251, 191, 36, ${0.9 * glowIntensity}) 0%, 
              rgba(251, 191, 36, ${0.5 * glowIntensity}) 50%, 
              transparent 100%)`,
            filter: 'blur(8px)',
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.6 * glowIntensity, 1 * glowIntensity, 0.6 * glowIntensity],
          }}
          transition={{
            duration: pulseSpeed,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Sparkle particles around book */}
        {sparkleParticles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute top-1/2 left-1/2 rounded-full"
            style={{
              width: '4px',
              height: '4px',
              background: 'rgba(251, 191, 36, 0.8)',
              filter: 'blur(1px)',
              x: particle.x,
              y: particle.y,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.5, 1.5, 0.5],
              x: [particle.x, particle.x + particle.xOffset, particle.x],
            }}
            transition={{
              duration: 2 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}

