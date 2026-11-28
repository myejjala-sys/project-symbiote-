"use client";

/**
 * AUDIO BARS — spectrum visualizer fed directly by the WebAudio
 * analyser (lib/symbiote/audio-engine). Canvas-based, one rAF loop,
 * flat-lines gracefully when the audio engine is off.
 */

import { useEffect, useRef } from "react";
import { symbioteAudio } from "@/lib/symbiote/audio-engine";

export default function AudioBars({ bins = 56 }: { bins?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const spectrum = symbioteAudio.getSpectrum(bins);
      const gap = 3;
      const bw = (w - gap * (bins - 1)) / bins;

      for (let i = 0; i < bins; i++) {
        const v = spectrum[i];
        const bh = Math.max(2, v * (h - 8));
        const x = i * (bw + gap);
        const y = h - bh;
        const grad = ctx.createLinearGradient(0, y, 0, h);
        grad.addColorStop(0, "#a78bfa");
        grad.addColorStop(0.55, "#8b5cf6");
        grad.addColorStop(1, "rgba(139, 92, 246, 0.08)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 2);
        ctx.fill();
        // faint cap
        ctx.fillStyle = "rgba(244, 244, 242, 0.85)";
        ctx.fillRect(x, y, bw, 1.5);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [bins]);

  return (
    <canvas
      ref={canvasRef}
      className="audio-bars"
      role="img"
      aria-label="Spectrum visualizer of the symbiote audio atmosphere"
    />
  );
}
