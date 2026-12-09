import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Layers,
  Box,
  QrCode,
} from 'lucide-react';
import {
  APPAREL_CATEGORIES,
  APPAREL_TYPES,
  GENDER_FITS,
  SPORTS_CATALOG,
} from '../data/sportsCatalog';
import { formatINR } from '../utils/storage';
import {
  getDailyTrendingPool,
  getDateKeyWithOffset,
  syncDailyPhotosFromWiki,
} from '../utils/dailyAthleteFeed';
import { SportEmblem } from './SportEmblem';
import { Wear3DThumbnail } from './Wear3DThumbnail';

function AthletePortrait({ src, alt, fallbackNumber, fallbackName, className = '' }) {
  const [imgError, setImgError] = useState(false);

  if (imgError || !src) {
    return (
      <div
        className={`bg-[#18181B] text-white flex flex-col items-center justify-center p-4 ${className}`}
      >
        <span className="font-display text-5xl font-extrabold leading-none">
          #{fallbackNumber}
        </span>
        <span className="text-xs font-semibold uppercase tracking-widest text-white/70 mt-1">
          {fallbackName}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}

const FEATURED_SPORT_IDS = ['cricket', 'football', 'kabaddi', 'badminton'];

const LOOKBOOK_COLUMNS = [
  [
    {
      sportId: 'football',
      label: 'Football',
      heightClass: 'h-44 min-[400px]:h-52 sm:h-72 lg:h-[340px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/b/b5/Friendly_football_match%2C_Iran_4-0_Libya_%2811%29.jpg',
    },
    {
      sportId: 'handball',
      label: 'Handball',
      heightClass: 'h-32 min-[400px]:h-36 sm:h-48 lg:h-[220px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/4/4c/Brest_Bretagne_Handball_match_16_novembre_2016_Allison_Pineau.jpg',
    },
  ],
  [
    {
      sportId: 'athletics-running',
      label: 'Running',
      heightClass: 'h-32 min-[400px]:h-36 sm:h-48 lg:h-[220px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/3/3d/Marathon_Runners.jpg',
    },
    {
      sportId: 'cycling',
      label: 'Cycling',
      heightClass: 'h-44 min-[400px]:h-52 sm:h-72 lg:h-[340px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/e/ec/%C3%89preuve_Cyclisme_Route_Course_Ligne_Masculine_Jeux_Olympiques_2024_Rue_Saint_%C3%89leuth%C3%A8re_-_Paris_XVIII_%28FR75%29_-_2024-08-03_-_51.jpg',
    },
  ],
  [
    {
      sportId: 'cricket',
      label: 'Cricket',
      heightClass: 'h-44 min-[400px]:h-52 sm:h-72 lg:h-[340px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/a/ad/Virat_Kohli_Batting.jpg',
    },
    {
      sportId: 'basketball',
      label: 'Basketball',
      heightClass: 'h-32 min-[400px]:h-36 sm:h-48 lg:h-[220px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/4/47/Dunking.jpg',
    },
  ],
  [
    {
      sportId: 'volleyball',
      label: 'Volleyball',
      heightClass: 'h-32 min-[400px]:h-36 sm:h-48 lg:h-[220px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/3/38/Volleyball_game.jpg',
    },
    {
      sportId: 'kabaddi',
      label: 'Kabaddi',
      heightClass: 'h-44 min-[400px]:h-52 sm:h-72 lg:h-[340px]',
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/8/89/A_Kabaddi_match_at_2006_Asian_Games.jpg',
    },
  ],
];

function LookbookTile({ tile, onSelect }) {
  const [err, setErr] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(tile.sportId)}
      className={`group relative w-full ${tile.heightClass} overflow-hidden bg-[#18181B] block text-left focus:outline-none`}
    >
      {!err ? (
        <img
          src={tile.photoUrl}
          alt={tile.label}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setErr(true)}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full bg-[#0F2942] flex items-center justify-center">
          <span className="font-display text-3xl font-bold uppercase text-white/30">
            {tile.label}
          </span>
        </div>
      )}
      <div
        className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-90"
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.12) 48%, transparent 100%)',
        }}
      />
      <span className="absolute bottom-3 sm:bottom-5 left-2 right-2 text-center font-sans text-xs sm:text-lg font-semibold tracking-wide text-white truncate">
        {tile.label}
      </span>
    </button>
  );
}

