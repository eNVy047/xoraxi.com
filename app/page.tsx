'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TitleSection from '@/components/hero/TitleSection';
import InfoPanel from '@/components/hero/InfoPanel';
import FuturisticBg from '@/components/background/FuturisticBg';
import { useUiStore } from '@/store/useUiStore';
import { Cpu, AlertCircle } from 'lucide-react';

export default function Home() {
  const { loadingState, setLoadingState } = useUiStore();
  const [loadPercent, setLoadPercent] = useState(0);
  const [isContactHovered, setIsContactHovered] = useState(false);

  // Cinematic preloader simulation
  useEffect(() => {
    setLoadingState('preloading');
    const interval = setInterval(() => {
      setLoadPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setLoadingState('ready'), 600);
          return 100;
        }
        return prev + Math.floor(Math.random() * 8) + 4;
      });
    }, 80);

    return () => clearInterval(interval);
  }, [setLoadingState]);

  return (
    <main className="relative min-h-screen text-white overflow-hidden flex flex-col font-sans">
      {/* Background with Three.js Orb canvas and overlay filters (z-0, z-10) */}
      <FuturisticBg />

      {/* Thin futuristic alignment grid lines (from design layout reference) */}
      <div className="grid-lines">
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
      </div>
      <div className="grid-line-horizontal top-[15%]" />
      <div className="grid-line-horizontal bottom-[15%]" />

      {/* Cinematic Loader Screen */}
      <AnimatePresence>
        {loadingState !== 'ready' && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(20px)' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[9999] bg-[#030303] flex flex-col items-center justify-center"
          >
            <div className="flex flex-col items-center gap-6 max-w-xs w-full px-6">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs font-mono tracking-[0.3em] text-accent-orange uppercase font-semibold"
              >
                SYSTEM ONLINE
              </motion.span>

              <motion.h2
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-3xl font-serif tracking-widest text-white uppercase font-light"
              >
                XORAXI
              </motion.h2>

              {/* Progress counter */}
              <div className="w-full bg-white/5 h-[1px] relative rounded-full mt-4">
                <motion.div
                  className="bg-accent-orange h-full absolute left-0 top-0"
                  style={{ width: `${Math.min(loadPercent, 100)}%` }}
                />
              </div>

              <div className="flex justify-between w-full text-[10px] font-mono text-text-secondary mt-1">
                <span>PRELOADING COMPILING</span>
                <span>{Math.min(loadPercent, 100)}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Layout (z-20/z-30) */}
      {loadingState === 'ready' && (
        <div className="relative z-20 flex flex-col min-h-screen justify-between p-6 md:p-12">

          {/* Header */}
          <header className="flex items-center justify-between w-full relative z-30">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-accent-orange" />
              <span className="font-serif text-lg tracking-widest uppercase font-light">
                XORAXI
              </span>
            </div>

            {/* Top Right Contact Button */}
            <div className="relative">
              <motion.button
                id="contact-button"
                onClick={() => window.open('https://narayan.xoraxi.com', '_blank')}
                onPointerEnter={() => setIsContactHovered(true)}
                onPointerLeave={() => setIsContactHovered(false)}
                aria-label="Contact Narayan"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative inline-flex items-center justify-center px-6 py-2.5 bg-white/5 backdrop-blur-md text-white border border-white/10 hover:border-accent-orange/80 hover:shadow-[0_0_20px_rgba(255,100,30,0.25)] transition-all duration-300 font-mono text-[9px] uppercase tracking-widest outline-none cursor-pointer"
                style={{
                  clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)',
                }}
              >
                Contact
              </motion.button>

              {/* Glassmorphic hover popup info box */}
              <AnimatePresence>
                {isContactHovered && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, x: -20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-1/2 -translate-y-1/2 right-[calc(100%+16px)] w-64 glass-panel p-4 border border-white/15 shadow-2xl text-[10px] font-mono text-text-secondary leading-relaxed z-[100] text-left"
                  >
                    <span className="text-white block font-bold mb-1 uppercase text-[8px] tracking-widest text-accent-orange">
                      System Notice
                    </span>
                    narayan&apos;s playground is{' '}
                    <a href="https://xoraxi.com" target="_blank" rel="noopener noreferrer" className="text-white hover:text-accent-orange underline">
                      xoraxi.com
                    </a>
                    . here, in this website, all the builds of narayan will be here.{' '}
                    <a href="https://narayan.xoraxi.com/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-accent-orange underline">
                      https://narayan.xoraxi.com/
                    </a>{' '}
                    is here.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </header>

          {/* Three-column content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-auto w-full items-center">

            {/* Left side panel (Col 1-4) */}
            <section className="lg:col-span-4 flex flex-col justify-center order-2 lg:order-1 relative z-30">
              <TitleSection />
            </section>

            {/* Center column - kept transparent to show 3D Orb in background */}
            <section className="lg:col-span-5 h-[350px] md:h-[450px] lg:h-[500px] w-full flex items-center justify-center order-1 lg:order-2 pointer-events-none" />

            {/* Right side info panel (Col 9-12) */}
            <section className="lg:col-span-3 flex flex-col justify-center order-3 relative z-30">
              <InfoPanel />
            </section>
          </div>

          {/* Footer info message */}
          <footer className="grid grid-cols-1 md:grid-cols-3 w-full text-[10px] font-mono text-text-secondary mt-8 pt-4 border-t border-white/5 relative z-30 items-center">
            <div className="flex items-center gap-2 justify-start mb-2 md:mb-0">
              <AlertCircle className="w-3.5 h-3.5 text-accent-orange" />
              <span>DESKTOP OPTIMIZED • WEBCAM GESTURE CAPABLE</span>
            </div>
            <div className="text-center mb-2 md:mb-0">
              © 2026 XORAXI SYSTEMS CORPORATION. ALL RIGHTS RESERVED.
            </div>
            <div className="hidden md:block" /> {/* Balance column */}
          </footer>
        </div>
      )}
    </main>
  );
}
