import React from 'react';
import { Wear3DThumbnail } from './Wear3DThumbnail';

/**
 * Renders the clean 3D wear product image on each retail catalog card.
 */
export function SportEmblem({
  sportName = '',
  apparelType = 'Match Jersey',
  genderFit = 'Men',
  primaryColor = '#111111',
  accentColor = '#E5E7EB',
}) {
  return (
    <div className="relative w-full h-44 bg-[#F5F5F7] border-b border-[#E5E7EB] flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, #E5E7EB 1px, transparent 1px), linear-gradient(to bottom, #E5E7EB 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <Wear3DThumbnail
        sportName={sportName}
        apparelType={apparelType}
        genderFit={genderFit}
        primaryColor={primaryColor}
        accentColor={accentColor}
        pattern="V-Chevron"
        jerseyNumber="07"
        className="relative z-10 w-36 h-36"
      />

      <span className="absolute top-2.5 left-2.5 z-20 px-1.5 py-0.5 bg-white border border-[#E5E7EB] text-[10px] font-bold uppercase tracking-wider text-[#111111]">
        3D {apparelType === 'Sleeveless Singlet' ? 'Singlet' : apparelType === 'Full Jersey Kit' ? 'Full Kit' : apparelType}
      </span>

      <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 bg-white/95 border border-[#E5E7EB] px-1.5 py-0.5">
        <span
          className="w-2.5 h-2.5 border border-black/20"
          style={{ backgroundColor: primaryColor }}
        />
        <span
          className="w-2.5 h-2.5 border border-black/20"
          style={{ backgroundColor: accentColor }}
        />
      </div>
    </div>
  );
}
