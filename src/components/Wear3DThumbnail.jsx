import React, { useMemo } from 'react';
import { render3DWearThumbnail } from '../utils/render3DWearThumbnail';

/**
 * Displays a crisp 3D-rendered studio snapshot of any wear (jersey, kit, singlet,
 * tracksuit, hoodie, shorts) generated via our shared Three.js offscreen renderer.
 */
export function Wear3DThumbnail({
  apparelType = 'Match Jersey',
  sleeveStyle = '',
  genderFit = 'Men',
  primaryColor = '#0F2942',
  accentColor = '#E11D48',
  textColor = 'auto',
  collarStyle = 'Crew Neck',
  pattern = 'V-Chevron',
  fontStyle = 'Varsity Block',
  textOutline = false,
  sleeveTrim = true,
  flagBadge = 'None',
  teamName = '',
  jerseyNumber = '',
  sponsorSubText = '',
  sportName = '',
  logoDataUrl = '',
  layout = null,
  className = 'w-28 h-28',
}) {
  const imageSrc = useMemo(
    () =>
      render3DWearThumbnail({
        apparelType,
        sleeveStyle,
        genderFit,
        primaryColor,
        accentColor,
        textColor,
        collarStyle,
        pattern,
        fontStyle,
        textOutline,
        sleeveTrim,
        flagBadge,
        teamName,
        jerseyNumber,
        sponsorSubText,
        sportName,
        logoDataUrl,
        layout,
      }),
    [
      apparelType,
      sleeveStyle,
      genderFit,
      primaryColor,
      accentColor,
      textColor,
      collarStyle,
      pattern,
      fontStyle,
      textOutline,
      sleeveTrim,
      flagBadge,
      teamName,
      jerseyNumber,
      sponsorSubText,
      sportName,
      logoDataUrl,
      layout,
    ]
  );

  if (!imageSrc) {
    return (
      <div
        className={`${className} flex items-center justify-center border border-[#E5E7EB] bg-[#F5F5F7] text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]`}
      >
        3D Wear
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={`3D ${sportName} ${apparelType}`}
      loading="lazy"
      decoding="async"
      className={`${className} object-contain select-none transition-transform duration-300 group-hover:scale-105`}
      draggable={false}
    />
  );
}
