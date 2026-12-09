import React, { useState } from 'react';
import {
  User,
  MapPin,
  FileText,
  Bookmark,
  Trash2,
  ArrowRight,
  LogOut,
  Package,
} from 'lucide-react';
import { STORAGE_KEYS, formatINR, loadFromStorage, saveToStorage } from '../utils/storage';
import { Wear3DThumbnail } from './Wear3DThumbnail';

const STAGE_LABELS = [
  'Order Confirmed',
  'Sublimation Printing & Stitching',
  'Quality Check & Dispatched',
  'Delivered to Pinned Address',
];

export function MyAccount({
  currentUser,
  pinnedLocation,
  orders,
  onOpenAuth,
  onSignOut,
  onOpenLocationModal,
  onLoadSavedDesign,
  onTrackOrder,
  onOpenInvoice,
}) {
  const [savedDesigns, setSavedDesigns] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SAVED_DESIGNS, [])
  );

  const handleDeleteSaved = (id) => {
    const next = savedDesigns.filter((d) => d.id !== id);
    setSavedDesigns(next);
    saveToStorage(STORAGE_KEYS.SAVED_DESIGNS, next);
  };

  if (!currentUser) {
    return (
      <div>
        <div className="bg-[#0F2942] text-white border-b-4 border-[#EA580C]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            <span className="inline-block px-2.5 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
              Player &amp; Team Account
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
              My Account &amp; Saved 3D Kits
            </h1>
          </div>
        </div>

        <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
          <div className="p-8 bg-white border border-[#E5E7EB] space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase text-[#0F2942]">
              Sign In to View Your Account
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563]">
              Access your saved 3D jersey designs, order history, and downloadable 12% GST invoices.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="px-6 py-2.5 bg-[#0F2942] hover:bg-[#EA580C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="px-6 py-2.5 border border-[#0F2942] text-[#0F2942] text-xs font-semibold uppercase tracking-wider"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Cohesive India Navy Header Band */}
      <div className="bg-[#0F2942] text-white border-b-4 border-[#EA580C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
              {currentUser.role === 'owner' ? 'Store Owner Account' : 'Player & Team Account'}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-sm text-white/80 mt-1">
              +91 {currentUser.phone} • {currentUser.email}
            </p>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/10 hover:bg-white hover:text-[#0F2942] border border-white/25 text-white text-xs font-semibold uppercase tracking-wider transition-colors self-start"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Profile & Pinned Delivery Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 bg-white border border-[#E5E7EB] space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[#0F2942]">
              <User className="w-4 h-4 text-[#EA580C]" />
              <span>Account Profile</span>
            </div>
            <p className="text-sm font-bold text-[#111111]">{currentUser.name}</p>
            <p className="text-[#4B5563]">Mobile: +91 {currentUser.phone}</p>
            <p className="text-[#4B5563]">Email: {currentUser.email}</p>
          </div>

          <div className="p-4 sm:p-5 bg-white border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-start justify-between gap-4 text-xs">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[#0F2942]">
                <MapPin className="w-4 h-4 text-[#EA580C]" />
                <span>Pinned Delivery Address</span>
              </div>
              {pinnedLocation?.pincode ? (
                <>
                  <p className="text-sm font-bold text-[#111111]">
                    {pinnedLocation.city} — {pinnedLocation.pincode}
                  </p>
                  <p className="text-[#4B5563]">{pinnedLocation.area}</p>
                </>
              ) : (
                <p className="text-[#6B7280]">No delivery pincode pinned yet.</p>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="px-3 py-1.5 border border-[#0F2942] text-[#0F2942] hover:bg-[#0F2942] hover:text-white text-[11px] font-semibold uppercase tracking-wider shrink-0 transition-colors"
            >
              {pinnedLocation?.pincode ? 'Change' : 'Pin Now'}
            </button>
          </div>
        </div>

        {/* Saved 3D Kit Designs */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold uppercase text-[#0F2942] flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[#EA580C]" />
              <span>Saved 3D Kit Designs ({savedDesigns.length})</span>
            </h2>
          </div>

          {savedDesigns.length === 0 ? (
            <div className="p-6 bg-white border border-[#E5E7EB] text-xs text-[#6B7280]">
              No saved 3D designs yet. Open 3D Custom Studio and click &ldquo;Save 3D&rdquo; to keep kits here.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {savedDesigns.map((des) => (
                <div
                  key={des.id}
                  className="bg-white border border-[#E5E7EB] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-[#F8FAFC] border border-[#E5E7EB] shrink-0 flex items-center justify-center">
                      <Wear3DThumbnail
                        apparelType={des.apparelType}
                        sleeveStyle={des.sleeveStyle}
                        genderFit={des.genderFit || 'Men'}
                        primaryColor={des.primaryColor}
                        accentColor={des.accentColor}
                        textColor={des.textColor}
                        collarStyle={des.collarStyle}
                        pattern={des.pattern}
                        fontStyle={des.fontStyle}
                        textOutline={des.textOutline}
                        sleeveTrim={des.sleeveTrim}
                        flagBadge={des.flagBadge}
                        teamName={des.teamName}
                        jerseyNumber={des.jerseyNumber}
                        sponsorSubText={des.sponsorSubText}
                        layout={des.layout}
                        sportName={des.sportName}
                        className="w-14 h-14"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111111] truncate">{des.label}</p>
                      <p className="text-[11px] text-[#6B7280]">
                        {des.sportName} • {des.genderFit || 'Men'} • {des.apparelType}
                      </p>
                      <p className="text-[10px] text-[#0F2942] font-medium mt-0.5">
                        {des.pattern}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => onLoadSavedDesign(des)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2 bg-[#0F2942] hover:bg-[#EA580C] text-white text-[11px] font-semibold uppercase tracking-wider transition-colors"
                    >
                      <span>Open in 3D Studio</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(des.id)}
                      className="p-2 border border-[#E5E7EB] text-[#6B7280] hover:text-red-700 hover:border-red-300"
                      aria-label="Delete saved design"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Order History & Printable GST Invoices */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-[#0F2942] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#EA580C]" />
            <span>Order History &amp; GST Invoices ({orders.length})</span>
          </h2>

          {orders.length === 0 ? (
            <div className="p-6 bg-white border border-[#E5E7EB] text-xs text-[#6B7280]">
              No orders placed yet.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const stageLabel = STAGE_LABELS[order.stageIndex] || STAGE_LABELS[0];
                return (
                  <div
                    key={order.orderId}
                    className="p-4 sm:p-5 bg-white border border-[#E5E7EB] flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#0F2942]">
                          {order.orderId}
                        </span>
                        <span className="px-2 py-0.5 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[10px] font-bold uppercase tracking-wider">
                          {stageLabel}
                        </span>
                      </div>
                      <p className="text-[#4B5563]">
                        {order.items.length} item(s) • Total{' '}
                        <strong className="text-[#111111]">
                          {formatINR(order.totalAmount)}
                        </strong>{' '}
                        via {order.paymentMethod} •{' '}
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-[11px] text-[#6B7280] break-words">
                        Deliver to: {order.customerName} (+91 {order.customerPhone}) —{' '}
                        {order.deliveryLocation?.city} {order.deliveryLocation?.pincode}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      <button
                        type="button"
                        onClick={() => onOpenInvoice(order)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 border border-[#0F2942] bg-white hover:bg-[#0F2942] hover:text-white text-[#0F2942] text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>GST Invoice</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onTrackOrder(order.orderId)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#0F2942] hover:bg-[#EA580C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <span>Track Live</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
