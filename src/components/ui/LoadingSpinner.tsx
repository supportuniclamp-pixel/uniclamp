"use client";
import React from 'react';

export function PipeLoadingGraphic({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`pipe-loader-stage ${compact ? 'pipe-loader-compact' : ''}`} aria-hidden="true">
      <svg
        viewBox="0 0 260 150"
        className={compact ? 'w-44 h-26' : 'w-64 sm:w-72 h-auto'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="pipeSteel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d7e2dc" />
            <stop offset="35%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#8fa399" />
            <stop offset="100%" stopColor="#5c7267" />
          </linearGradient>
          <linearGradient id="strutMetal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6c8277" />
            <stop offset="50%" stopColor="#b8c9c0" />
            <stop offset="100%" stopColor="#6c8277" />
          </linearGradient>
          <linearGradient id="goldAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe082" />
            <stop offset="50%" stopColor="#f6c042" />
            <stop offset="100%" stopColor="#d99b1e" />
          </linearGradient>
        </defs>

        {/* Overhead slotted strut channel */}
        <g className="pipe-strut-drop">
          <rect x="30" y="14" width="200" height="10" rx="2" fill="url(#strutMetal)" />
          <rect x="44" y="17" width="14" height="4" rx="2" fill="#143e26" opacity="0.65" />
          <rect x="74" y="17" width="14" height="4" rx="2" fill="#143e26" opacity="0.65" />
          <rect x="104" y="17" width="14" height="4" rx="2" fill="#143e26" opacity="0.65" />
          <rect x="142" y="17" width="14" height="4" rx="2" fill="#143e26" opacity="0.65" />
          <rect x="172" y="17" width="14" height="4" rx="2" fill="#143e26" opacity="0.65" />
          <rect x="202" y="17" width="14" height="4" rx="2" fill="#143e26" opacity="0.65" />
          {/* Threaded hanger rod */}
          <rect x="128" y="24" width="4" height="28" fill="#9fb2a8" />
          <line x1="127" y1="30" x2="133" y2="30" stroke="#476053" strokeWidth="1.2" />
          <line x1="127" y1="35" x2="133" y2="35" stroke="#476053" strokeWidth="1.2" />
          <line x1="127" y1="40" x2="133" y2="40" stroke="#476053" strokeWidth="1.2" />
          <line x1="127" y1="45" x2="133" y2="45" stroke="#476053" strokeWidth="1.2" />
        </g>

        {/* Falling mini pipes stacking/dropping from top */}
        <g className="pipe-fall-1">
          <rect x="52" y="42" width="42" height="10" rx="5" fill="url(#pipeSteel)" stroke="#4c6457" strokeWidth="1" />
          <ellipse cx="52" cy="47" rx="3" ry="5" fill="#4c6457" />
        </g>
        <g className="pipe-fall-2">
          <rect x="166" y="42" width="42" height="10" rx="5" fill="url(#pipeSteel)" stroke="#4c6457" strokeWidth="1" />
          <ellipse cx="208" cy="47" rx="3" ry="5" fill="#4c6457" />
        </g>
        <g className="pipe-fall-3">
          <rect x="108" y="46" width="44" height="10" rx="5" fill="url(#pipeSteel)" stroke="#4c6457" strokeWidth="1" />
        </g>

        {/* Gathering left & right main pipes */}
        <g className="pipe-gather-left">
          <rect x="20" y="80" width="108" height="24" rx="3" fill="url(#pipeSteel)" stroke="#455c50" strokeWidth="1.2" />
          <ellipse cx="20" cy="92" rx="4" ry="12" fill="#2c4939" stroke="#8aa094" strokeWidth="1.2" />
          <rect x="122" y="78" width="8" height="28" rx="1.5" fill="url(#goldAccent)" opacity="0.9" />
        </g>

        <g className="pipe-gather-right">
          <rect x="132" y="80" width="108" height="24" rx="3" fill="url(#pipeSteel)" stroke="#455c50" strokeWidth="1.2" />
          <ellipse cx="240" cy="92" rx="4" ry="12" fill="#2c4939" stroke="#8aa094" strokeWidth="1.2" />
          <rect x="130" y="78" width="8" height="28" rx="1.5" fill="url(#goldAccent)" opacity="0.9" />
        </g>

        {/* Upper & Lower UNIclamp Two-Bolt Pipe Clamp closing on gathered pipes */}
        <g className="pipe-clamp-top">
          <path
            d="M104 91 C104 70, 156 70, 156 91 L168 91 L168 96 L150 96 C148 79, 112 79, 110 96 L92 96 L92 91 Z"
            fill="url(#goldAccent)"
            stroke="#113420"
            strokeWidth="1.4"
          />
          <rect x="124" y="54" width="12" height="14" rx="2" fill="#9fb2a8" stroke="#113420" strokeWidth="1.2" />
        </g>

        <g className="pipe-clamp-bottom">
          <path
            d="M104 93 C104 114, 156 114, 156 93 L168 93 L168 88 L150 88 C148 105, 112 105, 110 88 L92 88 L92 93 Z"
            fill="url(#goldAccent)"
            stroke="#113420"
            strokeWidth="1.4"
          />
          {/* Left & right clamp bolts */}
          <rect x="97" y="82" width="5" height="20" rx="1.5" fill="#e2ece6" stroke="#113420" strokeWidth="1" />
          <rect x="158" y="82" width="5" height="20" rx="1.5" fill="#e2ece6" stroke="#113420" strokeWidth="1" />
        </g>

        {/* Lock spark / pulse ring when pipes gather & clamp closes */}
        <circle cx="130" cy="92" r="24" stroke="#f6c042" strokeWidth="2" className="pipe-lock-pulse" />
        <circle cx="99.5" cy="92" r="5" fill="#f6c042" className="pipe-bolt-flash" />
        <circle cx="160.5" cy="92" r="5" fill="#f6c042" className="pipe-bolt-flash" />

        {/* Floor / shadow line */}
        <ellipse cx="130" cy="134" rx="84" ry="5" fill="#0b2316" opacity="0.25" className="pipe-shadow-pulse" />
      </svg>
    </div>
  );
}

export function LoadingSpinner({
  size = 'md',
  label = 'Loading...',
  fullScreen = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  fullScreen?: boolean;
}) {
  const isCompact = size === 'sm';

  const content = (
    <div className="flex flex-col items-center justify-center gap-3 text-center px-6">
      <PipeLoadingGraphic compact={isCompact} />
      {fullScreen && (
        <div className="space-y-1.5">
          <div className="font-heading text-lg font-extrabold tracking-widest text-white">
            UNI<span className="text-[#f6c042]">clamp</span>
          </div>
          <div className="w-48 h-1 rounded-full bg-white/15 overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-[#f6c042] via-[#fff2c2] to-[#f6c042] pipe-progress-bar" />
          </div>
        </div>
      )}
      {label && (
        <p
          className={`text-[11px] uppercase tracking-[0.18em] font-bold ${
            fullScreen ? 'text-white/80' : 'text-primary/80'
          }`}
        >
          {label}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gradient-to-br from-[#0c2718] via-[#143e26] to-[#0f301d] backdrop-blur-md">
        {content}
      </div>
    );
  }

  return <div className="py-10 flex justify-center items-center w-full">{content}</div>;
}

export function SkeletonCard() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-hidden shadow-sm animate-pulse">
      <div className="bg-gray-200 h-48 w-full" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-1/4" />
        <div className="h-6 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
      </div>
    </div>
  );
}
