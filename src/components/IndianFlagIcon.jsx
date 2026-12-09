import React from 'react';

export function IndianFlagIcon({ className = 'w-4 h-3' }) {
  return (
    <svg
      viewBox="0 0 24 16"
      className={`${className} shrink-0 border border-black/15`}
      aria-label="India"
      role="img"
    >
      <rect width="24" height="5.33" y="0" fill="#FF9933" />
      <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
      <rect width="24" height="5.33" y="10.67" fill="#138808" />
      <circle cx="12" cy="8" r="1.75" fill="none" stroke="#000080" strokeWidth="0.6" />
      <circle cx="12" cy="8" r="0.45" fill="#000080" />
    </svg>
  );
}

export function SpizedLogoMark({ className = 'w-8 h-7', inverted = false }) {
  const shieldFill = inverted ? '#FFFFFF' : '#0F2942';
  const cutFill = inverted ? '#0F2942' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 36 30"
      className={`${className} shrink-0 transition-transform duration-200 group-hover:scale-105`}
      aria-hidden="true"
    >
      {/* Tilted Athletic Base Crest */}
      <polygon points="6,2 34,2 28,28 0,28" fill={shieldFill} />
      {/* Dynamic Saffron Forward Speed Blade */}
      <polygon points="15,2 23,2 14,17 21,17 12,28 5,28 13,16 7,16" fill="#EA580C" />
      {/* Precision Inner Highlight Cut */}
      <polygon points="24,6 28,6 23,24 19,24" fill={cutFill} opacity="0.9" />
    </svg>
  );
}

export function SpizedWordmark({ className = '', inverted = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
      <SpizedLogoMark inverted={inverted} />

      {/* Athletic Wordmark + India Tag */}
      <span className="inline-flex flex-col leading-none">
        <span className="inline-flex items-baseline gap-1.5">
          <span
            className={`font-display italic text-[26px] sm:text-[30px] font-extrabold tracking-tight lowercase leading-none ${
              inverted ? 'text-white' : 'text-[#0F2942]'
            }`}
          >
            spized
          </span>
          <span className="px-1.5 py-0.5 bg-[#EA580C] text-white text-[9px] font-bold uppercase tracking-[0.18em] leading-none">
            IND
          </span>
        </span>
        <span
          className={`h-[2px] w-full mt-0.5 ${
            inverted ? 'bg-white/25' : 'bg-[#0F2942]/15'
          }`}
        >
          <span className="block h-full w-1/2 bg-[#EA580C]" />
        </span>
      </span>
    </span>
  );
}
