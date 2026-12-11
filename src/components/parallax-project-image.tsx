"use client";

import React, { useEffect, useRef } from 'react';

interface ParallaxProjectImageProps {
  src: string;
  alt: string;
}

export function ParallaxProjectImage({ src, alt }: ParallaxProjectImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const container = containerRef.current;
      const img = imgRef.current;
      if (!container || !img) return;
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;

      // Normalized progress from -1 (below viewport) to +1 (above viewport)
      const centerProgress = ((vh / 2) - (rect.top + rect.height / 2)) / (vh / 2 + rect.height / 2);
      const shift = Math.max(-36, Math.min(36, centerProgress * 36));
      img.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(1.16)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-[360px] overflow-hidden rounded-xl bg-muted border border-border shadow-md relative"
    >
      <img
        ref={imgRef}
        className="w-full h-full object-cover will-change-transform"
        src={src}
        alt={alt}
        loading="lazy"
        width="1000"
        height="800"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.16)' }}
      />
    </div>
  );
}
