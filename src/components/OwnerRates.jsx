import React, { useMemo, useState } from 'react';
import {
  Search,
  RotateCcw,
  Check,
  SlidersHorizontal,
  ArrowRight,
  X,
  Package,
  MessageSquare,
  FileText,
  CheckCircle2,
  Phone,
  MapPin,
} from 'lucide-react';
import { SPORT_CATEGORIES, SPORTS_CATALOG } from '../data/sportsCatalog';
import { formatINR } from '../utils/storage';
import { Wear3DThumbnail } from './Wear3DThumbnail';

const STAGE_OPTIONS = [
  'Order Confirmed',
  'Sublimation Printing & Stitching',
  'Quality Check & Dispatched',
  'Delivered to Pinned Address',
];

export function OwnerRates({
  ownerRates,
  onUpdateSportRate,
  onResetRates,
  onBulkUpdateCategory,
  onOpenStudioForSport,
  orders = [],
  inquiries = [],
  onSetOrderStage,
  onToggleInquiryStatus,
  onOpenInvoice,
}) {
  const [ownerSubTab, setOwnerSubTab] = useState('rates'); // 'rates' | 'orders' | 'inquiries'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Sports');
  const [bulkDiscountInput, setBulkDiscountInput] = useState('15');
  const [saveBanner, setSaveBanner] = useState('');

  const filteredSports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SPORTS_CATALOG.filter((sport) => {
      const catMatch =
        selectedCategory === 'All Sports' || sport.category === selectedCategory;
      const searchMatch =
        !q ||
        sport.name.toLowerCase().includes(q) ||
        sport.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [searchQuery, selectedCategory]);

  const stats = useMemo(() => {
    const list = SPORTS_CATALOG.map((s) => ownerRates[s.id] || s);
    const avgBase = Math.round(
      list.reduce((acc, r) => acc + Number(r.basePrice || 0), 0) / list.length
    );
    const avgPrint = Math.round(
      list.reduce((acc, r) => acc + Number(r.printingCharge || 0), 0) / list.length
    );
    const avgDiscount = Math.round(
      list.reduce((acc, r) => acc + Number(r.bulkDiscount || 0), 0) / list.length
    );
    const totalRevenue = orders.reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0);
    const pendingDispatch = orders.filter((o) => (o.stageIndex || 0) < 2).length;
    const openInquiries = inquiries.filter((i) => i.status !== 'Resolved').length;
    return { avgBase, avgPrint, avgDiscount, totalRevenue, pendingDispatch, openInquiries };
  }, [ownerRates, orders, inquiries]);

  const triggerBanner = (msg) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(''), 2500);
  };

  const handleFieldChange = (sportId, field, rawValue) => {
    const numeric = Math.max(0, Number(rawValue) || 0);
    const clamped =
      field === 'bulkDiscount' ? Math.min(60, numeric) : Math.min(25000, numeric);
    onUpdateSportRate(sportId, field, clamped);
    triggerBanner('Rates synced live across Catalog, Custom Studio & Cart');
  };

  const handleApplyCategoryDiscount = () => {
    const pct = Math.min(60, Math.max(0, Number(bulkDiscountInput) || 0));
    const targetIds = filteredSports.map((s) => s.id);
    onBulkUpdateCategory(targetIds, 'bulkDiscount', pct);
    triggerBanner(`Applied ${pct}% team bulk discount to ${targetIds.length} sports`);
  };

  return (
    <div>
      {/* Cohesive India Navy Owner Header Band */}
      <div className="bg-[#0F2942] text-white border-b-4 border-[#EA580C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-0 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-[0.15em]">
                <SlidersHorizontal className="w-3 h-3" />
                <span>Store Owner Portal</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
                Rates, Incoming Orders &amp; Inquiries
              </h1>
              <p className="text-sm text-white/80 mt-1">
                Manage INR pricing for all 30 sports, update customer order logistics stages, and resolve callback inquiries.
              </p>
            </div>

            {ownerSubTab === 'rates' && (
              <button
                type="button"
                onClick={() => {
                  onResetRates();
                  triggerBanner('Restored factory default INR rates for all 30 sports');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-[#0F2942] hover:bg-[#F59E0B] hover:text-[#111111] text-xs font-bold uppercase tracking-wider transition-colors self-start md:self-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default Rates</span>
              </button>
            )}
          </div>

          {/* Owner Sub-Tabs */}
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'rates', label: 'Rate Manager (30 Sports)', icon: SlidersHorizontal },
              { id: 'orders', label: `Incoming Orders (${orders.length})`, icon: Package },
              {
                id: 'inquiries',
                label: `Callback Inquiries (${stats.openInquiries} Open)`,
                icon: MessageSquare,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = ownerSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOwnerSubTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-[#F3F5F8] text-[#0F2942]'
                      : 'bg-white/10 text-white/85 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {ownerSubTab === 'rates' && (
          <>
            {/* Live Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-white border border-[#E5E7EB]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Catalog Disciplines
                </p>
                <p className="font-display text-2xl font-bold text-[#0F2942] mt-1">
                  {SPORTS_CATALOG.length} Sports
                </p>
              </div>
              <div className="p-4 bg-white border border-[#E5E7EB]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Avg Base Jersey Rate
                </p>
                <p className="font-display text-2xl font-bold text-[#0F2942] mt-1">
                  {formatINR(stats.avgBase)}
                </p>
              </div>
              <div className="p-4 bg-white border border-[#E5E7EB]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Avg Sublimation Print
                </p>
                <p className="font-display text-2xl font-bold text-[#0F2942] mt-1">
                  {formatINR(stats.avgPrint)}
                </p>
              </div>
              <div className="p-4 bg-white border border-[#E5E7EB]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Avg Team Bulk Off
                </p>
                <p className="font-display text-2xl font-bold text-[#0F2942] mt-1">
                  {stats.avgDiscount}% (10+ pcs)
                </p>
              </div>
            </div>

            {/* Filter & Bulk Action Toolbar */}
            <div className="p-4 bg-white border border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {SPORT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#0F2942] text-white border-[#0F2942]'
                        : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#0F2942]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex flex-wrap items-center border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2 gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                    Filtered Discount %:
                  </span>
                  <div className="flex items-center gap-2 ml-auto sm:ml-0">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={bulkDiscountInput}
                      onChange={(e) => setBulkDiscountInput(e.target.value)}
                      className="w-14 px-2 py-1 border border-[#E5E7EB] bg-white text-xs font-bold text-center"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCategoryDiscount}
                      className="px-3 py-1.5 bg-[#0F2942] hover:bg-[#EA580C] text-white text-[11px] font-semibold uppercase tracking-wider transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="flex">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter sport..."
                      className="w-full sm:w-48 pl-9 pr-7 py-2 border border-[#E5E7EB] border-r-0 focus:border-[#0F2942] focus:outline-none text-xs"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111111]"
                        aria-label="Clear sport filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-2 bg-[#0F2942] hover:bg-[#EA580C] text-white text-[11px] font-semibold uppercase tracking-wider shrink-0 transition-colors"
                  >
                    Search
                  </button>
                </form>
              </div>
            </div>

            {saveBanner && (
              <div className="px-4 py-2.5 bg-[#0F2942] text-white text-xs font-medium flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span>{saveBanner}</span>
              </div>
            )}

            {/* Mobile/Tablet Rate Cards (Zero Horizontal Scroll < 768px) */}
            <div className="md:hidden space-y-3">
              {filteredSports.map((sport) => {
                const rate = ownerRates[sport.id] || {
                  basePrice: sport.basePrice,
                  printingCharge: sport.printingCharge,
                  bulkDiscount: sport.bulkDiscount,
                };
                const gross = Number(rate.basePrice) + Number(rate.printingCharge);
                const teamUnit = Math.round(gross * (1 - Number(rate.bulkDiscount) / 100));

                return (
                  <div
                    key={`m-${sport.id}`}
                    className="p-4 bg-white border border-[#E5E7EB] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#111111]">{sport.name}</p>
                        <p className="text-[11px] text-[#6B7280]">{sport.category} • {sport.fabricSpec}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenStudioForSport(sport.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E7EB] hover:border-[#0F2942] text-[11px] font-semibold text-[#0F2942] shrink-0"
                      >
                        <span>Studio</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase text-[#6B7280] mb-1">
                          Base ₹
                        </label>
                        <input
                          type="number"
                          min={199}
                          max={25000}
                          value={rate.basePrice}
                          onChange={(e) => handleFieldChange(sport.id, 'basePrice', e.target.value)}
                          className="w-full px-2 py-2 border border-[#E5E7EB] text-xs font-bold text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase text-[#6B7280] mb-1">
                          Print ₹
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={5000}
                          value={rate.printingCharge}
                          onChange={(e) =>
                            handleFieldChange(sport.id, 'printingCharge', e.target.value)
                          }
                          className="w-full px-2 py-2 border border-[#E5E7EB] text-xs font-bold text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase text-[#6B7280] mb-1">
                          Bulk %
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={60}
                          value={rate.bulkDiscount}
                          onChange={(e) =>
                            handleFieldChange(sport.id, 'bulkDiscount', e.target.value)
                          }
                          className="w-full px-2 py-2 border border-[#E5E7EB] text-xs font-bold text-[#111111]"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                      <span className="text-[#6B7280]">10+ Team Rate/pc</span>
                      <span className="font-display text-lg font-bold text-[#0F2942]">
                        {formatINR(teamUnit)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Editable Rates Table (Desktop & Tablet >= 768px) */}
            <div className="hidden md:block border border-[#E5E7EB] bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                    <th className="py-3.5 px-4">Sport &amp; Fabric Spec</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Base Price (₹)</th>
                    <th className="py-3.5 px-4">Custom Print Charge (₹)</th>
                    <th className="py-3.5 px-4">Bulk Discount % (10+ pcs)</th>
                    <th className="py-3.5 px-4">10-Unit Team Rate/pc</th>
                    <th className="py-3.5 px-4 text-right">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSports.map((sport) => {
                    const rate = ownerRates[sport.id] || {
                      basePrice: sport.basePrice,
                      printingCharge: sport.printingCharge,
                      bulkDiscount: sport.bulkDiscount,
                    };
                    const gross = Number(rate.basePrice) + Number(rate.printingCharge);
                    const teamUnit = Math.round(gross * (1 - Number(rate.bulkDiscount) / 100));

                    return (
                      <tr
                        key={sport.id}
                        className="border-b border-[#E5E7EB] hover:bg-[#F8FAFC] transition-colors"
                      >
                        <td className="py-3 px-4">
                          <p className="font-semibold text-sm text-[#111111]">{sport.name}</p>
                          <p className="text-[11px] text-[#6B7280]">{sport.fabricSpec}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#4B5563]">{sport.category}</td>
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center border border-[#E5E7EB] focus-within:border-[#0F2942] bg-white">
                            <span className="px-2 text-xs text-[#6B7280]">₹</span>
                            <input
                              type="number"
                              min={199}
                              max={25000}
                              value={rate.basePrice}
                              onChange={(e) =>
                                handleFieldChange(sport.id, 'basePrice', e.target.value)
                              }
                              className="w-24 py-1.5 pr-2 text-sm font-semibold text-[#111111] focus:outline-none"
                              aria-label={`${sport.name} Base Price`}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center border border-[#E5E7EB] focus-within:border-[#0F2942] bg-white">
                            <span className="px-2 text-xs text-[#6B7280]">₹</span>
                            <input
                              type="number"
                              min={0}
                              max={5000}
                              value={rate.printingCharge}
                              onChange={(e) =>
                                handleFieldChange(sport.id, 'printingCharge', e.target.value)
                              }
                              className="w-20 py-1.5 pr-2 text-sm font-semibold text-[#111111] focus:outline-none"
                              aria-label={`${sport.name} Custom Printing Charge`}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center border border-[#E5E7EB] focus-within:border-[#0F2942] bg-white">
                            <input
                              type="number"
                              min={0}
                              max={60}
                              value={rate.bulkDiscount}
                              onChange={(e) =>
                                handleFieldChange(sport.id, 'bulkDiscount', e.target.value)
                              }
                              className="w-16 py-1.5 pl-2.5 text-sm font-semibold text-[#111111] focus:outline-none"
                              aria-label={`${sport.name} Bulk Discount Percentage`}
                            />
                            <span className="px-2 text-xs text-[#6B7280]">%</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-display text-lg font-bold text-[#0F2942]">
                            {formatINR(teamUnit)}
                          </span>
                          <span className="block text-[10px] text-[#6B7280]">
                            incl. print &amp; {rate.bulkDiscount}% off
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onOpenStudioForSport(sport.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#E5E7EB] hover:border-[#0F2942] text-xs font-semibold text-[#0F2942]"
                          >
                            <span>Studio</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {ownerSubTab === 'orders' && (
          <div className="space-y-6">
            {/* Orders KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-white border border-[#E5E7EB]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Total Orders Received
                </p>
                <p className="font-display text-2xl font-bold text-[#0F2942] mt-1">
                  {orders.length} Orders
                </p>
              </div>
              <div className="p-4 bg-white border border-[#E5E7EB]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Pending Dispatch
                </p>
                <p className="font-display text-2xl font-bold text-[#EA580C] mt-1">
                  {stats.pendingDispatch} Kits
                </p>
              </div>
              <div className="p-4 bg-white border border-[#E5E7EB]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Total Order Value (INR)
                </p>
                <p className="font-display text-2xl font-bold text-[#047857] mt-1">
                  {formatINR(stats.totalRevenue)}
                </p>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 bg-white border border-[#E5E7EB] text-center text-xs text-[#6B7280]">
                No customer orders placed yet.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.orderId}
                    className="bg-white border border-[#E5E7EB] p-5 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-base font-bold text-[#0F2942]">
                            {order.orderId}
                          </span>
                          <span className="px-2 py-0.5 bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-[10px] font-bold uppercase">
                            {order.paymentMethod} • {formatINR(order.totalAmount)}
                          </span>
                        </div>
                        <p className="text-xs text-[#4B5563] flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
                            <Phone className="w-3 h-3 text-[#EA580C]" />
                            {order.customerName} (+91 {order.customerPhone})
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#0F2942]" />
                            {order.deliveryLocation?.city} — {order.deliveryLocation?.pincode}
                          </span>
                        </p>
                      </div>

                      {onOpenInvoice && (
                        <button
                          type="button"
                          onClick={() => onOpenInvoice(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#0F2942] text-[#0F2942] hover:bg-[#0F2942] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors self-start"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>GST Tax Invoice</span>
                        </button>
                      )}
                    </div>

                    {/* Items Production Sheet */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 bg-[#F8FAFC] border border-[#E5E7EB] flex items-center gap-3 text-xs"
                        >
                          <div className="w-16 h-16 bg-white border border-[#E5E7EB] shrink-0 flex items-center justify-center">
                            <Wear3DThumbnail
                              apparelType={item.apparelType}
                              sleeveStyle={item.sleeveStyle}
                              genderFit={item.genderFit || 'Men'}
                              primaryColor={item.primaryColor}
                              accentColor={item.accentColor}
                              textColor={item.textColor}
                              collarStyle={item.collarStyle}
                              pattern={item.pattern}
                              fontStyle={item.fontStyle}
                              textOutline={item.textOutline}
                              sleeveTrim={item.sleeveTrim}
                              flagBadge={item.flagBadge}
                              teamName={item.teamName}
                              jerseyNumber={item.jerseyNumber}
                              sponsorSubText={item.sponsorSubText}
                              layout={item.layout}
                              sportName={item.sportName}
                              className="w-14 h-14"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="font-bold text-[#111111]">
                              {item.sportName} — {item.apparelType}
                            </p>
                            <p className="text-[11px] text-[#4B5563]">
                              <strong>{item.genderFit || 'Men'}</strong> • Size{' '}
                              <strong>{item.size}</strong> × {item.quantity} pcs •{' '}
                              {item.sleeveStyle || 'Standard'} • {item.collarStyle}
                            </p>
                            <p className="text-[11px] text-[#6B7280] truncate">
                              {item.pattern} • Print: {item.teamName || '—'} /{' '}
                              {item.playerName || '—'} #{item.jerseyNumber || '—'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Direct Logistics Stage Updater */}
                    <div className="pt-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
                        Update Dispatch Stage (Syncs Live with Customer Track Order)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {STAGE_OPTIONS.map((label, idx) => {
                          const isCurrent = order.stageIndex === idx;
                          const isDone = idx <= order.stageIndex;
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() => onSetOrderStage && onSetOrderStage(order.orderId, idx)}
                              className={`px-3 py-2 text-[11px] font-semibold border text-left transition-colors ${
                                isCurrent
                                  ? 'bg-[#EA580C] text-white border-[#EA580C]'
                                  : isDone
                                  ? 'bg-[#0F2942] text-white border-[#0F2942]'
                                  : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#0F2942]'
                              }`}
                            >
                              {idx + 1}. {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {ownerSubTab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="p-8 bg-white border border-[#E5E7EB] text-center text-xs text-[#6B7280]">
                No callback inquiries submitted yet. Inquiries sent from Help &amp; Contact appear here.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inquiries.map((inq) => {
                  const resolved = inq.status === 'Resolved';
                  return (
                    <div
                      key={inq.ticketId}
                      className="p-5 bg-white border border-[#E5E7EB] flex flex-col justify-between gap-4 text-xs"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-[#0F2942]">
                            {inq.ticketId}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                              resolved
                                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                                : 'bg-[#FFF7ED] border-[#FED7AA] text-[#9A3412]'
                            }`}
                          >
                            {resolved ? 'Resolved' : 'Open'}
                          </span>
                        </div>
                        <p className="font-bold text-sm text-[#111111]">{inq.topic}</p>
                        <p className="text-[#4B5563] leading-relaxed">{inq.message}</p>
                        <p className="text-[11px] text-[#6B7280] pt-1">
                          From: <strong className="text-[#111111]">{inq.name}</strong> • +91{' '}
                          {inq.phone}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleInquiryStatus && onToggleInquiryStatus(inq.ticketId)}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 border text-xs font-semibold uppercase tracking-wider transition-colors ${
                          resolved
                            ? 'bg-white border-[#E5E7EB] text-[#4B5563] hover:border-[#0F2942]'
                            : 'bg-[#0F2942] hover:bg-[#047857] text-white border-[#0F2942]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{resolved ? 'Reopen Inquiry' : 'Mark Resolved'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
