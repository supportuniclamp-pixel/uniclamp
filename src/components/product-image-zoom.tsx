"use client";

import React, { useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface ProductImageZoomProps {
  images: string[];
  alt: string;
  frameClassName?: string;
}

export function ProductImageZoom({
  images,
  alt,
  frameClassName = 'h-[340px] sm:h-[420px]',
}: ProductImageZoomProps) {
  const validImages = images.filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [modalOpen, setModalOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  const activeSrc = validImages[activeIndex] || validImages[0] || '';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  const openLightbox = () => {
    setZoomScale(1);
    setModalOpen(true);
  };

  const zoomIn = () => setZoomScale((z) => Math.min(3, Number((z + 0.5).toFixed(1))));
  const zoomOut = () => setZoomScale((z) => Math.max(1, Number((z - 0.5).toFixed(1))));

  return (
    <>
      <div className="space-y-3">
        <div
          onMouseEnter={() => {
            if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
              setIsHovering(true);
            }
          }}
          onMouseLeave={() => setIsHovering(false)}
          onMouseMove={handleMouseMove}
          onClick={openLightbox}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openLightbox();
            }
          }}
          aria-label={`Zoom ${alt} image`}
          className={`relative w-full ${frameClassName} rounded-xl border border-gray-200 bg-[#f8faf9] shadow-sm overflow-hidden flex items-center justify-center p-4 sm:p-6 cursor-zoom-in group select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
        >
          <img
            src={activeSrc}
            alt={alt}
            className="max-w-full max-h-full w-auto h-auto object-contain mix-blend-multiply transition-transform duration-150 ease-out"
            style={{
              transform: isHovering ? 'scale(2)' : 'scale(1)',
              transformOrigin: `${origin.x}% ${origin.y}%`,
            }}
          />

          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#143e26]/85 text-white text-[11px] font-semibold tracking-wide backdrop-blur-sm shadow-md pointer-events-none transition-opacity duration-200">
            <ZoomIn size={13} className="text-[#f6c042]" />
            <span className="hidden sm:inline">Hover to zoom • Click to expand</span>
            <span className="sm:hidden">Tap to zoom</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openLightbox();
            }}
            aria-label="Open fullscreen image preview"
            className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/90 hover:bg-[#143e26] text-[#143e26] hover:text-white border border-gray-200 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
          >
            <Maximize2 size={15} />
          </button>
        </div>

        {validImages.length > 1 && (
          <div className="flex flex-wrap gap-2.5">
            {validImages.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`w-16 h-16 rounded-lg border p-1.5 bg-[#f8faf9] overflow-hidden cursor-pointer transition-all ${
                  activeIndex === idx
                    ? 'border-primary ring-2 ring-primary/25'
                    : 'border-gray-200 hover:border-primary/50'
                }`}
              >
                <img
                  src={src}
                  alt={`${alt} view ${idx + 1}`}
                  className="w-full h-full object-contain"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl w-[95vw] p-0 overflow-hidden border-border bg-white shadow-2xl">
          <DialogHeader className="px-4 sm:px-5 py-3.5 pr-12 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <DialogTitle className="text-sm sm:text-base font-bold text-primary truncate">
                {alt}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Use zoom controls or click the image to inspect details.
              </DialogDescription>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={zoomOut}
                disabled={zoomScale <= 1}
                aria-label="Zoom out"
              >
                <ZoomOut size={15} />
              </Button>
              <span className="text-xs font-bold text-primary w-11 text-center">
                {Math.round(zoomScale * 100)}%
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={zoomIn}
                disabled={zoomScale >= 3}
                aria-label="Zoom in"
              >
                <ZoomIn size={15} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setZoomScale(1)}
                disabled={zoomScale === 1}
                aria-label="Reset zoom"
              >
                <RotateCcw size={14} />
              </Button>
            </div>
          </DialogHeader>

          <div
            onClick={() => setZoomScale((z) => (z > 1 ? 1 : 2))}
            className={`w-full h-[65vh] sm:h-[72vh] bg-[#f8faf9] overflow-auto flex items-center justify-center p-6 ${
              zoomScale > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          >
            <img
              src={activeSrc}
              alt={alt}
              className="max-w-full max-h-full w-auto h-auto object-contain mix-blend-multiply transition-transform duration-200 ease-out"
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: 'center center',
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
