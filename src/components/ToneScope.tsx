import React, { useEffect, useRef } from 'react';
import { guitarEngine } from '../lib/guitarAudioEngine';

interface ToneScopeProps {
  height?: number;
  className?: string;
}

/**
 * Lightweight 60fps oscilloscope reading guitarEngine's live AnalyserNode.
 * Renders a crisp hairline center line when idle and reacts organically to every note.
 */
export const ToneScope: React.FC<ToneScopeProps> = ({ height = 42, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const render = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = canvas.clientWidth || 240;
      const h = height;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, h);

      const accent =
        getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e04eb9';
      const isDark = document.documentElement.classList.contains('dark');
      const data = guitarEngine.getWaveformData();
      const midY = h / 2;

      // Subtle center guide adapted to light/dark Aurora surfaces
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(116,86,174,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();

      if (!data || data.length === 0) {
        ctx.moveTo(0, midY);
        ctx.lineTo(width, midY);
      } else {
        let energy = 0;
        for (let i = 0; i < data.length; i++) {
          energy += Math.abs(data[i] - 128);
        }
        const avg = energy / data.length;
        const step = width / (data.length - 1);

        if (avg < 0.25) {
          ctx.globalAlpha = 0.45;
          ctx.moveTo(0, midY);
          ctx.lineTo(width, midY);
        } else {
          ctx.globalAlpha = 0.95;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            const y = midY + v * (h * 0.44);
            const x = i * step;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        }
      }
      ctx.stroke();
      ctx.restore();

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height }}
      className={`block w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`}
      aria-label="Osciloscópio do timbre em tempo real"
    />
  );
};
