'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useUiStore } from '@/store/useUiStore';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const NavController: React.FC = () => {
  const { activeSlide, nextSlide, prevSlide, setHoveredElement, setClickedElement } = useUiStore();

  // Keyboard navigation setup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  const handlePrevClick = () => {
    setClickedElement('nav-prev');
    setTimeout(() => setClickedElement(null), 300);
    prevSlide();
  };

  const handleNextClick = () => {
    setClickedElement('nav-next');
    setTimeout(() => setClickedElement(null), 300);
    nextSlide();
  };

  return (
    <div className="flex items-center gap-4">
      {/* Prev Button */}
      <motion.button
        id="nav-prev"
        onClick={handlePrevClick}
        onPointerEnter={() => setHoveredElement('nav-prev')}
        onPointerLeave={() => setHoveredElement(null)}
        aria-label="Previous slide"
        whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.08)' }}
        whileTap={{ scale: 0.95 }}
        className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-accent-orange"
      >
        <ChevronLeft className="w-5 h-5" />
      </motion.button>

      {/* Next Button */}
      <motion.button
        id="nav-next"
        onClick={handleNextClick}
        onPointerEnter={() => setHoveredElement('nav-next')}
        onPointerLeave={() => setHoveredElement(null)}
        aria-label="Next slide"
        whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.08)' }}
        whileTap={{ scale: 0.95 }}
        className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-accent-orange"
      >
        <ChevronRight className="w-5 h-5" />
      </motion.button>
    </div>
  );
};
export default NavController;
