import React, { useMemo, useRef, useState } from 'react';
import { MapPin, ShoppingBag, Menu, X, Search, ArrowRight, User, LogOut } from 'lucide-react';
import { IndianFlagIcon, SpizedWordmark } from './IndianFlagIcon';
import { SPORTS_CATALOG } from '../data/sportsCatalog';
import { BUSINESS_INFO } from '../data/businessConfig';

const BASE_NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'catalog', label: 'All Sports' },
  { id: 'studio', label: 'Custom Studio' },
  { id: 'tracking', label: 'Track Order' },
  { id: 'help', label: 'Help & Contact' },
];

export function Header({
  activeTab,
  onNavigate,
  pinnedLocation,
  onOpenLocationModal,
  cartCount,
  onOpenCart,
  searchQuery = '',
  onSearchSports,
  onSelectSportForStudio,
  currentUser,
  onOpenAuth,
  onSignOut,
}) {
  const isOwner = currentUser?.role === 'owner';
  const navItems = isOwner
    ? [
        ...BASE_NAV_ITEMS.slice(0, 4),
        { id: 'owner', label: 'Owner Rates' },
        BASE_NAV_ITEMS[4],
      ]
    : BASE_NAV_ITEMS;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const searchInputRef = useRef(null);

  const quickMatches = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    if (!q) return [];
    return SPORTS_CATALOG.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.fabricSpec.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [localQuery]);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const handleToggleSearch = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setLocalQuery(searchQuery);
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      return next;
    });
  };

  const handleSubmitSearch = (e) => {
    e.preventDefault();
    if (onSearchSports) {
      onSearchSports(localQuery);
    }
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB]">
      {/* Top Utility Announcement Bar */}
      <div className="bg-[#0F2942] text-white text-[10px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-8 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <IndianFlagIcon className="w-4 h-2.5 shrink-0" />
            <span className="truncate font-medium tracking-wide">
              10+ Team Kits: Up to 20% Bulk Off
            </span>
            <span className="hidden md:inline text-white/40">•</span>
            <span className="hidden md:inline text-white/85 whitespace-nowrap">
              Free Pan-India Shipping Above ₹{BUSINESS_INFO.freeShippingThreshold.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('tracking')}
              className="hidden sm:inline text-white/85 hover:text-white transition-colors font-medium"
            >
              Track Order
            </button>
            <span className="hidden sm:inline text-white/35">|</span>
            <button
              type="button"
              onClick={() => handleNav('help')}
              className="text-[#F59E0B] hover:text-white transition-colors font-semibold whitespace-nowrap"
            >
              Help &amp; Sizing
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-4 lg:gap-8 min-w-0">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="focus:outline-none shrink-0"
            aria-label="spized India Home"
          >
            <SpizedWordmark />
          </button>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Main Navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#111111] font-semibold'
                      : 'text-[#6B7280] hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#EA580C]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Header Search Button */}
          <button
            type="button"
            onClick={handleToggleSearch}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] border text-xs font-semibold transition-colors ${
              searchOpen
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#111111]'
            }`}
            aria-label="Search Sports and Kits"
          >
            <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenLocationModal}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5E7EB] bg-[#F5F5F7] hover:border-[#111111] text-xs font-semibold text-[#111111] transition-colors"
            title={
              pinnedLocation?.pincode
                ? `${pinnedLocation.city} — ${pinnedLocation.pincode}`
                : 'Pin Delivery Area'
            }
          >
            <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
            <span className="max-w-[120px] truncate">
              {pinnedLocation?.pincode
                ? `${pinnedLocation.city} • ${pinnedLocation.pincode}`
                : 'Pin Area'}
            </span>
          </button>

          {currentUser ? (
            <div className="hidden sm:inline-flex items-center border border-[#E5E7EB] bg-[#F5F5F7]">
              <button
                type="button"
                onClick={() => handleNav('account')}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-[#111111] hover:bg-white transition-colors"
                title="Open My Account, Saved Kits & GST Invoices"
              >
                <User className="w-3.5 h-3.5 text-[#EA580C]" />
                <span className="max-w-[96px] truncate">{currentUser.name}</span>
                {currentUser.role === 'owner' && (
                  <span className="px-1 py-0.5 bg-[#0F2942] text-white text-[9px] uppercase tracking-wider">
                    Owner
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="p-2 border-l border-[#E5E7EB] text-[#6B7280] hover:text-[#111111] hover:bg-white transition-colors"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth && onOpenAuth('signin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 border border-[#E5E7EB] bg-white hover:border-[#111111] text-xs font-semibold text-[#111111] transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 min-h-[40px] bg-[#0F2942] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-semibold transition-colors"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="hidden min-[380px]:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 bg-[#F59E0B] text-[#111111] text-[11px] font-bold">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center min-w-[40px] min-h-[40px] p-2 border border-[#E5E7EB] text-[#111111] hover:bg-[#F5F5F7]"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E5E7EB] bg-[#F5F5F7]">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3.5 space-y-2.5">
            <form onSubmit={handleSubmitSearch} className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Search sport, GSM, or kit..."
                  className="w-full pl-9 pr-8 py-2.5 bg-white border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-xs sm:text-sm"
                />
                {localQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalQuery('');
                      if (onSearchSports) onSearchSports('');
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111111]"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-3.5 sm:px-5 py-2.5 bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold uppercase tracking-wider shrink-0"
              >
                Search
              </button>
            </form>

            {quickMatches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Quick Jump to 3D Studio:
                </span>
                {quickMatches.map((sport) => (
                  <button
                    key={sport.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      if (onSelectSportForStudio) onSelectSportForStudio(sport.id);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-[#E5E7EB] hover:border-[#111111] text-xs font-medium text-[#111111]"
                  >
                    <span>{sport.name}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-3 space-y-1 max-h-[calc(100dvh-6rem)] overflow-y-auto shadow-lg">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-3 text-sm font-medium border-l-2 ${
                  isActive
                    ? 'border-[#EA580C] bg-[#F5F5F7] text-[#111111] font-semibold'
                    : 'border-transparent text-[#4B5563] hover:bg-[#F5F5F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenLocationModal();
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#111111] flex items-center gap-2 border-t border-[#E5E7EB] mt-2 pt-3"
          >
            <MapPin className="w-4 h-4" />
            <span>
              {pinnedLocation?.pincode
                ? `Pinned: ${pinnedLocation.city} (${pinnedLocation.pincode})`
                : 'Pin Delivery Area'}
            </span>
          </button>

          {currentUser ? (
            <div className="px-3 py-2.5 flex items-center justify-between border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => handleNav('account')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F2942]"
              >
                <User className="w-4 h-4 text-[#EA580C]" />
                <span>{currentUser.name} (My Account)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut && onSignOut();
                }}
                className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] hover:text-[#111111]"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="px-3 py-2.5 grid grid-cols-2 gap-2 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth && onOpenAuth('signin');
                }}
                className="py-2 border border-[#111111] text-xs font-semibold uppercase tracking-wider text-[#111111]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth && onOpenAuth('signup');
                }}
                className="py-2 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Create Account
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
