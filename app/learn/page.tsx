'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Hand, ExternalLink, X } from 'lucide-react';
import projectsData from '@/data/projects.json';
import Button from '@/components/ui/Button';
import { LearnGestureController } from '@/gesture/learnGestureController';
import { type LearnTelemetry } from '@/gesture/learnGestureState';

export default function LearnPage() {
  const [activeProject, setActiveProject] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [gestureActive, setGestureActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);

  // Expanded Image Focus state
  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Five-finger website trigger overlay state
  const [openingWebsiteUrl, setOpeningWebsiteUrl] = useState<string | null>(null);

  // Telemetry feedback
  const [telemetry, setTelemetry] = useState<LearnTelemetry>({
    handsDetected: 0,
    activeState: 'idle',
    detectedGesture: 'none',
    confidence: 0,
    cursorX: 0.5,
    cursorY: 0.5,
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<LearnGestureController | null>(null);
  const touchStartX = useRef<number | null>(null);

  const projects = projectsData;
  const project = projects[activeProject];

  // Load project index from session storage
  useEffect(() => {
    const saved = sessionStorage.getItem('xoraxi_learn_project');
    if (saved) {
      const idx = parseInt(saved, 10);
      if (idx >= 0 && idx < projects.length) {
        setActiveProject(idx);
      }
    }
  }, [projects.length]);

  const handleProjectChange = (index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    const newIdx = (index + projects.length) % projects.length;
    setActiveProject(newIdx);
    sessionStorage.setItem('xoraxi_learn_project', newIdx.toString());
    setTimeout(() => setIsTransitioning(false), 550);
  };

  // Keyboard navigation shortcuts (Left, Right, ESC)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleProjectChange(activeProject + 1);
      } else if (e.key === 'ArrowLeft') {
        handleProjectChange(activeProject - 1);
      } else if (e.key === 'Escape') {
        setIsImageExpanded(false);
        setOpeningWebsiteUrl(null);
        setIsTutorialOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, isImageExpanded]);

  // Touch Swipe for mobile viewports
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    
    if (deltaX > 50) {
      handleProjectChange(activeProject - 1);
    } else if (deltaX < -50) {
      handleProjectChange(activeProject + 1);
    }
    touchStartX.current = null;
  };

  // Start gesture controller engine
  const handleGestureToggle = async () => {
    if (gestureActive) {
      controllerRef.current?.stop();
      controllerRef.current = null;
      setGestureActive(false);
      setTelemetry({
        handsDetected: 0,
        activeState: 'idle',
        detectedGesture: 'none',
        confidence: 0,
        cursorX: 0.5,
        cursorY: 0.5,
      });
      return;
    }

    setCameraLoading(true);
    const video = videoRef.current;
    const overlay = overlayRef.current;
    if (!video || !overlay) return;

    const controller = new LearnGestureController(video, overlay, {
      onSwipeLeft: () => {
        handleProjectChange(activeProject + 1);
      },
      onSwipeRight: () => {
        handleProjectChange(activeProject - 1);
      },
      onImageFocusToggle: (expand) => {
        setIsImageExpanded(expand);
      },
      onOpenWebsite: () => {
        const url = projects[activeProject].website;
        if (url) {
          setOpeningWebsiteUrl(url);
          setTimeout(() => {
            window.open(url, '_blank');
            setOpeningWebsiteUrl(null);
          }, 2000);
        }
      },
      onTelemetry: (t) => {
        setTelemetry(t);
      },
    });

    controllerRef.current = controller;

    try {
      await controller.start();
      setGestureActive(true);
    } catch (err) {
      console.warn("Gesture initialization failed:", err);
      controllerRef.current?.stop();
      controllerRef.current = null;
    } finally {
      setCameraLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      controllerRef.current?.stop();
    };
  }, []);

  // Preload adjacent images
  const nextIndex = (activeProject + 1) % projects.length;
  const prevIndex = (activeProject - 1 + projects.length) % projects.length;

  return (
    <main
      className="relative min-h-screen text-white bg-[#050505] overflow-hidden flex flex-col justify-between p-6 md:p-12 font-sans select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >


      {/* Subtle background ambient glows and grid lines */}
      <div className="absolute inset-0 bg-radial-gradient from-accent-orange/5 via-transparent to-transparent pointer-events-none z-0" />
      <div className="absolute inset-0 noise-overlay opacity-[0.03] z-0" />
      <div className="grid-lines opacity-[0.4]">
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
        <div className="grid-line" />
      </div>

      {/* Invisible link preloaders for adjacent assets */}
      <div className="hidden">
        <Image src={projects[nextIndex].image} width={10} height={10} alt="" priority />
        <Image src={projects[prevIndex].image} width={10} height={10} alt="" priority />
      </div>

      {/* Top Glass Navigation */}
      <header className="relative z-30 flex items-center justify-between w-full">
        {/* Back Link */}
        <Link href="/" className="flex items-center gap-2 cursor-pointer group">
          <ArrowLeft className="w-4 h-4 text-text-secondary group-hover:text-accent-orange transition-colors" />
          <span className="text-[10px] font-mono tracking-widest text-text-secondary group-hover:text-white transition-colors uppercase">
            Home
          </span>
        </Link>

        {/* Minimal Glass Menu */}
        <nav className="glass-panel py-2 px-6 rounded-full border border-white/5 bg-white/5 flex items-center gap-6 text-[10px] font-mono tracking-widest uppercase">
          <Link href="/" className="text-text-secondary hover:text-white transition-colors">Workspace</Link>
          <span className="text-accent-orange font-semibold">Projects</span>
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="text-text-secondary hover:text-white transition-colors cursor-pointer uppercase outline-none"
          >
            Learn
          </button>
          <span className="text-white/20">|</span>
          <span className="text-text-secondary">v1.2.0</span>
        </nav>

        {/* Brand logo */}
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4 text-accent-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <rect x={4} y={4} width={16} height={16} rx={2} />
            <path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
          </svg>
          <span className="font-serif text-sm tracking-widest uppercase font-light">
            XORAXI
          </span>
        </div>
      </header>

      {/* Main Two-Column Slide presentation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 my-auto items-center relative z-20 w-full max-w-7xl mx-auto min-h-[60vh] lg:min-h-[50vh]">
        
        {/* LEFT: Project info parameters (Col 1-5) */}
        <div className="lg:col-span-5 flex flex-col items-start justify-center h-full min-h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject}
              initial={{ opacity: 0, x: -30, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 30, filter: 'blur(8px)' }}
              transition={{ type: 'spring', stiffness: 100, damping: 18 }}
              className="flex flex-col items-start w-full"
            >
              {/* Category chip */}
              <span className="text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded bg-white/5 border border-white/15 text-text-secondary mb-4">
                {project.category} · {project.year}
              </span>

              {/* Title & subtitle */}
              <h1 className="hero-title text-4xl md:text-5xl lg:text-6xl text-white font-serif mb-2 leading-none">
                {project.title}
              </h1>
              <h2 className="text-xs font-mono tracking-wider text-accent-orange uppercase mb-6 font-semibold">
                {project.subtitle}
              </h2>

              {/* Description */}
              <p className="text-text-secondary text-sm leading-relaxed mb-8 max-w-md">
                {project.description}
              </p>

              {/* Technologies */}
              <div className="flex flex-wrap gap-2 mb-8">
                {project.technologies.map((tech, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] font-mono bg-white/5 border border-white/5 px-2.5 py-1 rounded-full text-white/80"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4">
                <Button
                  id={`visit-${project.title.toLowerCase()}`}
                  variant="primary"
                  onClick={() => project.website && window.open(project.website, '_blank')}
                  className="text-xs px-6 py-3 cursor-pointer"
                  ariaLabel={`Visit website for ${project.title}`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>Visit Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </Button>

                <Button
                  id={`github-${project.title.toLowerCase()}`}
                  variant="glass"
                  onClick={() => project.github && window.open(project.github, '_blank')}
                  className="text-xs px-6 py-3 cursor-pointer border border-white/10 hover:border-accent-orange/80 hover:text-accent-orange transition-all duration-300"
                  ariaLabel={`View GitHub for ${project.title}`}
                >
                  <span className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                    <span>GitHub</span>
                  </span>
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* RIGHT: Large hero image (Col 6-12) */}
        <div className="lg:col-span-7 flex items-center justify-center h-full w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject}
              onClick={() => setIsImageExpanded(true)}
              initial={{ opacity: 0, scale: 0.95, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.95, filter: 'blur(8px)' }}
              transition={{ type: 'spring', stiffness: 100, damping: 18 }}
              className="relative w-full aspect-video glass-panel overflow-hidden border border-white/10 rounded-2xl shadow-2xl group cursor-pointer"
            >
              {/* Image */}
              <Image
                src={project.image}
                fill
                alt={`${project.title} screenshot`}
                sizes="(max-width: 768px) 100vw, 800px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                priority
              />

              {/* Ambient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Navigation */}
      <footer className="relative z-30 flex flex-col sm:flex-row items-center justify-between w-full pt-4 border-t border-white/5">
        <div className="text-[10px] font-mono text-text-secondary mb-2 sm:mb-0 uppercase">
          {gestureActive && telemetry.handsDetected > 0 ? `STATE: ${telemetry.activeState}` : 'SELECTIVE SHOWCASE'}
        </div>

        {/* Counter & Arrow Nav Controls */}
        <div className="flex items-center gap-6 justify-center">
          <button
            onClick={() => handleProjectChange(activeProject - 1)}
            disabled={isTransitioning}
            aria-label="Previous project"
            className="w-10 h-10 rounded-full border border-white/10 hover:border-accent-orange/40 hover:bg-white/5 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer outline-none disabled:opacity-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 text-sm font-mono tracking-widest">
            <span className="text-white font-bold text-base">
              {String(activeProject + 1).padStart(2, '0')}
            </span>
            <span className="text-white/20">/</span>
            <span className="text-text-secondary">
              {String(projects.length).padStart(2, '0')}
            </span>
          </div>

          <button
            onClick={() => handleProjectChange(activeProject + 1)}
            disabled={isTransitioning}
            aria-label="Next project"
            className="w-10 h-10 rounded-full border border-white/10 hover:border-accent-orange/40 hover:bg-white/5 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer outline-none disabled:opacity-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Alignment padding on right */}
        <div className="w-24 hidden sm:block" />
      </footer>

      {/* Two-finger Expanded fullscreen Image Focus Gallery viewer */}
      <AnimatePresence>
        {isImageExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] bg-black/85 backdrop-blur-md flex items-center justify-center p-6 md:p-12"
            onClick={() => setIsImageExpanded(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="relative max-w-5xl w-full aspect-video rounded-2xl overflow-hidden border border-white/15 shadow-2xl glass-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={project.image}
                fill
                alt={`${project.title} screenshot`}
                sizes="(max-width: 1200px) 100vw, 1200px"
                className="object-contain bg-black/40"
              />
              
              <button
                onClick={() => setIsImageExpanded(false)}
                className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-black/50 border border-white/10 hover:border-accent-orange/40 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Five-finger Open Website Confirmation Screen overlay */}
      <AnimatePresence>
        {openingWebsiteUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[600] bg-black/90 backdrop-blur-lg flex flex-col items-center justify-center gap-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-panel p-8 md:p-12 text-center max-w-sm w-full flex flex-col items-center gap-4"
            >
              <span className="text-xs font-mono tracking-widest text-accent-orange uppercase font-bold animate-pulse">
                REDIRECT TRIGGERED
              </span>
              <h2 className="text-xl font-serif text-white font-light">
                Opening Website...
              </h2>
              <p className="text-text-secondary text-xs leading-relaxed max-w-xs font-mono">
                {openingWebsiteUrl}
              </p>
              <div className="w-12 h-1 bg-accent-orange rounded animate-ping mt-4" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hand Gesture Control Tutorial Modal */}
      <AnimatePresence>
        {isTutorialOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[700] bg-black/90 backdrop-blur-md flex items-center justify-center p-6"
            onClick={() => setIsTutorialOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="relative max-w-md w-full glass-panel p-8 border border-white/15 shadow-2xl flex flex-col gap-6 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center gap-2">
                <Hand className="w-10 h-10 text-accent-orange animate-pulse" />
                <span className="text-[10px] font-mono tracking-widest text-accent-orange uppercase font-bold">
                  Workspace Telemetry
                </span>
                <h2 className="text-2xl font-serif text-white font-light tracking-wide">
                  Gesture Controls
                </h2>
              </div>

              <div className="flex flex-col gap-4 text-left font-mono text-xs text-text-secondary border-t border-b border-white/5 py-4 my-2">
                <div className="flex items-start gap-3">
                  <span className="text-white font-bold min-w-[20px]">1.</span>
                  <div>
                    <span className="text-white font-semibold block mb-0.5">ONE FINGER (INDEX OUT)</span>
                    <span>Point index finger to navigate slide deck and advance to the next project.</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-white font-bold min-w-[20px]">2.</span>
                  <div>
                    <span className="text-white font-semibold block mb-0.5">TWO FINGERS (INDEX+MIDDLE)</span>
                    <span>Hold two fingers up to toggle the premium fullscreen image focus gallery.</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-white font-bold min-w-[20px]">3.</span>
                  <div>
                    <span className="text-white font-semibold block mb-0.5">FIVE FINGERS (OPEN PALM)</span>
                    <span>Open palm (all fingers extended) to confirm and open current project's site.</span>
                  </div>
                </div>
              </div>

              <Button
                id="close-tutorial"
                variant="primary"
                onClick={() => setIsTutorialOpen(false)}
                className="w-full py-2.5 text-xs"
              >
                Start Exploring
              </Button>

              <button
                onClick={() => setIsTutorialOpen(false)}
                className="absolute top-4 right-4 z-50 w-8 h-8 rounded-full bg-black/50 border border-white/10 hover:border-accent-orange/40 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Right Consolidated Gesture Control Panel */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 max-w-[200px] w-full">
        {/* Picture-in-Picture camera preview overlay */}
        <div className={`camera-panel overflow-hidden border border-accent-orange/40 shadow-lg flex flex-col justify-end w-full aspect-video transition-all duration-300 ${
          gestureActive ? 'opacity-100 scale-100 translate-y-0 h-auto' : 'opacity-0 scale-95 translate-y-4 pointer-events-none h-0 border-transparent'
        }`}>
          <video
            ref={videoRef}
            muted
            playsInline
            className="camera-video opacity-55"
          />
          <canvas
            ref={overlayRef}
            width={200}
            height={150}
            className="camera-overlay absolute inset-0 w-full h-full pointer-events-none z-10"
          />
          <div className="camera-status flex flex-col gap-1 text-[8px] font-mono p-2 bg-black/75">
            <div className="flex justify-between">
              <span>DETECTED:</span>
              <span className="text-accent-orange font-bold uppercase">{telemetry.detectedGesture}</span>
            </div>
            <div className="flex justify-between">
              <span>CONFIDENCE:</span>
              <span>{(telemetry.confidence * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>

        {/* Small Minimal Controller status card */}
        <div className="glass-panel w-full p-4 flex flex-col gap-3 border border-white/15 shadow-2xl">
          <div className="flex items-center gap-2">
            <Hand className="w-4 h-4 text-accent-orange" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold tracking-wide text-white">Navigation Gesture</span>
              <span className="text-[8px] font-mono text-text-secondary uppercase">Swipe to Slide</span>
            </div>
          </div>

          {/* Action button */}
          <Button
            id="learn-gesture-toggle"
            variant={gestureActive ? 'primary' : 'glass'}
            onClick={handleGestureToggle}
            disabled={cameraLoading}
            className="w-full text-[9px] py-1.5 px-3 rounded-md uppercase tracking-wider"
          >
            {cameraLoading ? 'LOADING...' : gestureActive ? 'Active' : 'Enable'}
          </Button>
        </div>
      </div>
    </main>
  );
}
