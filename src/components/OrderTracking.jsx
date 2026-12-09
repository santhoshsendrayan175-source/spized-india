import React, { useEffect, useState } from 'react';
import {
  Search,
  CheckCircle2,
  Scissors,
  Truck,
  Package,
  MapPin,
  Clock,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { formatINR } from '../utils/storage';
import { Wear3DThumbnail } from './Wear3DThumbnail';

const TRACKING_STAGES = [
  {
    title: 'Order Confirmed',
    subtitle: 'UPI payment verified & job sheet assigned at our production studio',
    icon: CheckCircle2,
  },
  {
    title: 'Sublimation Printing & Stitching',
    subtitle: 'CMYK heat-transfer print & flatlock seam assembly in progress',
    icon: Scissors,
  },
  {
    title: 'Quality Check & Dispatched',
    subtitle: 'GSM & print inspection passed; handed over to pan-India courier',
    icon: Truck,
  },
  {
    title: 'Delivered to Address',
    subtitle: 'Handed over at destination delivery address',
    icon: Package,
  },
];

export function OrderTracking({
  orders,
  selectedOrderId,
  onSelectOrderId,
  onAdvanceStage,
  onOpenInvoice,
  isOwner = false,
}) {
  const [searchInput, setSearchInput] = useState(selectedOrderId || '');
  const [notFoundMsg, setNotFoundMsg] = useState('');

  useEffect(() => {
    if (selectedOrderId) {
      setSearchInput(selectedOrderId);
      setNotFoundMsg('');
    }
  }, [selectedOrderId]);

  const activeOrder =
    orders.find((o) => o.orderId.toLowerCase() === (selectedOrderId || '').toLowerCase()) ||
    orders[0] ||
    null;

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchInput.trim().toLowerCase();
    if (!q) return;
    const match = orders.find((o) => o.orderId.toLowerCase() === q);
    if (match) {
      setNotFoundMsg('');
      onSelectOrderId(match.orderId);
    } else {
      setNotFoundMsg(`No order found matching "${searchInput.trim()}". Check your Order ID or pick from Recent Orders.`);
    }
  };

  return (
    <div>
      {/* Cohesive India Navy Page Header Band */}
      <div className="bg-[#0F2942] text-white border-b-4 border-[#EA580C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="inline-block px-2.5 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
              Custom Production &amp; Pan-India Courier
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
              Live Order Tracking
            </h1>
            <p className="text-sm text-white/80 mt-1">
              Enter your spized Order ID (e.g., SPZ-IND-4821) or select a recent order below.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex w-full md:w-96 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Order ID (e.g. SPZ-IND-4821)"
                className="w-full pl-9 pr-3 py-2.5 bg-white text-[#111111] border border-white/20 focus:outline-none text-xs sm:text-sm uppercase font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 sm:px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
            >
              Track
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">

      {notFoundMsg && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
          {notFoundMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Recent Orders List */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#111111]">
            Recent Orders ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="p-6 border border-[#E5E7EB] bg-[#F5F5F7] text-xs text-[#6B7280]">
              No orders placed yet. Customize a kit and complete UPI checkout to track it here.
            </div>
          ) : (
            <div className="space-y-2.5">
              {orders.map((order) => {
                const isSelected = activeOrder?.orderId === order.orderId;
                const stage = TRACKING_STAGES[order.stageIndex] || TRACKING_STAGES[0];
                return (
                  <button
                    key={order.orderId}
                    type="button"
                    onClick={() => onSelectOrderId(order.orderId)}
                    className={`w-full text-left p-4 border transition-colors ${
                      isSelected
                        ? 'border-[#111111] bg-[#F5F5F7]'
                        : 'border-[#E5E7EB] bg-white hover:border-[#111111]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#111111]">
                        {order.orderId}
                      </span>
                      <span className="text-xs font-bold text-[#111111]">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4B5563] mt-1">
                      {order.items.length} kit{order.items.length > 1 ? 's' : ''} •{' '}
                      {order.deliveryLocation?.city} ({order.deliveryLocation?.pincode})
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
                      <span className="text-[#111111]">{stage.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Active Order Timeline & Details */}
        <div className="lg:col-span-8">
          {activeOrder ? (
            <div className="border border-[#E5E7EB] bg-white p-4 sm:p-6 space-y-6 sm:space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                    Tracking Reference
                  </span>
                  <h2 className="font-display text-3xl font-extrabold text-[#111111] font-mono">
                    {activeOrder.orderId}
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      Placed on{' '}
                      {new Date(activeOrder.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      via {activeOrder.paymentMethod}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start">
                  {onOpenInvoice && (
                    <button
                      type="button"
                      onClick={() => onOpenInvoice(activeOrder)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#0F2942] bg-white hover:bg-[#0F2942] hover:text-white text-[#0F2942] text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>GST Invoice</span>
                    </button>
                  )}

                  {isOwner && activeOrder.stageIndex < TRACKING_STAGES.length - 1 && (
                    <button
                      type="button"
                      onClick={() => onAdvanceStage(activeOrder.orderId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#EA580C] bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                      title="Owner Logistics Control"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Advance Logistics Stage</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 4-Stage Logistics Timeline */}
              <div className="space-y-0">
                {TRACKING_STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  const completed = idx <= activeOrder.stageIndex;
                  const current = idx === activeOrder.stageIndex;
                  const isLast = idx === TRACKING_STAGES.length - 1;

                  return (
                    <div key={stage.title} className="relative flex gap-3 sm:gap-4 pb-6 sm:pb-7 last:pb-0">
                      {!isLast && (
                        <span
                          className={`absolute left-[17px] top-9 bottom-0 w-[2px] ${
                            idx < activeOrder.stageIndex ? 'bg-[#111111]' : 'bg-[#E5E7EB]'
                          }`}
                        />
                      )}
                      <div
                        className={`relative z-10 w-9 h-9 border flex items-center justify-center shrink-0 ${
                          completed
                            ? 'bg-[#111111] border-[#111111] text-white'
                            : 'bg-white border-[#E5E7EB] text-[#9CA3AF]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="pt-0.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`font-display text-base sm:text-lg font-bold uppercase tracking-wide ${
                              completed ? 'text-[#111111]' : 'text-[#9CA3AF]'
                            }`}
                          >
                            {stage.title}
                          </h3>
                          {current && (
                            <span className="px-2 py-0.5 bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-wider">
                              Current Stage
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs mt-0.5 ${
                            completed ? 'text-[#4B5563]' : 'text-[#9CA3AF]'
                          }`}
                        >
                          {stage.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery & Items Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-[#E5E7EB]">
                <div className="p-4 bg-[#F5F5F7] border border-[#E5E7EB] space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#111111]">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Delivery Address</span>
                    </div>
                  <p className="font-semibold text-[#111111]">{activeOrder.customerName}</p>
                  <p className="text-[#4B5563]">
                    {activeOrder.deliveryLocation?.area}, {activeOrder.deliveryLocation?.city} —{' '}
                    <strong>{activeOrder.deliveryLocation?.pincode}</strong>
                  </p>
                  <p className="text-[#6B7280]">Phone: +91 {activeOrder.customerPhone}</p>
                </div>

                <div className="p-4 bg-[#F5F5F7] border border-[#E5E7EB] space-y-1.5 text-xs">
                  <p className="font-semibold uppercase tracking-wider text-[#111111]">
                    Payment &amp; GST Summary
                  </p>
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Subtotal</span>
                    <span>{formatINR(activeOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#4B5563]">
                    <span>GST (12%)</span>
                    <span>{formatINR(activeOrder.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#111111] pt-1.5 border-t border-[#E5E7EB]">
                    <span>Total Paid ({activeOrder.paymentMethod})</span>
                    <span>{formatINR(activeOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Order Line Items */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                  Items in Shipment
                </p>
                {activeOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 bg-[#F5F5F7] border border-[#E5E7EB] shrink-0 flex items-center justify-center">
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
                          className="w-12 h-12"
                        />
                      </div>
                      <div>
                        <span className="font-semibold text-[#111111]">
                          {item.sportName} — {item.apparelType}
                        </span>
                        <span className="text-[#6B7280] ml-2">
                          {item.genderFit || 'Men'} • Size {item.size} × {item.quantity} pcs
                        </span>
                        {(item.teamName || item.playerName) && (
                          <span className="block text-[11px] text-[#6B7280]">
                            Print: {item.teamName || '—'} / {item.playerName || '—'} #
                            {item.jerseyNumber || '—'}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-bold text-[#111111]">
                      {formatINR(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
      </div>
    </div>
  );
}
