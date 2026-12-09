import React, { useMemo, useState } from 'react';
import { Search, ArrowRight, X } from 'lucide-react';
import {
  APPAREL_TYPES,
  GENDER_FITS,
  SPORT_CATEGORIES,
  SPORTS_CATALOG,
} from '../data/sportsCatalog';
import { formatINR } from '../utils/storage';
import { SportEmblem } from './SportEmblem';

export function SportsCatalog({
  ownerRates,
  searchQuery = '',
  onSearchQueryChange,
  onSelectSportForStudio,
  onSelectSportWithPreset,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All Sports');
  const [previewApparel, setPreviewApparel] = useState('Default');
  const [previewFit, setPreviewFit] = useState('Men');

  const setSearchQuery = (val) => {
    if (onSearchQueryChange) onSearchQueryChange(val);
  };

  const filteredSports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SPORTS_CATALOG.filter((sport) => {
      const matchesCat =
        selectedCategory === 'All Sports' || sport.category === selectedCategory;
      const matchesSearch =
        !q ||
        sport.name.toLowerCase().includes(q) ||
        sport.category.toLowerCase().includes(q) ||
        sport.fabricSpec.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="bg-main-catalog min-h-[75vh]">
      {/* Cohesive India Navy Page Header Band */}
      <div className="bg-[#0F2942] text-white border-b-4 border-[#EA580C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="inline-block px-2.5 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
              Custom Teamwear • 360° 3D Catalog
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
              Sports Kit Catalog
            </h1>
            <p className="text-sm text-white/80 mt-1 max-w-xl">
              Tap any sport to launch the 360° 3D Custom Studio, choose breathable GSM fabrics, and design your squad kit.
            </p>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full md:w-[420px] min-w-0"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sport, GSM, or category..."
                className="w-full pl-9 pr-8 py-2.5 bg-white text-[#111111] border border-white/20 focus:outline-none text-xs sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111111]"
                  aria-label="Clear catalog search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold uppercase tracking-wider shrink-0 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>
          </form>
        </div>
      </div>

      <section id="sports-catalog-grid" className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-5">
          <div className="flex flex-wrap gap-2">
            {SPORT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                    active
                      ? 'bg-[#0F2942] text-white border-[#0F2942]'
                      : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#0F2942]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[#6B7280]">
            Showing {filteredSports.length} of {SPORTS_CATALOG.length} sports
          </span>
        </div>

        {/* Garment Cut Switcher across all 30 sports */}
        <div className="mb-6 p-3 sm:p-3.5 bg-white border border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 sm:flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F2942] mr-1 shrink-0">
              Quick Cut:
            </span>
            {[
              { id: 'Default', label: 'Sport Default' },
              { id: 'Match Jersey', label: 'Match Jersey' },
              { id: 'Polo Match Shirt', label: 'Polo' },
              { id: 'Tracksuit', label: 'Tracksuit' },
              { id: 'Training Hoodie', label: 'Hoodie' },
              { id: 'Athletic Socks', label: 'Socks' },
              { id: 'Track Pants', label: 'Track Pants' },
              { id: 'Sports Skort', label: 'Skort' },
            ].map((quick) => (
              <button
                key={quick.id}
                type="button"
                onClick={() => setPreviewApparel(quick.id)}
                className={`px-2.5 py-1.5 text-[11px] font-semibold border transition-colors shrink-0 ${
                  previewApparel === quick.id
                    ? 'bg-[#0F2942] text-white border-[#0F2942]'
                    : 'bg-[#F8FAFC] text-[#374151] border-[#E5E7EB] hover:border-[#0F2942]'
                }`}
              >
                {quick.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="inline-flex border border-[#0F2942] bg-white">
              {GENDER_FITS.map((gf) => (
                <button
                  key={gf.id}
                  type="button"
                  onClick={() => setPreviewFit(gf.id)}
                  className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    previewFit === gf.id
                      ? 'bg-[#EA580C] text-white'
                      : 'text-[#0F2942] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {gf.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="catalog-garment-select"
                className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]"
              >
                All {APPAREL_TYPES.length} Wears:
              </label>
              <select
                id="catalog-garment-select"
                value={previewApparel}
                onChange={(e) => setPreviewApparel(e.target.value)}
                className="px-3 py-1.5 border border-[#E5E7EB] focus:border-[#0F2942] focus:outline-none text-xs font-semibold bg-white text-[#111111]"
              >
                <option value="Default">Sport Default Cut</option>
                {APPAREL_TYPES.map((apparel) => (
                  <option key={apparel.id} value={apparel.id}>
                    {apparel.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Retail Grid */}
        {filteredSports.length === 0 ? (
          <div className="py-16 text-center border border-[#E5E7EB] bg-white">
            <p className="text-sm font-semibold text-[#111111]">
              No matching sports found for &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Sports');
              }}
              className="mt-3 px-4 py-2 bg-[#0F2942] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[460px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredSports.map((sport) => {
              const rate = ownerRates[sport.id] || {
                basePrice: sport.basePrice,
                printingCharge: sport.printingCharge,
                bulkDiscount: sport.bulkDiscount,
              };
              const activeApparel =
                previewApparel === 'Default' ? sport.defaultApparel : previewApparel;
              const apparelMeta = APPAREL_TYPES.find((a) => a.id === activeApparel);
              const fitObj = GENDER_FITS.find((g) => g.id === previewFit) || GENDER_FITS[0];
              const displayPrice =
                previewApparel === 'Default'
                  ? Math.max(199, Number(rate.basePrice) + fitObj.priceOffset)
                  : Math.max(
                      199,
                      Number(rate.basePrice) + (apparelMeta?.priceOffset || 0) + fitObj.priceOffset
                    );

              const handleOpenSport = () => {
                if ((previewApparel !== 'Default' || previewFit !== 'Men') && onSelectSportWithPreset) {
                  onSelectSportWithPreset({
                    sportId: sport.id,
                    apparelType: activeApparel,
                    genderFit: previewFit,
                    sleeveStyle: apparelMeta?.defaultSleeve || 'Half Sleeve',
                    collarStyle: apparelMeta?.defaultCollar || 'Crew Neck',
                    primaryColor: sport.primaryColor,
                    accentColor: sport.accentColor,
                  });
                } else {
                  onSelectSportForStudio(sport.id);
                }
              };

              return (
                <article
                  key={sport.id}
                  role="button"
                  tabIndex={0}
                  onClick={handleOpenSport}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenSport();
                    }
                  }}
                  className="group cursor-pointer touch-manipulation bg-white border border-[#E5E7EB] hover:border-[#0F2942] transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942]"
                >
                  <div>
                    <SportEmblem
                      sportName={sport.name}
                      apparelType={activeApparel}
                      genderFit={previewFit}
                      primaryColor={sport.primaryColor}
                      accentColor={sport.accentColor}
                    />
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0F2942]">
                          {sport.category}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]">
                          {rate.bulkDiscount}% Team Off (10+)
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold uppercase tracking-tight text-[#111111]">
                        {sport.name}
                      </h3>

                      <p className="text-xs font-medium text-[#374151]">
                        {sport.fabricSpec}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">{sport.finishSpec}</p>
                    </div>
                  </div>

                  <div className="px-4 py-3.5 border-t border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#6B7280]">
                        Starting from
                      </span>
                      <span className="font-display text-xl font-bold text-[#0F2942]">
                        {formatINR(displayPrice)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenSport();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0F2942] hover:bg-[#EA580C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      <span>Customize</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
