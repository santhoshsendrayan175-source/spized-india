import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { buildDefaultOwnerRates } from './data/sportsCatalog';
import {
  STORAGE_KEYS,
  getInitialOrders,
  getMergedOwnerRates,
  loadFromStorage,
  saveToStorage,
} from './utils/storage';
import { Header } from './components/Header';
import { LocationModal } from './components/LocationModal';
import { HomePage } from './components/HomePage';
import { CartDrawer } from './components/CartDrawer';
import { SupportDrawer } from './components/SupportDrawer';
import { AuthModal } from './components/AuthModal';
import { GstInvoiceModal } from './components/GstInvoiceModal';
import { IndianFlagIcon, SpizedWordmark } from './components/IndianFlagIcon';
import { BrandLoader } from './components/BrandLoader';
import { BUSINESS_INFO, buildWhatsAppUrl } from './data/businessConfig';

const SportsCatalog = lazy(() =>
  import('./components/SportsCatalog').then((m) => ({ default: m.SportsCatalog }))
);
const CustomStudio = lazy(() =>
  import('./components/CustomStudio').then((m) => ({ default: m.CustomStudio }))
);
const OwnerRates = lazy(() =>
  import('./components/OwnerRates').then((m) => ({ default: m.OwnerRates }))
);
const OrderTracking = lazy(() =>
  import('./components/OrderTracking').then((m) => ({ default: m.OrderTracking }))
);
const MyAccount = lazy(() =>
  import('./components/MyAccount').then((m) => ({ default: m.MyAccount }))
);
const HelpSupport = lazy(() =>
  import('./components/HelpSupport').then((m) => ({ default: m.HelpSupport }))
);

