import React, { useState } from 'react';
import { HelpCircle, X, MessageSquare, ArrowRight, CheckCircle2, Phone } from 'lucide-react';
import { BUSINESS_INFO, buildWhatsAppUrl } from '../data/businessConfig';

export function SupportDrawer({ isStudioPage = false, onNavigateHelp, onSubmitInquiry }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const handleQuickCallback = async (e) => {
    e.preventDefault();
    if (!/^[6-9][0-9]{9}$/.test(phone.trim())) return;
    const ticketId = `SUP-${Math.floor(1000 + Math.random() * 9000)}`;
    const inquiry = {
      ticketId,
      name: 'Quick Drawer User',
      phone: phone.trim(),
      topic: 'Quick Support Callback',
      message: note.trim() || 'Requested callback from floating support drawer.',
      createdAt: new Date().toISOString(),
    };
    try {
      await fetch('/__forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          'form-name': 'spized-callback',
          'bot-field': '',
          ...inquiry,
        }).toString(),
      });
    } catch {
      // Offline / local dev fallback
    }
    onSubmitInquiry(inquiry);
    setSent(true);
    setPhone('');
    setNote('');
    setTimeout(() => setSent(false), 3500);
  };

  return (
    <>
      {/* Floating Monochrome Trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`fixed right-3 sm:right-5 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 bg-[#111111] hover:bg-[#27272A] text-white border border-white/15 shadow-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
          isStudioPage
            ? 'bottom-[74px] lg:bottom-5'
            : 'bottom-4 sm:bottom-5'
        }`}
        aria-label="Open Help Us Support Drawer"
      >
        <HelpCircle className="w-4 h-4" />
        <span>Help Us</span>
      </button>

      {/* Slide-over Quick Support Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Help and Support"
        >
          <div className="w-full max-w-sm bg-white h-full border-l border-[#111111] flex flex-col">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#111111]" />
                <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#111111]">
                  spized Quick Support
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-[#6B7280] hover:text-[#111111]"
                aria-label="Close Support Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-5 text-xs">
              <div className="p-4 bg-[#F5F5F7] border border-[#E5E7EB] space-y-2.5">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">
                  Instant Team Help
                </p>
                <p className="text-[#4B5563]">
                  Dispatch in {BUSINESS_INFO.dispatchDays} across India. 10+ unit team orders qualify for instant bulk discounts and GST invoicing.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={buildWhatsAppUrl(
                      `Hi ${BUSINESS_INFO.brandName}, I have a question about custom kits.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0F2942] hover:bg-[#EA580C] text-white font-semibold uppercase tracking-wider transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#111111] bg-white hover:bg-[#111111] hover:text-white text-[#111111] font-semibold uppercase tracking-wider transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Desk</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">
                  Quick Wash &amp; Size Tips
                </p>
                <ul className="space-y-1.5 text-[#4B5563] list-disc pl-4">
                  <li>Cold machine wash only; never iron sublimation prints.</li>
                  <li>Men&apos;s (XS–3XL), Women&apos;s (XS–XXL) &amp; Kids&apos; (26–34) Indian athletic fits.</li>
                  <li>All UPI apps supported: GPay, PhonePe, Paytm, BHIM.</li>
                  <li>48-hour free defect reprint guarantee on custom kits.</li>
                </ul>
              </div>

              <form onSubmit={handleQuickCallback} className="space-y-3 pt-4 border-t border-[#E5E7EB]">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">
                  Request Instant Callback
                </p>
                {sent && (
                  <div className="p-2.5 bg-[#F5F5F7] border-l-2 border-[#047857] flex items-center gap-1.5 text-[#111111] font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#047857]" />
                    <span>Callback scheduled! We will call you shortly.</span>
                  </div>
                )}
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit Indian mobile"
                  className="w-full px-3 py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none"
                  required
                />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Sport / query (optional)"
                  className="w-full px-3 py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#111111] hover:bg-[#27272A] text-white font-semibold uppercase tracking-wider"
                >
                  Call Me Back
                </button>
              </form>
            </div>

            <div className="p-4 border-t border-[#E5E7EB] bg-[#F5F5F7]">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onNavigateHelp();
                }}
                className="w-full flex items-center justify-between px-3 py-2 bg-white border border-[#111111] text-xs font-semibold uppercase tracking-wider text-[#111111]"
              >
                <span>Open Full Help &amp; Size Chart</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
