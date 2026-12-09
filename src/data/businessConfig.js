/**
 * Central Business Configuration — Edit ONE file to update phone, WhatsApp,
 * official email, studio hub address, GSTIN, UPI ID, and shipping rules site-wide.
 */
export const BUSINESS_INFO = {
  brandName: 'spized India',
  legalName: 'spized Sportswear India Pvt. Ltd.',
  cityHub: 'Pan-India Production Hub',
  factoryAddress: 'Plot 14, Apparel Sublimation Park, Bengaluru — 560068, India',
  workingHours: 'Mon–Sat, 9:30 AM – 7:00 PM IST',
  whatsappDigits: '919876543210',
  whatsappDisplay: '+91 98765 43210',
  phoneHref: 'tel:+919876543210',
  phoneDisplay: '+91 98765 43210',
  email: 'support@spized.in',
  gstin: '29AABCS1429B1Z5',
  hsn: '6109 / 6112',
  upiVpa: 'spized.india@icici',
  upiPayeeName: 'spized Sportswear',
  freeShippingThreshold: 2999,
  dispatchDays: '4–6 working days',
};

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${BUSINESS_INFO.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
