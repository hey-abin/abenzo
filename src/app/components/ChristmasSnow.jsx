'use client';

import { useEffect, useRef } from 'react';

// Snow shows only during December. It switches off by itself on 1 January,
// so no manual change is needed after 31 December.
export function isChristmasSeason(date = new Date()) {
  return date.getMonth() === 11; // 11 = December
}

export default function ChristmasSnow() {
  const canvasRef = useRef(null);
  const active = isChristmasSeason();

  useEffect(() => {
    if (!active) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas || reduce) return undefined;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let frame;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const count = Math.min(120, Math.floor(window.innerWidth / 14));
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.5 + 1,
      d: Math.random() * 0.6 + 0.3,
      drift: Math.random() * 0.8 - 0.4,
      phase: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const f of flakes) {
        f.phase += 0.01;
        f.y += f.d;
        f.x += Math.sin(f.phase) * 0.6 + f.drift * 0.3;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        if (f.x > w + 5) f.x = -5;
        if (f.x < -5) f.x = w + 5;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
