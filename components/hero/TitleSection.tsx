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
      <motion.button
        id="cta-learn-more"
        onClick={() => router.push('/learn')}
        aria-label="Start Explore XORAXI"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="group relative inline-flex items-center justify-center px-8 py-3.5 bg-white/5 backdrop-blur-md text-white border border-white/10 hover:border-accent-orange/80 hover:shadow-[0_0_20px_rgba(255,100,30,0.25)] transition-all duration-300 font-mono text-[10px] uppercase tracking-widest outline-none cursor-pointer"
        style={{
          clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)',
        }}
      >
        <span className="flex items-center gap-3">
          <span>Start Explore</span>
          <svg className="w-8 h-3 text-white/80 group-hover:text-accent-orange transition-all duration-300 transform group-hover:translate-x-1" viewBox="0 0 32 12" fill="none" stroke="currentColor">
            <path d="M0 6h28M23 1l5 5-5 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </motion.button>
    </div>
  );
};
export default TitleSection;
