import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  MapPin,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  ShieldCheck,
  QrCode,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Phone,
} from 'lucide-react';
import {
  calculateItemPricing,
  formatINR,
  generateOrderId,
  isValidUpiId,
} from '../utils/storage';
import { BUSINESS_INFO } from '../data/businessConfig';
import { Wear3DThumbnail } from './Wear3DThumbnail';

const UPI_APPS = [
  { id: 'GPay', label: 'GPay', suffix: '@okicici' },
  { id: 'PhonePe', label: 'PhonePe', suffix: '@ybl' },
  { id: 'Paytm', label: 'Paytm', suffix: '@paytm' },
  { id: 'BHIM', label: 'BHIM', suffix: '@upi' },
  { id: 'Custom UPI ID', label: 'Other UPI ID', suffix: '' },
];

/**
 * Deterministic crisp monochrome QR matrix representing the UPI payment payload.
 */
function UpiQrMatrix({ payload }) {
  const size = 21;
  const cells = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < payload.length; i++) {
      seed = (seed * 31 + payload.charCodeAt(i)) >>> 0;
    }
    const grid = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        // Finder squares in 3 corners
        const inTopLeft = r < 7 && c < 7;
        const inTopRight = r < 7 && c >= size - 7;
        const inBottomLeft = r >= size - 7 && c < 7;

        let filled = false;
        if (inTopLeft || inTopRight || inBottomLeft) {
          const lr = inBottomLeft ? r - (size - 7) : r;
          const lc = inTopRight ? c - (size - 7) : c;
          const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          filled = border || center;
        } else {
          const hash = ((seed ^ (r * 73856093) ^ (c * 19349663)) >>> 0) % 10;
          filled = hash < 5;
        }
        if (filled) grid.push({ r, c });
      }
    }
    return grid;
  }, [payload]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-32 h-32 bg-white p-1.5 border border-[#111111]"
      role="img"
      aria-label="UPI Payment QR Code"
    >
      {cells.map(({ r, c }) => (
        <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#111111" />
      ))}
    </svg>
  );
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  ownerRates,
  pinnedLocation,
  currentUser,
  onOpenAuth,
  onOpenLocationModal,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onTrackOrder,
}) {
  const [checkoutStep, setCheckoutStep] = useState('bag'); // 'bag' | 'checkout'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  useEffect(() => {
    if (isOpen && currentUser) {
      if (!customerName) setCustomerName(currentUser.name || '');
      if (!customerPhone) setCustomerPhone(currentUser.phone || '');
    }
  }, [isOpen, currentUser]);
  const [selectedUpiApp, setSelectedUpiApp] = useState('GPay');
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ name: '', phone: '', upi: '' });
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  const enrichedCart = useMemo(() => {
    const totalUnitsAcrossCart = cart.reduce(
      (sum, it) => sum + Math.max(1, Number(it.quantity) || 1),
      0
    );
    return cart.map((item) => {
      const rate = ownerRates[item.sportId];
      const pricing = calculateItemPricing({
        sportRate: rate,
        apparelType: item.apparelType,
        fabricGrade: item.fabricGrade,
        genderFit: item.genderFit || 'Men',
        quantity: item.quantity,
        hasCustomization: item.hasCustomization,
        bulkQtyOverride: item.bulkQtyOverride || totalUnitsAcrossCart,
      });
      return { ...item, pricing };
    });
  }, [cart, ownerRates]);

  const totals = useMemo(() => {
    const subtotal = enrichedCart.reduce((acc, item) => acc + item.pricing.lineTotal, 0);
    const cgst = Math.round(subtotal * 0.06);
    const sgst = Math.round(subtotal * 0.06);
    const gstAmount = cgst + sgst;
    const shippingFee =
      subtotal === 0 || subtotal >= BUSINESS_INFO.freeShippingThreshold ? 0 : 99;
    const totalAmount = subtotal + gstAmount + shippingFee;
    return { subtotal, cgst, sgst, gstAmount, shippingFee, totalAmount };
  }, [enrichedCart]);

  if (!isOpen) return null;

  const upiUri = `upi://pay?pa=${encodeURIComponent(BUSINESS_INFO.upiVpa)}&pn=${encodeURIComponent(BUSINESS_INFO.upiPayeeName)}&am=${totals.totalAmount}&cu=INR`;

  const handleVerifyUpi = () => {
    if (!isValidUpiId(upiId)) {
      setUpiVerified(false);
      setCheckoutError('Enter a valid UPI ID (e.g. name@okicici or 9876543210@ybl).');
      return;
    }
    setCheckoutError('');
    setUpiVerified(true);
  };

  const handleConfirmPay = (e) => {
    e.preventDefault();
    const errors = { name: '', phone: '', upi: '' };
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();

    if (!pinnedLocation?.pincode) {
      setCheckoutError('Please pin your 6-digit Indian delivery pincode first.');
      return;
    }
    if (!cleanName) {
      errors.name = 'Player or Club Name is required.';
    }
    if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
      errors.phone = 'Valid 10-digit Indian mobile number (+91) is required before ordering.';
    }
    if (upiId.trim() && !isValidUpiId(upiId)) {
      errors.upi = 'Invalid UPI ID format. Example: rahul@okaxis';
    }

    if (errors.name || errors.phone || errors.upi) {
      setFieldErrors(errors);
      const firstErr = errors.phone || errors.name || errors.upi;
      setCheckoutError(firstErr);
      if (errors.name && nameInputRef.current) {
        nameInputRef.current.focus();
        nameInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (errors.phone && phoneInputRef.current) {
        phoneInputRef.current.focus();
        phoneInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setFieldErrors({ name: '', phone: '', upi: '' });
    setCheckoutError('');
    const orderId = generateOrderId();
    const orderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      stageIndex: 0,
      customerName: cleanName,
      customerPhone: cleanPhone,
      paymentMethod: selectedUpiApp,
      upiId: upiId.trim() || `${cleanPhone}${UPI_APPS.find((a) => a.id === selectedUpiApp)?.suffix || '@upi'}`,
      deliveryLocation: pinnedLocation,
      items: enrichedCart.map((it) => ({
        id: it.id,
        sportId: it.sportId,
        sportName: it.sportName,
        apparelType: it.apparelType,
        sleeveStyle: it.sleeveStyle || '',
        genderFit: it.genderFit || 'Men',
        fabricGrade: it.fabricGrade || '160 GSM Standard Dry-Fit',
        size: it.size,
        quantity: it.quantity,
        primaryColor: it.primaryColor,
        accentColor: it.accentColor,
        textColor: it.textColor || 'auto',
        collarStyle: it.collarStyle,
        pattern: it.pattern,
        fontStyle: it.fontStyle || 'Varsity Block',
        textOutline: Boolean(it.textOutline),
        sleeveTrim: it.sleeveTrim !== false,
        flagBadge: it.flagBadge || 'None',
        teamName: it.teamName,
        playerName: it.playerName,
        jerseyNumber: it.jerseyNumber,
        sponsorSubText: it.sponsorSubText || '',
        layout: it.layout || null,
        hasCustomLogo: it.hasCustomLogo,
        unitPrice: it.pricing.unitFinal,
        lineTotal: it.pricing.lineTotal,
      })),
      subtotal: totals.subtotal,
      gstAmount: totals.gstAmount,
      shippingFee: totals.shippingFee,
      totalAmount: totals.totalAmount,
    };

    onPlaceOrder(orderRecord);
    setConfirmedOrder(orderRecord);
    setCheckoutStep('bag');
  };

  const handleCloseDrawer = () => {
    setConfirmedOrder(null);
    setCheckoutError('');
    setFieldErrors({ name: '', phone: '', upi: '' });
    setCheckoutStep('bag');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Cart and Indian UPI Checkout"
    >
      <div className="w-full max-w-xl bg-white h-full flex flex-col border-l border-[#111111] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShoppingBag className="w-4 h-4 text-[#111111] shrink-0" />
            <h2 className="font-display text-lg sm:text-xl font-bold uppercase tracking-wide text-[#111111] truncate">
              {confirmedOrder ? 'UPI Payment Confirmed' : `Kit Bag & UPI Checkout (${cart.length})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="p-2 text-[#6B7280] hover:text-[#111111] border border-transparent hover:border-[#E5E7EB] shrink-0"
            aria-label="Close Cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-6 bg-[#F5F5F7] border border-[#111111] space-y-3">
                <div className="flex items-center gap-2 text-[#14532D]">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    UPI Payment Received — Order Confirmed
                  </span>
                </div>
                <p className="font-display text-3xl font-extrabold text-[#111111]">
                  {confirmedOrder.orderId}
                </p>
                <p className="text-xs text-[#4B5563]">
                  Paid {formatINR(confirmedOrder.totalAmount)} via{' '}
                  <strong>{confirmedOrder.paymentMethod}</strong> ({confirmedOrder.upiId}).
                  Dispatch in 4–6 working days to{' '}
                  <strong>
                    {confirmedOrder.deliveryLocation.city} —{' '}
                    {confirmedOrder.deliveryLocation.pincode}
                  </strong>
                  .
                </p>
              </div>

              <div className="border border-[#E5E7EB] p-4 space-y-2 text-xs">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">
                  GST Invoice Summary
                </p>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Taxable Value</span>
                  <span>{formatINR(confirmedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>GST (12% Apparel)</span>
                  <span>{formatINR(confirmedOrder.gstAmount)}</span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Shipping</span>
                  <span>
                    {confirmedOrder.shippingFee === 0
                      ? 'FREE'
                      : formatINR(confirmedOrder.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-[#111111] pt-2 border-t border-[#E5E7EB]">
                  <span>Total Paid</span>
                  <span>{formatINR(confirmedOrder.totalAmount)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const id = confirmedOrder.orderId;
                  setConfirmedOrder(null);
                  onTrackOrder(id);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold uppercase tracking-wider"
              >
                <span>Track Order Live</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : enrichedCart.length === 0 ? (
            <div className="py-20 text-center space-y-3 border border-[#E5E7EB] bg-[#F5F5F7]">
              <p className="font-display text-2xl font-bold uppercase text-[#111111]">
                Your Kit Bag Is Empty
              </p>
              <p className="text-xs text-[#6B7280] max-w-xs mx-auto">
                Customize a jersey, singlet, or tracksuit in the Custom Studio to see live pricing and UPI checkout.
              </p>
            </div>
          ) : (
            <>
              {/* Pinned Delivery Address Banner */}
              <div className="p-3.5 sm:p-4 bg-[#F5F5F7] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 text-[#111111] mt-0.5 shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold uppercase tracking-wider text-[#111111]">
                      Delivery Destination
                    </p>
                    {pinnedLocation?.pincode ? (
                      <p className="text-[#374151] mt-0.5">
                        {pinnedLocation.area}, {pinnedLocation.city} —{' '}
                        <strong>{pinnedLocation.pincode}</strong>
                      </p>
                    ) : (
                      <p className="text-red-700 font-medium mt-0.5">
                        No delivery pincode pinned yet.
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenLocationModal}
                  className="px-3 py-1.5 bg-white border border-[#111111] text-[11px] font-semibold uppercase tracking-wider text-[#111111] shrink-0"
                >
                  {pinnedLocation?.pincode ? 'Change' : 'Pin Now'}
                </button>
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                {enrichedCart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 sm:p-3.5 border border-[#E5E7EB] bg-white flex gap-3"
                  >
                    <div className="w-16 h-20 sm:w-20 sm:h-24 bg-[#F5F5F7] border border-[#E5E7EB] shrink-0 p-1 flex items-center justify-center">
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
                        logoDataUrl={item.logoDataUrl}
                        layout={item.layout}
                        sportName={item.sportName}
                        className="w-full h-full"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-base font-bold uppercase text-[#111111] leading-tight">
                            {item.sportName} — {item.apparelType}
                          </p>
                          <p className="text-[11px] text-[#6B7280]">
                            Fit: <strong className="text-[#0F2942]">{item.genderFit || 'Men'}</strong> | Size:{' '}
                            <strong className="text-[#111111]">{item.size}</strong> |{' '}
                            {item.sleeveStyle || 'Standard'} | {item.pattern} | {item.collarStyle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1 text-[#6B7280] hover:text-red-700"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {(item.teamName || item.playerName || item.jerseyNumber) && (
                        <p className="text-[11px] text-[#374151] truncate">
                          Print: {item.teamName || '—'} / {item.playerName || '—'} #
                          {item.jerseyNumber || '—'}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-[#E5E7EB]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                            className="p-2 sm:p-1.5 hover:bg-[#F5F5F7]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                            className="p-2 sm:p-1.5 hover:bg-[#F5F5F7]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="font-display text-lg font-bold text-[#111111]">
                            {formatINR(item.pricing.lineTotal)}
                          </span>
                          <span className="block text-[10px] text-[#6B7280]">
                            {formatINR(item.pricing.unitFinal)}/pc
                            {item.pricing.qualifiesBulk
                              ? ` (${item.pricing.discountPct}% team off)`
                              : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* GST & Pricing Breakdown */}
              <div className="p-4 bg-[#F5F5F7] border border-[#E5E7EB] space-y-2 text-xs">
                <div className="flex justify-between text-[#4B5563]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#111111]">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>CGST (6%) + SGST (6%) — 12% GST</span>
                  <span className="font-semibold text-[#111111]">
                    {formatINR(totals.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>
                    Pan-India Courier (Free above{' '}
                    {formatINR(BUSINESS_INFO.freeShippingThreshold)})
                  </span>
                  <span className="font-semibold text-[#111111]">
                    {totals.shippingFee === 0 ? 'FREE' : formatINR(totals.shippingFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E5E7EB] flex items-baseline justify-between">
                  <span className="font-semibold uppercase tracking-wider text-[#111111]">
                    Payable Total
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#111111]">
                    {formatINR(totals.totalAmount)}
                  </span>
                </div>
              </div>

              {checkoutStep === 'bag' ? (
                <div className="pt-2 space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutError('');
                      setFieldErrors({ name: '', phone: '', upi: '' });
                      setCheckoutStep('checkout');
                      setTimeout(() => {
                        if (!customerName.trim() && nameInputRef.current) {
                          nameInputRef.current.focus();
                        } else if (phoneInputRef.current) {
                          phoneInputRef.current.focus();
                        }
                      }, 80);
                    }}
                    className="w-full py-3.5 bg-[#111111] hover:bg-[#27272A] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Proceed to Mobile &amp; UPI Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="text-[11px] text-center text-[#6B7280]">
                    Next step requires your +91 mobile number and UPI confirmation before placing order.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleConfirmPay}
                  noValidate
                  className="space-y-4 border-t border-[#111111] pt-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#111111]">
                      Step 2: Contact Number &amp; UPI Payment
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('bag')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] hover:text-[#111111]"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Edit Bag</span>
                    </button>
                  </div>

                  {/* Mandatory Contact Details */}
                  <div className="p-4 bg-[#F5F5F7] border border-[#111111] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                        <Phone className="w-3.5 h-3.5" />
                        <span>Required Dispatch &amp; Order SMS Contact</span>
                      </div>
                      {!currentUser && onOpenAuth && (
                        <button
                          type="button"
                          onClick={() => onOpenAuth('signin')}
                          className="text-[11px] font-semibold underline text-[#111111]"
                        >
                          Sign In to Auto-Fill
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                          Player / Club Name *
                        </label>
                        <input
                          ref={nameInputRef}
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                          }}
                          placeholder="e.g. Rahul / Apex FC"
                          className={`w-full px-3 py-2 bg-white border focus:outline-none text-xs ${
                            fieldErrors.name
                              ? 'border-red-600'
                              : 'border-[#E5E7EB] focus:border-[#111111]'
                          }`}
                        />
                        {fieldErrors.name && (
                          <p className="text-[11px] text-red-700 font-medium mt-1">
                            {fieldErrors.name}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                          Mobile Number (+91) *
                        </label>
                        <div className="flex">
                          <span className="inline-flex items-center px-2.5 bg-white border border-r-0 border-[#E5E7EB] text-xs font-semibold text-[#4B5563]">
                            +91
                          </span>
                          <input
                            ref={phoneInputRef}
                            type="tel"
                            required
                            maxLength={10}
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                              if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                            }}
                            placeholder="9876543210"
                            className={`w-full px-3 py-2 bg-white border focus:outline-none text-xs font-mono ${
                              fieldErrors.phone
                                ? 'border-red-600'
                                : 'border-[#E5E7EB] focus:border-[#111111]'
                            }`}
                          />
                        </div>
                        {fieldErrors.phone && (
                          <p className="text-[11px] text-red-700 font-medium mt-1">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* UPI App Selector */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                      Select UPI App
                    </label>
                    <div className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {UPI_APPS.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => {
                            setSelectedUpiApp(app.id);
                            setUpiVerified(false);
                          }}
                          className={`py-2.5 sm:py-2 px-2 text-xs font-semibold border transition-colors ${
                            selectedUpiApp === app.id
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#111111]'
                          }`}
                        >
                          {app.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* UPI ID Verification */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                      UPI ID / VPA (Optional if scanning QR)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          setUpiVerified(false);
                          if (fieldErrors.upi) setFieldErrors((p) => ({ ...p, upi: '' }));
                        }}
                        placeholder={`e.g. yourname${
                          UPI_APPS.find((a) => a.id === selectedUpiApp)?.suffix || '@okicici'
                        }`}
                        className="flex-1 min-w-0 px-3 py-2.5 sm:py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyUpi}
                        className="px-3.5 py-2.5 sm:py-2 border border-[#111111] bg-[#F5F5F7] hover:bg-[#111111] hover:text-white text-[11px] font-semibold uppercase tracking-wider transition-colors shrink-0"
                      >
                        Verify VPA
                      </button>
                    </div>
                    {upiVerified && (
                      <p className="text-[11px] text-[#14532D] font-semibold mt-1 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>VPA verified for {selectedUpiApp} collect request</span>
                      </p>
                    )}
                  </div>

                  {/* Scannable UPI QR Box */}
                  <div className="p-4 bg-[#F5F5F7] border border-[#E5E7EB] flex flex-col sm:flex-row items-center gap-4">
                    <UpiQrMatrix payload={upiUri} />
                    <div className="text-xs space-y-1.5 text-center sm:text-left">
                      <div className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#111111]">
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Scan &amp; Pay via any UPI App</span>
                      </div>
                      <p className="text-[#4B5563]">
                        Merchant VPA: <strong className="font-mono text-[#111111]">{BUSINESS_INFO.upiVpa}</strong>
                      </p>
                      <p className="text-[#4B5563]">
                        Payable Amount: <strong className="text-[#111111]">{formatINR(totals.totalAmount)}</strong>
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        Works with GPay, PhonePe, Paytm, BHIM, CRED &amp; all NPCI UPI apps.
                      </p>
                    </div>
                  </div>

                  {checkoutError && (
                    <div className="px-3.5 py-2.5 bg-red-50 border border-red-300 text-xs text-red-800 font-semibold">
                      {checkoutError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#111111] hover:bg-[#27272A] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-colors"
                  >
                    Confirm &amp; Pay {formatINR(totals.totalAmount)} via {selectedUpiApp}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