export function HomePage({
  ownerRates,
  onSelectSportForStudio,
  onLoadTrendingKit,
  onNavigate,
}) {
  const [dailyRoster, setDailyRoster] = useState(() => getDailyTrendingPool(0));
  const [activeTrendIdx, setActiveTrendIdx] = useState(0);
  const [isHoveringTrend, setIsHoveringTrend] = useState(false);
  const [dateKey, setDateKey] = useState(() => getDateKeyWithOffset(0));
  const [videoReady, setVideoReady] = useState(false);
  const [selectedApparelCat, setSelectedApparelCat] = useState('All Wear');
  const [selectedFit, setSelectedFit] = useState('Men');

  const activeTrending = dailyRoster[activeTrendIdx] || dailyRoster[0];

  useEffect(() => {
    let cancelled = false;
    setDailyRoster(getDailyTrendingPool(0));
    setActiveTrendIdx(0);
    syncDailyPhotosFromWiki(0).then((fresh) => {
      if (!cancelled && Array.isArray(fresh) && fresh.length > 0) {
        setDailyRoster(fresh);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  useEffect(() => {
    const dayWatcher = setInterval(() => {
      const nowKey = getDateKeyWithOffset(0);
      if (nowKey !== dateKey) {
        setDateKey(nowKey);
      }
    }, 60000);
    return () => clearInterval(dayWatcher);
  }, [dateKey]);

  useEffect(() => {
    if (isHoveringTrend || dailyRoster.length === 0) return;
    const timer = setInterval(() => {
      setActiveTrendIdx((prev) => (prev + 1) % dailyRoster.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isHoveringTrend, dailyRoster.length]);

  const featuredSports = FEATURED_SPORT_IDS.map((id) =>
    SPORTS_CATALOG.find((s) => s.id === id)
  ).filter(Boolean);

  const visibleApparel =
    selectedApparelCat === 'All Wear'
      ? APPAREL_TYPES
      : APPAREL_TYPES.filter((a) => a.category === selectedApparelCat);

  return (
    <div>
      {/* Editorial Hero: Looping Video Backdrop + India Athletic Palette & Real Athletes */}
      <section
        className="relative border-b border-[#0F2942] text-[#111111] overflow-hidden"
        style={{
          background:
            'linear-gradient(125deg, #FFFDF9 0%, #EFF6FF 48%, #FFEAD5 100%)',
        }}
      >
        {/* Optional Local Sportswear Video (/public/hero-bg.mp4) */}
        <video
          src="/hero-bg.mp4"
          autoPlay
          muted
          loop
          playsInline
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoReady(false)}
          className={`pointer-events-none absolute inset-0 w-full h-full object-cover brightness-110 contrast-105 transition-opacity duration-700 ${
            videoReady ? 'opacity-80' : 'opacity-0'
          }`}
        />
        {videoReady && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.45) 48%, rgba(15,41,66,0.22) 100%)',
            }}
          />
        )}

        {/* Desktop Right Diagonal Navy Split (kept off mobile copy so dark headline stays high-contrast) */}
        <div
          className={`pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[50%] transition-colors duration-500 ${
            videoReady ? 'bg-[#0F2942]/35' : 'bg-[#0F2942]'
          }`}
          style={{ clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 0% 100%)' }}
        />
        <div
          className="pointer-events-none hidden lg:block absolute inset-y-0 right-[48.5%] w-2.5 bg-[#EA580C]"
          style={{ transform: 'skewX(-11deg)' }}
        />

        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
          viewBox="0 0 1440 620"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g stroke="#0F2942" strokeOpacity="0.14" strokeWidth="1" fill="none">
            <line x1="0" y1="110" x2="1440" y2="110" />
            <line x1="0" y1="510" x2="1440" y2="510" />
            <circle cx="1060" cy="310" r="230" stroke="#FFFFFF" strokeOpacity="0.2" />
          </g>
        </svg>

        <div
          className="pointer-events-none absolute -bottom-8 -left-4 select-none overflow-hidden"
          aria-hidden="true"
        >
          <span className="font-display text-[150px] sm:text-[230px] font-extrabold uppercase leading-none tracking-tighter text-[#0F2942]/[0.05]">
            spized
          </span>
        </div>

        <div className="relative z-10 h-[4px] w-full flex">
          <div className="flex-1 bg-[#FF9933]" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-[#138808]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 py-7 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <h1 className="font-display text-3xl min-[380px]:text-4xl sm:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-[#0F2942]">
              Match Kits Built For Indian Champions.
            </h1>

            <p className="text-xs min-[380px]:text-sm sm:text-base text-[#334155] max-w-xl leading-relaxed">
              Authentic sublimation team jerseys, kabaddi singlets, tracksuits, and match shorts worn across Indian academies, colleges, and tournament grounds. Customize every cut live in 360° 3D with breathable match fabrics.
            </p>

            <div className="flex flex-col min-[420px]:flex-row flex-wrap items-stretch min-[420px]:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onSelectSportForStudio(activeTrending.sportId)}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <span>Enter 3D Custom Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#0F2942] bg-white hover:bg-[#F8FAFC] text-[#0F2942] text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <span>Browse 30 Sports</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 pt-2 sm:pt-3">
              <div className="p-2.5 sm:p-3 bg-white border-l-4 border-l-[#0F2942] border border-[#E2E8F0]">
                <p className="font-display text-lg sm:text-xl font-bold text-[#0F2942]">30 SPORTS</p>
                <p className="text-[10px] sm:text-[11px] text-[#475569]">All Indian disciplines</p>
              </div>
              <div className="p-2.5 sm:p-3 bg-white border-l-4 border-l-[#EA580C] border border-[#E2E8F0]">
                <p className="font-display text-lg sm:text-xl font-bold text-[#EA580C]">4–6 DAYS</p>
                <p className="text-[10px] sm:text-[11px] text-[#475569]">Pan-India dispatch</p>
              </div>
              <div className="p-2.5 sm:p-3 bg-white border-l-4 border-l-[#047857] border border-[#E2E8F0]">
                <p className="font-display text-lg sm:text-xl font-bold text-[#047857]">130–260 GSM</p>
                <p className="text-[10px] sm:text-[11px] text-[#475569]">Dry-Fit &amp; Lycra</p>
              </div>
              <div className="p-2.5 sm:p-3 bg-white border-l-4 border-l-[#B91C1C] border border-[#E2E8F0]">
                <p className="font-display text-lg sm:text-xl font-bold text-[#B91C1C]">GST BILL</p>
                <p className="text-[10px] sm:text-[11px] text-[#475569]">12% tax invoice</p>
              </div>
            </div>
          </div>

          {/* Right Lookbook: Daily Rotating Real Human Athletes */}
          <div
            className="lg:col-span-5 relative p-2 sm:p-0 bg-[#0F2942] lg:bg-transparent"
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setIsHoveringTrend(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setIsHoveringTrend(false);
            }}
          >
            <div className="hidden sm:block absolute -top-2.5 -right-2.5 w-full h-full border-2 border-[#F59E0B]/75 pointer-events-none" />
            <div className="relative border border-[#0F2942] bg-white shadow-xl">
              <div className="relative h-[230px] min-[390px]:h-[270px] sm:h-[360px] overflow-hidden bg-[#09090B]">
                <AthletePortrait
                  key={activeTrending.id}
                  src={activeTrending.photoUrl}
                  alt={activeTrending.playerTitle}
                  fallbackNumber={activeTrending.jerseyNumber}
                  fallbackName={activeTrending.playerTitle}
                  className="w-full h-full transition-opacity duration-500"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(15,23,42,0.86) 0%, rgba(15,23,42,0.14) 45%, transparent 100%)',
                  }}
                />

                <div className="absolute top-3 left-3 max-w-[90%]">
                  <div className="px-2.5 py-1 bg-[#111111]/90 border border-white/20 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-white truncate">
                    {activeTrending.tag}
                  </div>
                </div>

                <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 flex flex-col min-[380px]:flex-row min-[380px]:items-end justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white leading-none truncate">
                      {activeTrending.playerTitle}
                    </p>
                    <p className="text-[11px] sm:text-xs text-white/80 mt-1 truncate">
                      {activeTrending.subtitle} • {activeTrending.sportName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLoadTrendingKit(activeTrending)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white hover:bg-[#F5F5F7] text-[#111111] text-[11px] font-bold uppercase tracking-wider shrink-0 self-start min-[380px]:self-auto"
                  >
                    <span>Customize</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-1.5 sm:p-2 bg-[#111111] border-t border-white/15 grid grid-cols-5 gap-1 sm:gap-1.5">
                {dailyRoster.map((kit, idx) => {
                  const selected = idx === activeTrendIdx;
                  return (
                    <button
                      key={kit.id}
                      type="button"
                      onClick={() => setActiveTrendIdx(idx)}
                      className={`group relative overflow-hidden border text-left transition-all ${
                        selected
                          ? 'border-white ring-1 ring-white'
                          : 'border-white/20 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <div className="h-11 sm:h-14 w-full overflow-hidden bg-[#27272A]">
                        <AthletePortrait
                          src={kit.photoUrl}
                          alt={kit.playerTitle}
                          fallbackNumber={kit.jerseyNumber}
                          fallbackName={kit.playerName}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="px-1 sm:px-1.5 py-1 bg-[#111111]">
                        <p className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] font-bold uppercase text-white truncate text-center sm:text-left">
                          {kit.playerName}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMISE YOUR SPORTSWEAR NOW — Staggered Action Photo Grid */}
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[#111111]">
              CUSTOMISE YOUR SPORTSWEAR NOW
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F2942] hover:text-[#EA580C] transition-colors self-start sm:self-auto"
            >
              <span>All 30 Sports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 items-start">
            {LOOKBOOK_COLUMNS.map((col, colIdx) => (
              <div key={`lb-col-${colIdx}`} className="space-y-3.5">
                {col.map((tile) => (
                  <LookbookTile
                    key={tile.sportId}
                    tile={tile}
                    onSelect={onSelectSportForStudio}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Complete 3D Sportswear Lineup */}
      <section className="bg-[#F8FAFC] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EA580C]">
                Complete 3D Product Lineup ({APPAREL_TYPES.length} Custom Cuts)
              </span>
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#0F2942] mt-0.5">
                Jerseys, Polos, Hoodies, Tracksuits &amp; Bottoms
              </h2>
              <p className="text-xs text-[#4B5563] mt-1">
                Pick any garment cut below and customize it live in 360° 3D for any sport.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="inline-flex border border-[#0F2942] bg-white self-start">
                {GENDER_FITS.map((fit) => (
                  <button
                    key={fit.id}
                    type="button"
                    onClick={() => setSelectedFit(fit.id)}
                    className={`min-h-[36px] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider touch-manipulation transition-colors ${
                      selectedFit === fit.id
                        ? 'bg-[#EA580C] text-white'
                        : 'text-[#0F2942] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {fit.shortLabel}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
                {APPAREL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedApparelCat(cat)}
                    className={`min-h-[36px] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border touch-manipulation transition-colors shrink-0 ${
                      selectedApparelCat === cat
                        ? 'bg-[#0F2942] text-white border-[#0F2942]'
                        : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#0F2942]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {visibleApparel.map((item) => {
              const refSport =
                SPORTS_CATALOG.find((s) => s.id === item.defaultSportId) || SPORTS_CATALOG[0];
              const rate = ownerRates[refSport.id] || refSport;
              const fitObj = GENDER_FITS.find((g) => g.id === selectedFit) || GENDER_FITS[0];
              const startPrice = Math.max(
                199,
                Number(rate.basePrice) + item.priceOffset + fitObj.priceOffset
              );

              return (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    onLoadTrendingKit({
                      sportId: refSport.id,
                      apparelType: item.id,
                      genderFit: selectedFit,
                      sleeveStyle: item.defaultSleeve,
                      collarStyle: item.defaultCollar,
                      primaryColor: item.samplePrimary,
                      accentColor: item.sampleAccent,
                      pattern: item.category === 'Bottoms' ? 'Side Mesh Panels' : 'V-Chevron',
                      teamName: 'BHARAT CLUB',
                      playerName: 'SHARMA',
                      jerseyNumber: '18',
                      flagBadge: 'Back Neck',
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onLoadTrendingKit({
                        sportId: refSport.id,
                        apparelType: item.id,
                        genderFit: selectedFit,
                        sleeveStyle: item.defaultSleeve,
                        collarStyle: item.defaultCollar,
                        primaryColor: item.samplePrimary,
                        accentColor: item.sampleAccent,
                        pattern: item.category === 'Bottoms' ? 'Side Mesh Panels' : 'V-Chevron',
                        teamName: 'BHARAT CLUB',
                        playerName: 'SHARMA',
                        jerseyNumber: '18',
                        flagBadge: 'Back Neck',
                      });
                    }
                  }}
                  className="group cursor-pointer touch-manipulation bg-white border border-[#E5E7EB] hover:border-[#0F2942] transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942]"
                >
                  <div>
                    <div className="p-2.5 sm:p-3 bg-studio-cyclorama border-b border-[#E5E7EB] flex items-center justify-center">
                      <Wear3DThumbnail
                        apparelType={item.id}
                        sleeveStyle={item.defaultSleeve}
                        genderFit={selectedFit}
                        primaryColor={item.samplePrimary}
                        accentColor={item.sampleAccent}
                        collarStyle={item.defaultCollar}
                        pattern={item.category === 'Bottoms' ? 'Side Mesh Panels' : 'V-Chevron'}
                        teamName="BHARAT"
                        jerseyNumber="18"
                        sportName={refSport.name}
                        className="w-24 h-24 sm:w-32 sm:h-32 group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3 sm:p-3.5 space-y-1">
                      <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-[#0F2942]/80">
                        {fitObj.shortLabel} • {item.category}
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-bold uppercase text-[#111111] leading-tight">
                        {item.label}
                      </h3>
                      <p className="text-[11px] text-[#6B7280] line-clamp-2">{item.tagline}</p>
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5 border-t border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold text-[#0F2942]">
                      {formatINR(startPrice)}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C] inline-flex items-center gap-1">
                      <span>3D Cut</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Sports 3D Preview Strip (Cool Slate Band so White 3D Cards Pop) */}
      <section className="bg-[#EEF2F7] border-b border-[#CBD5E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EA580C]">
                Most Ordered Across India
              </span>
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#0F2942] mt-0.5">
                Featured Match Kits
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0F2942] hover:bg-[#EA580C] text-white text-xs font-semibold uppercase tracking-wider transition-colors self-start"
            >
              <span>View All 30 Sports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {featuredSports.map((sport) => {
              const rate = ownerRates[sport.id] || sport;
              return (
                <article
                  key={sport.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectSportForStudio(sport.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSportForStudio(sport.id);
                    }
                  }}
                  className="group cursor-pointer touch-manipulation bg-white border border-[#E5E7EB] hover:border-[#0F2942] transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942]"
                >
                  <div>
                    <SportEmblem
                      sportName={sport.name}
                      apparelType={sport.defaultApparel}
                      primaryColor={sport.primaryColor}
                      accentColor={sport.accentColor}
                    />
                    <div className="p-4 space-y-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0F2942]">
                        {sport.category}
                      </span>
                      <h3 className="font-display text-xl font-bold uppercase text-[#111111]">
                        {sport.name}
                      </h3>
                      <p className="text-xs text-[#4B5563]">{sport.fabricSpec}</p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-between">
                    <span className="font-display text-xl font-bold text-[#0F2942]">
                      {formatINR(rate.basePrice)}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#EA580C] inline-flex items-center gap-1">
                      <span>Customize</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trusted by Indian Clubs, Schools & Academies */}
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EA580C]">
                Verified Indian Team Reviews
              </span>
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#0F2942] mt-0.5">
                Trusted by 450+ Clubs, Colleges &amp; Academies
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-bold text-[#0F2942]">
              <span className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E5E7EB]">
                4.9/5 Team Rating
              </span>
              <span className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E5E7EB]">
                45,000+ Kits Dispatched
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                club: 'Apex Strikers Cricket Academy',
                city: 'Pune, Maharashtra',
                order: '28 Custom Match Kits (180 GSM)',
                quote:
                  'Exact jersey colors matched our 3D preview and player numbers held up through an entire 4-month league season.',
              },
              {
                club: 'Deccan Warriors Kabaddi Club',
                city: 'Bengaluru, Karnataka',
                order: '16 Heavy Lycra Singlets (220 GSM)',
                quote:
                  'Zero seam tearing even during high-contact mat raids. Bulk discount and 12% GST invoice made club approval easy.',
              },
              {
                club: 'St. Xavier Inter-Collegiate Sports',
                city: 'Mumbai, Maharashtra',
                order: '42 Tracksuits & Shorts Sets',
                quote:
                  'Short SPZ share codes let all captains review the 3D kit on WhatsApp before locking in our final squad roster.',
              },
            ].map((rev) => (
              <blockquote
                key={rev.club}
                className="p-5 bg-[#F8FAFC] border border-[#E5E7EB] flex flex-col justify-between gap-3"
              >
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  &ldquo;{rev.quote}&rdquo;
                </p>
                <footer className="pt-3 border-t border-[#E5E7EB]">
                  <p className="font-display text-base font-bold uppercase text-[#0F2942]">
                    {rev.club}
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    {rev.city} • <span className="text-[#EA580C] font-semibold">{rev.order}</span>
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Step Workflow Section (India Navy Editorial Band) */}
      <section className="bg-[#0F2942] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F59E0B]">
              How spized Works
            </span>
            <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white mt-0.5">
              From 3D Design to Pitch Delivery in 3 Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 bg-[#163656] border border-white/15 space-y-2.5">
              <div className="w-9 h-9 bg-[#F59E0B] text-[#111111] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-white">
                1. Choose Sport &amp; GSM Fabric
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                Pick your sport and choose 160 GSM Dry-Fit, 180 GSM Aero-Mesh, or 220 GSM Match Lycra engineered for tournament comfort.
              </p>
            </div>

            <div className="p-6 bg-[#163656] border border-white/15 space-y-2.5">
              <div className="w-9 h-9 bg-[#EA580C] text-white flex items-center justify-center">
                <Box className="w-4 h-4" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-white">
                2. Customize in 360° 3D Studio
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                Switch sleeve cuts, collars, 12 Pro patterns, colors, crests, and build multi-player team rosters with automatic 10+ bulk discounts.
              </p>
            </div>

            <div className="p-6 bg-[#163656] border border-white/15 space-y-2.5">
              <div className="w-9 h-9 bg-[#10B981] text-[#111111] flex items-center justify-center">
                <QrCode className="w-4 h-4" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-white">
                3. Pay via UPI &amp; Track Live
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                Pin your 6-digit Indian pincode, pay via GPay, PhonePe, Paytm, or BHIM QR, and follow 4-stage live dispatch tracking.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