const PAGE_LOAD_LABELS = {
  home: 'Loading spized Home...',
  catalog: 'Loading 30 Sports Catalog...',
  studio: 'Opening 360° 3D Custom Studio...',
  owner: 'Opening Store Owner Portal...',
  account: 'Loading My Account & Saved Kits...',
  tracking: 'Loading Live Order Tracking...',
  help: 'Loading Help & Size Guide...',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedSportId, setSelectedSportId] = useState('cricket');
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [pendingStudioPreset, setPendingStudioPreset] = useState(null);

  const [ownerRates, setOwnerRates] = useState(() => getMergedOwnerRates());
  const [pinnedLocation, setPinnedLocation] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PINNED_LOCATION, null)
  );
  const [cart, setCart] = useState(() => loadFromStorage(STORAGE_KEYS.CART, []));
  const [orders, setOrders] = useState(() => getInitialOrders());
  const [inquiries, setInquiries] = useState(() =>
    loadFromStorage(STORAGE_KEYS.INQUIRIES, [])
  );
  const [currentUser, setCurrentUser] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SESSION, null)
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signin');

  const [selectedOrderId, setSelectedOrderId] = useState(() => {
    const initial = getInitialOrders();
    return initial[0]?.orderId || '';
  });

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [activePolicy, setActivePolicy] = useState(''); // '' | 'shipping' | 'reprint' | 'privacy'

  // Persist all key state slices to localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.OWNER_RATES, ownerRates);
  }, [ownerRates]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PINNED_LOCATION, pinnedLocation);
  }, [pinnedLocation]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.INQUIRIES, inquiries);
  }, [inquiries]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SESSION, currentUser);
  }, [currentUser]);

  const isOwner = currentUser?.role === 'owner';

  const handleOpenAuth = (mode = 'signin') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    if (activeTab === 'owner' || activeTab === 'account') {
      setActiveTab('home');
    }
  };

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0),
    [cart]
  );

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSportForStudio = (sportId) => {
    setPendingStudioPreset(null);
    setSelectedSportId(sportId);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadTrendingKit = (kit) => {
    setSelectedSportId(kit.sportId);
    setPendingStudioPreset(kit);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateSportRate = (sportId, field, value) => {
    setOwnerRates((prev) => ({
      ...prev,
      [sportId]: {
        ...prev[sportId],
        [field]: value,
      },
    }));
  };

  const handleBulkUpdateCategory = (sportIds, field, value) => {
    setOwnerRates((prev) => {
      const next = { ...prev };
      for (const id of sportIds) {
        if (next[id]) {
          next[id] = { ...next[id], [field]: value };
        }
      }
      return next;
    });
  };

  const handleResetRates = () => {
    setOwnerRates(buildDefaultOwnerRates());
  };

  const handleAddToCart = (item) => {
    setCart((prev) => [...prev, item]);
  };

  const handleUpdateCartQty = (itemId, newQty) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== itemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: Math.min(500, newQty) } : item
      )
    );
  };

  const handleRemoveCartItem = (itemId) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handlePlaceOrder = (orderRecord) => {
    setOrders((prev) => [orderRecord, ...prev]);
    setSelectedOrderId(orderRecord.orderId);
    setCart([]);
  };

  const handleTrackOrderFromCart = (orderId) => {
    setCartOpen(false);
    setSelectedOrderId(orderId);
    setActiveTab('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdvanceOrderStage = (orderId) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? { ...order, stageIndex: Math.min(3, order.stageIndex + 1) }
          : order
      )
    );
  };

  const handleSetOrderStage = (orderId, stageIdx) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId ? { ...order, stageIndex: stageIdx } : order
      )
    );
  };

  const handleSubmitInquiry = (inquiry) => {
    setInquiries((prev) => [{ ...inquiry, status: 'Open' }, ...prev]);
  };

  const handleToggleInquiryStatus = (ticketId) => {
    setInquiries((prev) =>
      prev.map((inq) =>
        inq.ticketId === ticketId
          ? { ...inq, status: inq.status === 'Resolved' ? 'Open' : 'Resolved' }
          : inq
      )
    );
  };

  const handleSearchSports = (query) => {
    setCatalogSearchQuery(query);
    setActiveTab('catalog');
    setTimeout(() => {
      const el = document.getElementById('sports-catalog-grid');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        pinnedLocation={pinnedLocation}
        onOpenLocationModal={() => setLocationModalOpen(true)}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={catalogSearchQuery}
        onSearchSports={handleSearchSports}
        onSelectSportForStudio={handleSelectSportForStudio}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
      />

      <main
        className={`flex-1 ${
          activeTab === 'home'
            ? 'bg-white'
            : activeTab === 'catalog'
            ? 'bg-[#F8FAFC] pb-12'
            : 'bg-subpage-canvas pb-12'
        }`}
      >
        {activeTab === 'home' && (
          <HomePage
            ownerRates={ownerRates}
            onSelectSportForStudio={handleSelectSportForStudio}
            onLoadTrendingKit={handleLoadTrendingKit}
            onNavigate={handleNavigate}
          />
        )}

        <Suspense
          fallback={
            <BrandLoader
              label={PAGE_LOAD_LABELS[activeTab] || 'Loading spized India...'}
              variant="page"
            />
          }
        >
          {activeTab === 'catalog' && (
            <SportsCatalog
              ownerRates={ownerRates}
              searchQuery={catalogSearchQuery}
              onSearchQueryChange={setCatalogSearchQuery}
              onSelectSportForStudio={handleSelectSportForStudio}
              onSelectSportWithPreset={handleLoadTrendingKit}
            />
          )}

          {activeTab === 'studio' && (
            <CustomStudio
              selectedSportId={selectedSportId}
              onChangeSportId={setSelectedSportId}
              initialPreset={pendingStudioPreset}
              onClearInitialPreset={() => setPendingStudioPreset(null)}
              ownerRates={ownerRates}
              onAddToCart={handleAddToCart}
              onOpenCart={() => setCartOpen(true)}
            />
          )}

          {activeTab === 'owner' &&
            (isOwner ? (
              <OwnerRates
                ownerRates={ownerRates}
                onUpdateSportRate={handleUpdateSportRate}
                onResetRates={handleResetRates}
                onBulkUpdateCategory={handleBulkUpdateCategory}
                onOpenStudioForSport={handleSelectSportForStudio}
                orders={orders}
                inquiries={inquiries}
                onSetOrderStage={handleSetOrderStage}
                onToggleInquiryStatus={handleToggleInquiryStatus}
                onOpenInvoice={(order) => setInvoiceOrder(order)}
              />
            ) : (
              <section className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
                <div className="p-8 border border-[#111111] bg-white space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                    Restricted Admin Panel
                  </p>
                  <h1 className="font-display text-3xl font-extrabold uppercase text-[#0F2942]">
                    Store Owner Login Required
                  </h1>
                  <p className="text-xs sm:text-sm text-[#4B5563]">
                    Only signed-in Store Owners can edit INR base rates, manage incoming orders, and resolve inquiries.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenAuth('signin')}
                      className="px-5 py-2.5 bg-[#0F2942] text-white text-xs font-semibold uppercase tracking-wider"
                    >
                      Sign In as Owner
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('catalog')}
                      className="px-5 py-2.5 border border-[#0F2942] bg-white text-[#0F2942] text-xs font-semibold uppercase tracking-wider"
                    >
                      Back to All Sports
                    </button>
                  </div>
                </div>
              </section>
            ))}

          {activeTab === 'account' && (
            <MyAccount
              currentUser={currentUser}
              pinnedLocation={pinnedLocation}
              orders={orders}
              onOpenAuth={handleOpenAuth}
              onSignOut={handleSignOut}
              onOpenLocationModal={() => setLocationModalOpen(true)}
              onLoadSavedDesign={handleLoadTrendingKit}
              onTrackOrder={handleTrackOrderFromCart}
              onOpenInvoice={(order) => setInvoiceOrder(order)}
            />
          )}

          {activeTab === 'tracking' && (
            <OrderTracking
              orders={orders}
              selectedOrderId={selectedOrderId}
              onSelectOrderId={setSelectedOrderId}
              onAdvanceStage={handleAdvanceOrderStage}
              onOpenInvoice={(order) => setInvoiceOrder(order)}
              isOwner={isOwner}
            />
          )}

          {activeTab === 'help' && <HelpSupport onSubmitInquiry={handleSubmitInquiry} />}
        </Suspense>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t-4 border-[#EA580C] bg-[#0B1628] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <SpizedWordmark inverted />
            <p className="text-white/75 leading-relaxed">
              Authentic Indian custom teamwear engineered and sublimated in India. Built for clubs, academies, schools, and state athletes.
            </p>
            <div className="inline-flex items-center gap-2 text-white font-semibold">
              <IndianFlagIcon />
              <span>Made in India • GST Registered</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold uppercase tracking-wider text-[#F59E0B]">
              Platform
            </p>
            <ul className="space-y-1.5 text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('home')}
                  className="hover:text-white"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('catalog')}
                  className="hover:text-white"
                >
                  Sports Kit Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('studio')}
                  className="hover:text-white"
                >
                  3D Custom Studio
                </button>
              </li>
              {isOwner && (
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('owner')}
                    className="hover:text-white"
                  >
                    Owner Rates &amp; Pricing
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('tracking')}
                  className="hover:text-white"
                >
                  Live Order Tracking
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('account')}
                  className="hover:text-white"
                >
                  My Account &amp; Saved Kits
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold uppercase tracking-wider text-[#F59E0B]">
              Quality &amp; Policies
            </p>
            <ul className="space-y-1.5 text-white/75">
              <li>130–260 GSM Dry-Fit &amp; Lycra</li>
              <li>Sublimation Print — No Peeling</li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('shipping')}
                  className="hover:text-white underline decoration-white/30"
                >
                  Dispatch ({BUSINESS_INFO.dispatchDays}) &amp; GST Billing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('reprint')}
                  className="hover:text-white underline decoration-white/30"
                >
                  48-Hr Defect Reprint Guarantee
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('privacy')}
                  className="hover:text-white underline decoration-white/30"
                >
                  Privacy &amp; Terms of Sale
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold uppercase tracking-wider text-[#F59E0B]">
              UPI &amp; Support
            </p>
            <ul className="space-y-1.5 text-white/75">
              <li>GPay, PhonePe, Paytm &amp; BHIM</li>
              <li>
                <a
                  href={buildWhatsAppUrl(`Hi ${BUSINESS_INFO.brandName}, I have a query.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: {BUSINESS_INFO.whatsappDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${BUSINESS_INFO.email}`} className="hover:text-white">
                  Email: {BUSINESS_INFO.email}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('help')}
                  className="font-semibold text-white underline hover:text-[#F59E0B]"
                >
                  Help, Size Chart &amp; Contact
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 sm:px-6 text-center text-[11px] text-white/60">
          {BUSINESS_INFO.legalName} • GSTIN {BUSINESS_INFO.gstin} • {BUSINESS_INFO.cityHub} • All prices in INR (₹)
        </div>
      </footer>

      {activePolicy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Store Policy Information"
        >
          <div className="w-full max-w-lg bg-white border border-[#111111] shadow-2xl">
            <div className="px-5 py-4 bg-[#0F2942] text-white flex items-center justify-between">
              <h3 className="font-display text-lg font-bold uppercase tracking-wide">
                {activePolicy === 'shipping'
                  ? 'Pan-India Dispatch & GST Invoicing'
                  : activePolicy === 'reprint'
                  ? '48-Hour Defect Reprint Guarantee'
                  : 'Privacy Policy & Terms of Sale'}
              </h3>
              <button
                type="button"
                onClick={() => setActivePolicy('')}
                className="px-2 py-1 text-xs font-bold uppercase text-white/80 hover:text-white border border-white/25"
              >
                Close
              </button>
            </div>
            <div className="p-5 text-xs sm:text-sm text-[#334155] space-y-3 leading-relaxed">
              {activePolicy === 'shipping' && (
                <>
                  <p>
                    Every customized team kit is dye-sublimated, cut, and stitched to order at{' '}
                    <strong>{BUSINESS_INFO.factoryAddress}</strong> and dispatched within{' '}
                    <strong>{BUSINESS_INFO.dispatchDays}</strong>.
                  </p>
                  <p>
                    Orders above <strong>₹{BUSINESS_INFO.freeShippingThreshold.toLocaleString('en-IN')}</strong> ship
                    free across India; smaller orders incur a flat ₹99 courier charge. All purchases include an official 12% GST tax invoice (HSN {BUSINESS_INFO.hsn}).
                  </p>
                </>
              )}
              {activePolicy === 'reprint' && (
                <>
                  <p>
                    Custom sportswear cannot be resold for sizing preference changes once printed, so we recommend checking our interactive Indian Size Chart or Height/Weight Finder in the 3D Studio before ordering.
                  </p>
                  <p>
                    If any garment arrives with a fabric defect, stitching fault, or spelling mistake made against your approved roster, message{' '}
                    <strong>{BUSINESS_INFO.whatsappDisplay}</strong> within 48 hours of delivery for a <strong>100% free priority reprint</strong>.
                  </p>
                </>
              )}
              {activePolicy === 'privacy' && (
                <>
                  <p>
                    {BUSINESS_INFO.legalName} collects only your name, delivery pincode/address, phone number, and squad artwork strictly for order fulfillment, courier tracking, and GST tax invoicing.
                  </p>
                  <p>
                    Uploaded crests and saved 3D presets stay stored locally in your browser until submitted with an order. For billing queries contact <strong>{BUSINESS_INFO.email}</strong>.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        pinnedLocation={pinnedLocation}
        onSaveLocation={(loc) => setPinnedLocation(loc)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        ownerRates={ownerRates}
        pinnedLocation={pinnedLocation}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onOpenLocationModal={() => setLocationModalOpen(true)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onTrackOrder={handleTrackOrderFromCart}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
        onAuthSuccess={(user) => setCurrentUser(user)}
      />

      <GstInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />

      <SupportDrawer
        isStudioPage={activeTab === 'studio'}
        onNavigateHelp={() => handleNavigate('help')}
        onSubmitInquiry={handleSubmitInquiry}
      />
    </div>
  );
}
