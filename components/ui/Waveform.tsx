'use client';

import React, { useEffect, useRef } from 'react';
import { useGestureStore } from '@/store/useGestureStore';

export const Waveform: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeGesture = useGestureStore((state) => state.activeGesture);
  const gestureEnabled = useGestureStore((state) => state.gestureEnabled);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const resize = () => {
      canvas.width = canvas.parentElement?.clientWidth || 200;
      canvas.height = 60;
    };
    
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 1.5;
      
      // Determine wave count and amplitude based on gesture state
      let waves = 3;
      let amplitude = 12;
      let frequency = 0.03;
      let speed = 0.08;

      if (gestureEnabled) {
        if (activeGesture !== 'none') {
          // Hyperactive wave when gesture is detected
          waves = 4;
          amplitude = 18;
          frequency = 0.05;
          speed = 0.15;
        } else {
          // Moderate wave when active but idle
          waves = 3;
          amplitude = 10;
          frequency = 0.035;
          speed = 0.09;
        }
      } else {
        // Slow sleepy wave when gesture is disabled
        waves = 2;
        amplitude = 6;
        frequency = 0.02;
        speed = 0.04;
      }

      phase += speed;

      for (let i = 0; i < waves; i++) {
        ctx.beginPath();
        const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
        
        // Colors mapping: main wave is orange accent, outer waves are faint gray/indigo
        if (i === 0) {
          grad.addColorStop(0, 'rgba(255, 100, 30, 0.05)');
          grad.addColorStop(0.5, 'rgba(255, 100, 30, 0.7)');
          grad.addColorStop(1, 'rgba(255, 100, 30, 0.05)');
        } else if (i === 1) {
          grad.addColorStop(0, 'rgba(79, 70, 229, 0.02)');
          grad.addColorStop(0.5, 'rgba(79, 70, 229, 0.3)');
          grad.addColorStop(1, 'rgba(79, 70, 229, 0.02)');
        } else {
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.01)');
          grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.15)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0.01)');
        }
        
        ctx.strokeStyle = grad;
        const waveOffset = i * (Math.PI / waves);

        for (let x = 0; x < canvas.width; x++) {
          const y =
            canvas.height / 2 +
            Math.sin(x * frequency + phase + waveOffset) *
              amplitude *
              Math.sin(x * (Math.PI / canvas.width)); // taper edges
          
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [gestureEnabled, activeGesture]);

  return <canvas ref={canvasRef} className="w-full h-12 opacity-80" />;
};
export default Waveform;
