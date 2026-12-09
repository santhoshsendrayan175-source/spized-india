import React, { useId } from 'react';

function getLuminance(hex) {
  const clean = (hex || '#111111').replace('#', '');
  if (clean.length !== 6) return 0.2;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getReadableTextColor(bgHex, preferredAccent) {
  const bgLum = getLuminance(bgHex);
  const accLum = getLuminance(preferredAccent);
  if (Math.abs(bgLum - accLum) > 0.35) {
    return preferredAccent;
  }
  return bgLum > 0.55 ? '#111111' : '#FFFFFF';
}

function getStrokeTone(bgHex) {
  return getLuminance(bgHex) > 0.7 ? 'rgba(17,17,17,0.22)' : 'rgba(255,255,255,0.22)';
}

export function JerseyPreviewSvg({
  apparelType = 'Match Jersey',
  primaryColor = '#0F2942',
  accentColor = '#E11D48',
  collarStyle = 'Crew Neck',
  pattern = 'Solid Pro',
  teamName = 'TEAM INDIA',
  playerName = 'PLAYER',
  jerseyNumber = '07',
  logoDataUrl = '',
  logoPlacement = 'Left Chest',
  view = 'front',
  sportName = 'Cricket',
  compact = false,
}) {
  const uid = useId().replace(/:/g, '');
  const bodyClipId = `body-clip-${uid}`;
  const shortsClipId = `shorts-clip-${uid}`;

  const textFill = getReadableTextColor(primaryColor, accentColor);
  const seamStroke = getStrokeTone(primaryColor);
  const outlineStroke = '#111111';

  const isSinglet = apparelType === 'Sleeveless Singlet';
  const isHoodie = apparelType === 'Training Hoodie';
  const isTracksuit = apparelType === 'Tracksuit';
  const isShortsOnly = apparelType === 'Match Shorts';
  const isFullKit = apparelType === 'Full Jersey Kit';

  const topBodyPath = isSinglet
    ? 'M118 44 L144 40 Q180 78 216 40 L242 44 L244 108 Q228 134 236 168 L236 292 L124 292 L124 168 Q132 134 116 108 Z'
    : isHoodie
    ? 'M110 56 L142 36 Q180 48 218 36 L250 56 L312 128 L286 154 L244 116 L244 292 L116 292 L116 116 L74 154 L48 128 Z'
    : 'M110 54 L142 40 Q180 62 218 40 L250 54 L310 112 L280 148 L244 122 L244 292 L116 292 L116 122 L80 148 L50 112 Z';

  const renderPatterns = () => {
    if (pattern === 'Vertical Stripes') {
      return (
        <g clipPath={`url(#${bodyClipId})`} opacity="0.92">
          <rect x="132" y="30" width="12" height="270" fill={accentColor} />
          <rect x="158" y="30" width="12" height="270" fill={accentColor} />
          <rect x="190" y="30" width="12" height="270" fill={accentColor} />
          <rect x="216" y="30" width="12" height="270" fill={accentColor} />
        </g>
      );
    }
    if (pattern === 'V-Chevron') {
      return (
        <g clipPath={`url(#${bodyClipId})`}>
          <path d="M112 114 L180 156 L248 114 L248 136 L180 178 L112 136 Z" fill={accentColor} />
          <path d="M112 146 L180 188 L248 146 L248 156 L180 198 L112 156 Z" fill={accentColor} opacity="0.55" />
        </g>
      );
    }
    if (pattern === 'Contrast Sleeves') {
      if (isSinglet) {
        return (
          <g clipPath={`url(#${bodyClipId})`}>
            <rect x="112" y="40" width="22" height="260" fill={accentColor} />
            <rect x="226" y="40" width="22" height="260" fill={accentColor} />
          </g>
        );
      }
      return (
        <g clipPath={`url(#${bodyClipId})`}>
          <path d="M40 40 L140 40 L118 155 L40 155 Z" fill={accentColor} />
          <path d="M220 40 L320 40 L320 155 L242 155 Z" fill={accentColor} />
        </g>
      );
    }
    return null;
  };

  const renderCollar = () => {
    if (isHoodie) {
      return (
        <g>
          {/* Hood outline */}
          <path
            d="M138 42 Q144 10 180 10 Q216 10 222 42 Q180 62 138 42 Z"
            fill={primaryColor}
            stroke={outlineStroke}
            strokeWidth="2.2"
          />
          <path
            d="M148 42 Q180 56 212 42"
            fill="none"
            stroke={accentColor}
            strokeWidth="3.5"
          />
          {view === 'front' && (
            <g stroke={textFill} strokeWidth="2" strokeLinecap="round">
              <line x1="170" y1="54" x2="170" y2="86" />
              <line x1="190" y1="54" x2="190" y2="86" />
            </g>
          )}
        </g>
      );
    }

    if (isSinglet) {
      return (
        <g>
          <path
            d="M144 40 Q180 78 216 40"
            fill="none"
            stroke={accentColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M118 44 Q130 106 124 168"
            fill="none"
            stroke={accentColor}
            strokeWidth="4.5"
          />
          <path
            d="M242 44 Q230 106 236 168"
            fill="none"
            stroke={accentColor}
            strokeWidth="4.5"
          />
        </g>
      );
    }

    if (collarStyle === 'V-Neck') {
      return (
        <g>
          <path
            d="M142 40 L180 76 L218 40"
            fill={view === 'front' ? '#F5F5F7' : primaryColor}
            stroke={accentColor}
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    if (collarStyle === 'Mandarin Collar') {
      return (
        <g>
          <path
            d="M144 42 L148 26 Q180 34 212 26 L216 42 Q180 56 144 42 Z"
            fill={accentColor}
            stroke={outlineStroke}
            strokeWidth="1.8"
          />
          {view === 'front' && (
            <line x1="180" y1="36" x2="180" y2="62" stroke={outlineStroke} strokeWidth="2" />
          )}
        </g>
      );
    }

    if (collarStyle === 'Polo Collar') {
      return (
        <g>
          <path
            d="M142 40 L152 24 L180 42 L208 24 L218 40 L196 58 L180 48 L164 58 Z"
            fill={accentColor}
            stroke={outlineStroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {view === 'front' && (
            <g>
              <rect x="176" y="48" width="8" height="28" fill={accentColor} stroke={outlineStroke} strokeWidth="1.2" />
              <circle cx="180" cy="57" r="1.6" fill="#111111" />
              <circle cx="180" cy="67" r="1.6" fill="#111111" />
            </g>
          )}
        </g>
      );
    }

    // Crew Neck default
    return (
      <path
        d="M142 40 Q180 68 218 40"
        fill="none"
        stroke={accentColor}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
    );
  };

  const renderLogo = () => {
    if (!logoDataUrl || view !== 'front') return null;

    if (logoPlacement === 'Center Chest') {
      return (
        <image
          href={logoDataUrl}
          x="162"
          y="78"
          width="36"
          height="36"
          preserveAspectRatio="xMidYMid meet"
        />
      );
    }
    if (logoPlacement === 'Right Sleeve' && !isSinglet) {
      return (
        <image
          href={logoDataUrl}
          x="74"
          y="96"
          width="24"
          height="24"
          preserveAspectRatio="xMidYMid meet"
        />
      );
    }
    // Left Chest (wearer's left = viewer's right)
    return (
      <image
        href={logoDataUrl}
        x="202"
        y="76"
        width="26"
        height="26"
        preserveAspectRatio="xMidYMid meet"
      />
    );
  };

  const renderTopGarment = (offsetY = 0, scale = 1) => (
    <g transform={`translate(${180 * (1 - scale)}, ${offsetY}) scale(${scale})`}>
      <defs>
        <clipPath id={bodyClipId}>
          <path d={topBodyPath} />
        </clipPath>
      </defs>

      {/* Main Garment Fill */}
      <path
        d={topBodyPath}
        fill={primaryColor}
        stroke={outlineStroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Pattern Overlay */}
      {renderPatterns()}

      {/* Technical Raglan / Side Seams */}
      <g clipPath={`url(#${bodyClipId})`} stroke={seamStroke} strokeWidth="1.2" fill="none">
        {!isSinglet && (
          <>
            <path d="M142 42 Q128 84 116 122" />
            <path d="M218 42 Q232 84 244 122" />
          </>
        )}
        <line x1="128" y1="130" x2="128" y2="292" strokeDasharray="3 3" />
        <line x1="232" y1="130" x2="232" y2="292" strokeDasharray="3 3" />
        {/* Hem & Cuff Accent */}
        <rect x="110" y="283" width="140" height="9" fill={accentColor} opacity="0.9" />
      </g>

      {/* Tracksuit Zip Line */}
      {isTracksuit && view === 'front' && (
        <line x1="180" y1="54" x2="180" y2="288" stroke={accentColor} strokeWidth="3" />
      )}

      {/* Hoodie Kangaroo Pocket */}
      {isHoodie && view === 'front' && (
        <path
          d="M140 222 L220 222 L230 272 L130 272 Z"
          fill={primaryColor}
          stroke={seamStroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}

      {/* Collar */}
      {renderCollar()}

      {/* Re-stroke Outer Silhouette Crisp */}
      <path
        d={topBodyPath}
        fill="none"
        stroke={outlineStroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Custom Typography & Logo */}
      {view === 'front' ? (
        <g>
          {/* Subtle spized wordmark on right chest (viewer left) */}
          <text
            x="146"
            y="92"
            textAnchor="middle"
            fill={textFill}
            fontSize="8.5"
            fontWeight="700"
            fontFamily="Barlow Condensed, sans-serif"
            letterSpacing="0.8"
            opacity="0.85"
          >
            spized
          </text>

          {renderLogo()}

          {/* Team / Sponsor Name */}
          {teamName?.trim() && (
            <text
              x="180"
              y={isHoodie ? '146' : logoDataUrl && logoPlacement === 'Center Chest' ? '138' : '142'}
              textAnchor="middle"
              fill={textFill}
              fontSize={teamName.length > 14 ? '14' : '18'}
              fontWeight="800"
              fontFamily="Barlow Condensed, Oswald, sans-serif"
              letterSpacing="1.2"
            >
              {teamName.toUpperCase().slice(0, 20)}
            </text>
          )}

          {/* Front Chest Number */}
          {jerseyNumber?.trim() && !isHoodie && (
            <text
              x="180"
              y="196"
              textAnchor="middle"
              fill={textFill}
              fontSize="38"
              fontWeight="800"
              fontFamily="Barlow Condensed, Oswald, sans-serif"
              letterSpacing="1"
            >
              {jerseyNumber.slice(0, 3)}
            </text>
          )}

          {/* Woven Hem Jock Tag */}
          <rect x="206" y="266" width="24" height="10" rx="1" fill="#111111" stroke="#FFFFFF" strokeWidth="0.6" />
          <text x="218" y="273.5" textAnchor="middle" fill="#FFFFFF" fontSize="5.5" fontWeight="700">
            PRO
          </text>
        </g>
      ) : (
        <g>
          {/* Back View: Player Name + Big Number */}
          {playerName?.trim() && (
            <text
              x="180"
              y="108"
              textAnchor="middle"
              fill={textFill}
              fontSize={playerName.length > 12 ? '16' : '20'}
              fontWeight="800"
              fontFamily="Barlow Condensed, Oswald, sans-serif"
              letterSpacing="1.5"
            >
              {playerName.toUpperCase().slice(0, 16)}
            </text>
          )}

          {jerseyNumber?.trim() && (
            <text
              x="180"
              y="206"
              textAnchor="middle"
              fill={textFill}
              fontSize="94"
              fontWeight="800"
              fontFamily="Barlow Condensed, Oswald, sans-serif"
              letterSpacing="1"
            >
              {jerseyNumber.slice(0, 3)}
            </text>
          )}

          <text
            x="180"
            y="270"
            textAnchor="middle"
            fill={textFill}
            fontSize="8"
            fontWeight="600"
            letterSpacing="1.6"
            opacity="0.7"
          >
            {sportName.toUpperCase()}
          </text>
        </g>
      )}
    </g>
  );

  const renderShortsOrPants = (offsetY = 0, isPants = false) => {
    const path = isPants
      ? 'M126 10 L234 10 L242 152 L198 152 L180 62 L162 152 L118 152 Z'
      : 'M122 14 L238 14 L252 132 L196 132 L180 74 L164 132 L108 132 Z';

    return (
      <g transform={`translate(0, ${offsetY})`}>
        <defs>
          <clipPath id={shortsClipId}>
            <path d={path} />
          </clipPath>
        </defs>
        <path d={path} fill={primaryColor} stroke={outlineStroke} strokeWidth="2.2" strokeLinejoin="round" />
        <g clipPath={`url(#${shortsClipId})`}>
          {/* Waistband */}
          <rect x="110" y="10" width="140" height="14" fill={accentColor} />
          {/* Side Stripe */}
          <rect x="114" y="24" width="10" height="140" fill={accentColor} />
          <rect x="236" y="24" width="10" height="140" fill={accentColor} />
        </g>
        <path d={path} fill="none" stroke={outlineStroke} strokeWidth="2.2" strokeLinejoin="round" />
        {jerseyNumber?.trim() && (
          <text
            x="216"
            y="108"
            textAnchor="middle"
            fill={textFill}
            fontSize="18"
            fontWeight="800"
            fontFamily="Barlow Condensed, sans-serif"
          >
            {jerseyNumber.slice(0, 3)}
          </text>
        )}
      </g>
    );
  };

  return (
    <svg
      viewBox={isFullKit || isTracksuit ? '0 0 360 440' : '0 0 360 320'}
      className={compact ? 'w-full h-full' : 'w-full max-w-[380px] h-auto mx-auto'}
      role="img"
      aria-label={`${sportName} ${apparelType} ${view} preview`}
    >
      {isShortsOnly ? (
        <g transform="translate(0, 62) scale(1.15)" style={{ transformOrigin: '180px 100px' }}>
          {renderShortsOrPants(20, false)}
        </g>
      ) : isFullKit ? (
        <>
          {renderTopGarment(0, 0.92)}
          {renderShortsOrPants(285, false)}
        </>
      ) : isTracksuit ? (
        <>
          {renderTopGarment(0, 0.92)}
          {renderShortsOrPants(280, true)}
        </>
      ) : (
        renderTopGarment(8, 1)
      )}
    </svg>
  );
}
