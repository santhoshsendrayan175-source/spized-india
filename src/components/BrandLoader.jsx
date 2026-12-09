import React from 'react';
import { SpizedLogoMark } from './IndianFlagIcon';

/**
 * Minimal emblem-only loader featuring the spized SVG crest (no text).
 */
export function BrandLoader({
  label = 'Loading...',
  variant = 'page',
}) {
  const isOverlay = variant === 'overlay';
  const isCard = variant === 'card';

  const content = (
    <div className="flex items-center justify-center">
      <div className="animate-spized-emblem">
        <SpizedLogoMark className="w-12 h-10 sm:w-14 sm:h-11" />
      </div>
    </div>
  );

  if (isOverlay) {
    return (
      <div
        className="fixed inset-0 z-50 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center transition-opacity duration-200"
        role="status"
        aria-live="polite"
        aria-label={label}
      >
        <div className="fixed top-0 left-0 right-0 h-[4px] flex">
          <div className="flex-1 bg-[#FF9933]" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-[#138808]" />
        </div>
        {content}
      </div>
    );
  }

  if (isCard) {
    return (
      <div
        className="absolute inset-0 z-20 bg-[#F8FAFC]/90 backdrop-blur-[2px] flex items-center justify-center"
        role="status"
        aria-live="polite"
        aria-label={label}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      className="min-h-[60vh] flex items-center justify-center bg-[#F8FAFC]"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      {content}
    </div>
  );
}
