import {
  APPAREL_TYPES,
  BULK_DISCOUNT_MIN_QTY,
  FABRIC_GRADES,
  GENDER_FITS,
  buildDefaultOwnerRates,
} from '../data/sportsCatalog';

export const STORAGE_KEYS = {
  OWNER_RATES: 'spized_ind_owner_rates_v1',
  PINNED_LOCATION: 'spized_ind_pinned_location_v1',
  CART: 'spized_ind_cart_v1',
  ORDERS: 'spized_ind_orders_v1',
  INQUIRIES: 'spized_ind_inquiries_v1',
  SAVED_DESIGNS: 'spized_ind_saved_designs_v1',
  USERS: 'spized_ind_users_v1',
  SESSION: 'spized_ind_session_v1',
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatINR(amount) {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function isValidIndianPincode(pin) {
  return /^[1-9][0-9]{5}$/.test(String(pin || '').trim());
}

export function isValidUpiId(vpa) {
  return /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(String(vpa || '').trim());
}

export function calculateItemPricing({
  sportRate,
  apparelType,
  fabricGrade = '160 GSM Standard Dry-Fit',
  genderFit = 'Men',
  quantity,
  hasCustomization,
  bulkQtyOverride = null,
}) {
  const safeRate = sportRate || { basePrice: 649, printingCharge: 150, bulkDiscount: 15 };
  const apparelObj = APPAREL_TYPES.find((a) => a.id === apparelType) || APPAREL_TYPES[0];
  const fabricObj = FABRIC_GRADES.find((f) => f.id === fabricGrade) || FABRIC_GRADES[0];
  const fitObj = GENDER_FITS.find((g) => g.id === genderFit) || GENDER_FITS[0];
  const rawBase = Math.max(
    199,
    Number(safeRate.basePrice) + apparelObj.priceOffset + fabricObj.priceOffset + fitObj.priceOffset
  );
  const printing = hasCustomization ? Number(safeRate.printingCharge) : 0;
  const unitBeforeDiscount = rawBase + printing;
  const qty = Math.max(1, Number(quantity) || 1);
  const effectiveBulkQty = bulkQtyOverride !== null ? Number(bulkQtyOverride) : qty;
  const qualifiesBulk = effectiveBulkQty >= BULK_DISCOUNT_MIN_QTY;
  const discountPct = qualifiesBulk ? Number(safeRate.bulkDiscount) : 0;
  const unitDiscount = Math.round((unitBeforeDiscount * discountPct) / 100);
  const unitFinal = Math.max(179, unitBeforeDiscount - unitDiscount);
  const lineTotal = unitFinal * qty;

  return {
    rawBase,
    fabricOffset: fabricObj.priceOffset,
    fitOffset: fitObj.priceOffset,
    printing,
    unitBeforeDiscount,
    qualifiesBulk,
    discountPct,
    unitDiscount,
    unitFinal,
    lineTotal,
  };
}

export function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SPZ-IND-${num}`;
}

export function getInitialOrders() {
  const saved = loadFromStorage(STORAGE_KEYS.ORDERS, null);
  if (Array.isArray(saved) && saved.length > 0) return saved;

  const defaultRates = buildDefaultOwnerRates();
  const samplePricing = calculateItemPricing({
    sportRate: defaultRates.cricket,
    apparelType: 'Full Jersey Kit',
    quantity: 12,
    hasCustomization: true,
  });

  const subtotal = samplePricing.lineTotal;
  const gstAmount = Math.round(subtotal * 0.12);
  const totalAmount = subtotal + gstAmount;

  const sampleOrder = {
    orderId: 'SPZ-IND-4821',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    stageIndex: 1, // 0: Confirmed, 1: Sublimation Printing & Stitching, 2: QC & Dispatched, 3: Delivered
    customerName: 'Arjun Mehta',
    customerPhone: '9840112233',
    paymentMethod: 'GPay',
    upiId: 'arjun.m@okicici',
    deliveryLocation: {
      pincode: '560038',
      city: 'Bengaluru',
      area: 'Indiranagar, Karnataka',
    },
    items: [
      {
        id: 'sample-item-1',
        sportId: 'cricket',
        sportName: 'Cricket',
        apparelType: 'Full Jersey Kit',
        size: 'L',
        quantity: 12,
        primaryColor: '#0F2942',
        accentColor: '#E11D48',
        collarStyle: 'Mandarin Collar',
        pattern: 'V-Chevron',
        teamName: 'APEX STRIKERS',
        playerName: 'MEHTA',
        jerseyNumber: '07',
        hasCustomLogo: false,
        unitPrice: samplePricing.unitFinal,
        lineTotal: samplePricing.lineTotal,
      },
    ],
    subtotal,
    gstAmount,
    shippingFee: 0,
    totalAmount,
    isSample: true,
  };

  return [sampleOrder];
}

export function getMergedOwnerRates() {
  const defaults = buildDefaultOwnerRates();
  const saved = loadFromStorage(STORAGE_KEYS.OWNER_RATES, null);
  if (!saved || typeof saved !== 'object') return defaults;

  const merged = { ...defaults };
  for (const id of Object.keys(defaults)) {
    if (saved[id]) {
      merged[id] = {
        basePrice: Number(saved[id].basePrice) || defaults[id].basePrice,
        printingCharge: Number(saved[id].printingCharge) >= 0 ? Number(saved[id].printingCharge) : defaults[id].printingCharge,
        bulkDiscount: Number(saved[id].bulkDiscount) >= 0 ? Number(saved[id].bulkDiscount) : defaults[id].bulkDiscount,
      };
    }
  }
  return merged;
}
