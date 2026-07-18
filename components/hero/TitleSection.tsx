'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUiStore, SLIDES_DATA } from '@/store/useUiStore';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';

export const TitleSection: React.FC = () => {
  const router = useRouter();
  const activeSlide = useUiStore((state) => state.activeSlide);
  const data = SLIDES_DATA[activeSlide];

  // Animation variants
  const subtitleVariants = {
    initial: { opacity: 0, y: 15, filter: 'blur(4px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, y: -10, filter: 'blur(2px)' },
  };

  const titleVariants = {
    initial: { opacity: 0, y: 30, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, y: -20, filter: 'blur(4px)' },
  };

  const descVariants = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  };

  const springTransition = {
    type: 'spring' as const,
    stiffness: 80,
    damping: 18,
    mass: 0.8,
  };

  return (
    <div className="flex flex-col items-start justify-center h-full max-w-lg min-h-[400px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide}
          className="flex flex-col items-start"
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {/* Subtitle */}
          <motion.span
            variants={subtitleVariants}
            transition={{ ...springTransition, delay: 0.05 }}
            className="text-xs font-mono tracking-widest text-accent-orange uppercase mb-3 font-semibold"
          >
            {data.subtitle}
          </motion.span>

          {/* Title */}
          <motion.h1
            variants={titleVariants}
            transition={{ ...springTransition, delay: 0.1 }}
            className="hero-title text-5xl md:text-7xl lg:text-8xl text-white mb-6 font-serif relative"
          >
            {data.title}
            <span className="block w-16 h-[2px] bg-white mt-4 opacity-80" />
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={descVariants}
            transition={{ ...springTransition, delay: 0.18 }}
            className="text-text-secondary text-sm md:text-base leading-relaxed mb-8 max-w-sm"
          >
            {data.desc}
          </motion.p>
        </motion.div>
      </AnimatePresence>

      {/* Button */}
      <Button
        id="cta-learn-more"
        variant="glass"
        onClick={() => router.push('/learn')}
        ariaLabel="Learn More about XORAXI"
        className="px-8 py-3.5 border border-white/10 hover:border-accent-orange hover:shadow-[0_0_20px_rgba(255,100,30,0.25)] transition-all duration-300"
      >
        Learn More
      </Button>
    </div>
  );
};
export default TitleSection;
