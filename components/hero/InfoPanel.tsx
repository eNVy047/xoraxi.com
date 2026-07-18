'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUiStore, SLIDES_DATA } from '@/store/useUiStore';
import Waveform from '../ui/Waveform';
import NavController from '../navigation/NavController';

export const InfoPanel: React.FC = () => {
  const activeSlide = useUiStore((state) => state.activeSlide);
  const data = SLIDES_DATA[activeSlide];

  const springTransition = {
    type: 'spring' as const,
    stiffness: 80,
    damping: 18,
    mass: 0.8,
  };

  return (
    <div className="flex flex-col justify-between h-full min-h-[400px] py-4 pr-4">
      {/* Top Section - Decorative Waveform */}
      <div className="w-full flex flex-col items-end">
        <Waveform />
        <span className="text-[10px] font-mono tracking-widest text-text-secondary uppercase mt-2">
          SIGNAL DAMPING: 88.4%
        </span>
      </div>

      {/* Middle Section - Slide content */}
      <div className="my-8 text-right flex flex-col items-end">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={springTransition}
            className="flex flex-col items-end max-w-[280px]"
          >
            <h3 className="text-xs font-mono tracking-widest text-white uppercase font-bold mb-3">
              {data.rightTitle}
            </h3>
            <p className="text-text-secondary text-xs leading-relaxed">
              {data.rightDesc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Section - Indicator & Nav Controls */}
      <div className="flex flex-col items-end gap-6">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-serif text-white font-light">
            {activeSlide + 1}
          </span>
          <span className="text-xs font-mono text-text-secondary">/</span>
          <span className="text-xs font-mono text-text-secondary">
            {SLIDES_DATA.length}
          </span>
        </div>
        
        <NavController />
      </div>
    </div>
  );
};
export default InfoPanel;
