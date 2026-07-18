'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createOrbScene, type OrbSceneApi } from '@/lib/orbScene';
import { HandTracker, type TrackerStatus } from '@/lib/handTracker';
import { useGestureStore } from '@/store/useGestureStore';
import { useUiStore } from '@/store/useUiStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Hand, Camera, Cpu, Activity } from 'lucide-react';
import Button from '@/components/ui/Button';

const MODE_LABEL: Record<TrackerStatus['mode'], string> = {
  idle: 'STANDBY',
  spin: 'SPIN',
  zoom: 'ZOOM',
};

export const FuturisticBg: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  
  const sceneRef = useRef<OrbSceneApi | null>(null);
  const trackerRef = useRef<HandTracker | null>(null);

  const gestureEnabled = useGestureStore((state) => state.gestureEnabled);
  const setGestureEnabled = useGestureStore((state) => state.setGestureEnabled);
  const cameraStatus = useGestureStore((state) => state.cameraStatus);
  const setCameraStatus = useGestureStore((state) => state.setCameraStatus);
  const setWebcamPermission = useGestureStore((state) => state.setWebcamPermission);
  const setActiveGesture = useGestureStore((state) => state.setActiveGesture);

  const [status, setStatus] = useState<TrackerStatus>({ hands: 0, mode: 'idle' });
  const [liveFps, setLiveFps] = useState(60);
  const frameCountRef = useRef(0);
  const lastFpsTimeRef = useRef(performance.now());
  const lastSwipeTimeRef = useRef(0);

  // Initialize Three.js scene from ULTRON
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = createOrbScene(container);
    sceneRef.current = scene;

    return () => {
      if (trackerRef.current) {
        trackerRef.current.stop();
        trackerRef.current = null;
      }
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Sync webcam gesture tracker lifecycle based on Zustand status
  useEffect(() => {
    if (!gestureEnabled) {
      if (trackerRef.current) {
        trackerRef.current.stop();
        trackerRef.current = null;
      }
      setCameraStatus('disconnected');
      return;
    }

    const startTracking = async () => {
      const video = videoRef.current;
      const overlay = overlayRef.current;
      if (!video || !overlay || trackerRef.current) return;

      setCameraStatus('connecting');

      const tracker = new HandTracker(video, overlay, {
        onRotate: (dt, dp) => {
          if (window.location.pathname === '/learn') {
            const now = Date.now();
            if (now - lastSwipeTimeRef.current > 1200) {
              if (dt > 0.08) {
                window.dispatchEvent(new CustomEvent('xoraxi-swipe', { detail: 'prev' }));
                lastSwipeTimeRef.current = now;
              } else if (dt < -0.08) {
                window.dispatchEvent(new CustomEvent('xoraxi-swipe', { detail: 'next' }));
                lastSwipeTimeRef.current = now;
              }
            }
          } else {
            sceneRef.current?.rotateBy(dt, dp);
          }
          
          // Measure FPS (frame triggers)
          frameCountRef.current++;
          const now = performance.now();
          if (now - lastFpsTimeRef.current >= 1000) {
            setLiveFps(Math.min(60, Math.round((frameCountRef.current * 1000) / (now - lastFpsTimeRef.current))));
            frameCountRef.current = 0;
            lastFpsTimeRef.current = now;
          }
        },
        onZoom: (factor) => {
          sceneRef.current?.zoomBy(factor);
        },
        onStatus: (newStatus: TrackerStatus) => {
          setStatus(newStatus);
          // Map tracker mode to active gesture type
          if (newStatus.mode === 'spin') {
            setActiveGesture('pinch');
          } else if (newStatus.mode === 'zoom') {
            setActiveGesture('pinch');
          } else {
            setActiveGesture('none');
          }
        },
      });

      trackerRef.current = tracker;

      try {
        await tracker.start();
        setWebcamPermission('granted');
        setCameraStatus('active');
      } catch (err) {
        trackerRef.current = null;
        tracker.stop();
        setWebcamPermission('denied');
        setCameraStatus('error');
      }
    };

    startTracking();

    return () => {
      if (trackerRef.current) {
        trackerRef.current.stop();
        trackerRef.current = null;
      }
    };
  }, [gestureEnabled]);

  const cameraActive = cameraStatus === 'active';

  return (
    <>
      {/* Full-screen Three.js Canvas container (z-0) */}
      <div
        ref={containerRef}
        className="fixed inset-0 w-full h-full z-0 block bg-black"
        style={{ touchAction: 'none' }}
      />

      {/* Decorative background overlays (z-10) */}
      <div className="fixed inset-0 pointer-events-none z-10">
        <div className="overlay-vignette" />
        <div className="overlay-grain" />
        <div className="overlay-scanlines" />
        <div className="noise-overlay" />
      </div>

      {/* Combined Bottom-Right floating control stack (z-50) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4 max-w-[220px] w-full">
        {/* Mirror camera preview panel PIP overlay from ULTRON */}
        <AnimatePresence>
          {gestureEnabled && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="camera-panel overflow-hidden border border-accent-orange/40 shadow-lg flex flex-col justify-end w-full aspect-video"
            >
              {/* Camera feed element */}
              <video
                ref={videoRef}
                muted
                playsInline
                className={`camera-video transition-opacity duration-500 ${
                  cameraActive ? 'opacity-55' : 'opacity-0'
                }`}
              />
              
              {/* Overlay feedback line drawing canvas */}
              <canvas
                ref={overlayRef}
                width={208}
                height={156}
                className="camera-overlay"
              />

              {/* Status indicators */}
              <div className="camera-status">
                {!cameraActive
                  ? 'INITIALIZING...'
                  : status.hands > 0
                  ? `${status.hands} HAND${status.hands > 1 ? 'S' : ''} · ${MODE_LABEL[status.mode]}`
                  : 'SHOW HANDS'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Gesture Control Card */}
        <motion.div
          layout
          className="glass-panel w-full p-4 flex flex-col gap-3.5 border border-white/10 shadow-2xl relative"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hand className="w-4 h-4 text-accent-orange" />
              <div className="flex flex-col">
                <span className="text-[11px] font-bold tracking-wide text-white">Hand Gesture</span>
                <span className="text-[8px] font-mono text-text-secondary uppercase">Desktop Only</span>
              </div>
            </div>
            
            {/* Minimal visual active indicator */}
            {gestureEnabled && cameraActive && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
            )}
          </div>

          {/* If gestures enabled, display live telemetry cards */}
          <AnimatePresence>
            {gestureEnabled && cameraActive && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden flex flex-col gap-1.5 border-t border-white/5 pt-2 text-[9px] font-mono text-text-secondary"
              >
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    <Camera className="w-3 h-3 text-white/50" />
                    <span>Camera Status</span>
                  </span>
                  <span className="text-green-400 font-semibold uppercase">Connected</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    <Activity className="w-3 h-3 text-white/50" />
                    <span>Tracking Quality</span>
                  </span>
                  <span className="text-white font-semibold">
                    {status.hands > 0 ? 'Optimal' : 'Standby'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-white/50" />
                    <span>Processing FPS</span>
                  </span>
                  <span className="text-accent-orange font-bold">{liveFps} FPS</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toggle Action button */}
          <Button
            id="gesture-toggle"
            variant={gestureEnabled ? 'primary' : 'glass'}
            onClick={() => setGestureEnabled(!gestureEnabled)}
            className="w-full text-[10px] py-2 px-3 rounded-md"
          >
            {gestureEnabled ? '✓ Gesture Active' : 'Enable'}
          </Button>
        </motion.div>
      </div>
    </>
  );
};
export default FuturisticBg;
