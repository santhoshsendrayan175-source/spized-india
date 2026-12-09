import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Phone,
  Mail,
  CheckCircle2,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { GENDER_FITS, INDIAN_SIZE_CHARTS_BY_FIT } from '../data/sportsCatalog';
import { BUSINESS_INFO, buildWhatsAppUrl } from '../data/businessConfig';

const FAQS = [
  {
    id: 'size-chart',
    question: 'Indian Size Chart & Men / Women / Kids Fit Guide',
    answer:
      "All spized kits follow Indian athletic chest sizing across Men's (XS–3XL), Women's contoured fit (XS–XXL), and Kids / Junior academy sizes (26–34). Use the interactive tabs below or our Height/Weight Size Finder inside 3D Studio.",
  },
  {
    id: 'bulk-orders',
    question: 'Bulk Team Orders, Roster Sheets & GST Invoicing',
    answer:
      `Orders of 10 or more units for any single sport automatically unlock the team bulk discount (12%–20% depending on sport). Schools, colleges, and corporate clubs receive a 12% GST tax invoice with HSN ${BUSINESS_INFO.hsn} breakdown.`,
  },
  {
    id: 'wash-care',
    question: 'Fabric GSM & Sublimation Print Wash Care',
    answer:
      'Our 130–260 GSM Dry-Fit Polyester and Lycra garments use permanent CMYK dye-sublimation — ink bonds into the yarn so numbers and crests never crack or peel. Machine wash cold inside-out, mild detergent, line dry in shade, and do not iron directly on prints.',
  },
  {
    id: 'delivery-timelines',
    question: 'Production & Pan-India Delivery Timelines',
    answer:
      `Every customized order is printed, cut, and stitched to order at our ${BUSINESS_INFO.cityHub} facility and dispatches in ${BUSINESS_INFO.dispatchDays}. Metro cities (Bengaluru, Chennai, Mumbai, Delhi, Hyderabad) deliver in 2–3 days post-dispatch; Tier-2/3 pincodes deliver in 4–5 days.`,
  },
  {
    id: 'reprint-guarantee',
    question: 'Defect Reprint Guarantee, Amendments & Cancellation Policy',
    answer:
      'Every custom garment undergoes a 3-point QC check before dispatch. In the rare case of a wrong player name, spelling error by us, or stitching defect, report within 48 hours of delivery with photos for a 100% free priority reprint & replacement. Minor size/name edits are free within 2 hours of ordering before sublimation printing begins.',
  },
  {
    id: 'artwork-samples',
    question: 'Team Crest Artwork Guidelines & Sample Kits',
    answer:
      'For ultra-sharp club badges and sponsor prints, upload high-res transparent PNG (min 1000px) or SVG directly inside 3D Studio, or send CDR/AI/PDF vector files via WhatsApp after placing your order. Academies ordering 25+ kits can also request blank sizing sample packs across M/L/XL.',
  },
];

async function postToNetlifyForm(payload) {
  try {
    const body = new URLSearchParams({
      'form-name': 'spized-callback',
      'bot-field': '',
      ...payload,
    }).toString();
    await fetch('/__forms.html', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
  } catch {
    // Graceful fallback when running locally outside Netlify Forms runtime
  }
}

export function HelpSupport({ onSubmitInquiry }) {
  const [openFaq, setOpenFaq] = useState('size-chart');
  const [helpFitTab, setHelpFitTab] = useState('Men');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Bulk Team Quote (10+ Kits)');
  const [message, setMessage] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter your name or club name.');
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(phone.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!message.trim()) {
      setFormError('Please describe your requirement.');
      return;
    }
    setFormError('');
    setSubmitting(true);
    const ticketId = `SUP-${Math.floor(1000 + Math.random() * 9000)}`;
    const inquiry = {
      ticketId,
      name: name.trim(),
      phone: phone.trim(),
      topic,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    await postToNetlifyForm(inquiry);
    onSubmitInquiry(inquiry);
    setSubmitting(false);
    setSubmittedTicket(inquiry);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div>
      {/* Cohesive India Navy Support Header Band */}
      <div className="bg-[#0F2942] text-white border-b-4 border-[#EA580C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <span className="inline-block px-2.5 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
            Customer &amp; Team Desk
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
            Help &amp; Contact — {BUSINESS_INFO.brandName}
          </h1>
          <p className="text-sm text-white/80 mt-1 max-w-2xl">
            Sizing guidance, bulk school/club quotations, wash care instructions, reprint assurance, and direct {BUSINESS_INFO.cityHub} production desk support.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Clickable Direct Contact Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href={buildWhatsAppUrl(
              `Hi ${BUSINESS_INFO.brandName}, I need help with a custom sportswear order.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 bg-[#0F2942] text-white flex items-start justify-between gap-3 hover:bg-[#EA580C] transition-colors"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Team Desk</span>
              </div>
              <p className="font-display text-2xl font-bold mt-2">
                {BUSINESS_INFO.whatsappDisplay}
              </p>
              <p className="text-xs text-white/75 mt-1">
                Share team rosters &amp; vector logos directly
              </p>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0 mt-1" />
          </a>

          <a
            href={BUSINESS_INFO.phoneHref}
            className="p-5 bg-[#F5F5F7] border border-[#E5E7EB] hover:border-[#0F2942] transition-colors flex items-start justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#111111]">
                <Phone className="w-4 h-4 text-[#EA580C]" />
                <span>Production Callback Line</span>
              </div>
              <p className="font-display text-2xl font-bold text-[#111111] mt-2">
                {BUSINESS_INFO.phoneDisplay}
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                {BUSINESS_INFO.workingHours} ({BUSINESS_INFO.cityHub})
              </p>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0 mt-1 text-[#6B7280]" />
          </a>

          <a
            href={`mailto:${BUSINESS_INFO.email}?subject=Teamwear%20Quote%20%2F%20GST%20Inquiry`}
            className="p-5 bg-[#F5F5F7] border border-[#E5E7EB] hover:border-[#0F2942] transition-colors flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#111111]">
                <Mail className="w-4 h-4 text-[#EA580C]" />
                <span>Official Email &amp; GST Billing</span>
              </div>
              <p className="font-display text-xl sm:text-2xl font-bold text-[#111111] mt-2 break-all">
                {BUSINESS_INFO.email}
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                Send school POs &amp; GSTIN details for invoicing
              </p>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0 mt-1 text-[#6B7280]" />
          </a>
        </div>

        {/* Registered Manufacturing Unit & Trust Strip */}
        <div className="p-4 sm:p-5 bg-white border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold uppercase tracking-wider text-[#0F2942]">
                Production &amp; Dispatch Hub
              </p>
              <p className="text-[#4B5563] mt-0.5">{BUSINESS_INFO.factoryAddress}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold uppercase tracking-wider text-[#0F2942]">
                GST Registered Manufacturer
              </p>
              <p className="text-[#4B5563] mt-0.5 font-mono">
                GSTIN: {BUSINESS_INFO.gstin} • HSN: {BUSINESS_INFO.hsn}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#0F2942] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold uppercase tracking-wider text-[#0F2942]">
                SLA &amp; Defect Reprint Assurance
              </p>
              <p className="text-[#4B5563] mt-0.5">
                {BUSINESS_INFO.dispatchDays} dispatch • 48-hr free defect reprint guarantee
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: FAQs + Indian Size Chart */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                Frequently Asked Questions
              </h2>
              <div className="border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
                {FAQS.map((faq) => {
                  const isOpen = openFaq === faq.id;
                  return (
                    <div key={faq.id} className="bg-white">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? '' : faq.id)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F5F5F7]"
                      >
                        <span className="text-sm font-semibold text-[#111111]">
                          {faq.question}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#111111] shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#6B7280] shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Embedded Indian Size Chart */}
            <div className="border border-[#E5E7EB] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold uppercase text-[#111111]">
                  Indian Size Chart ({helpFitTab})
                </h3>
                <div className="flex gap-1.5">
                  {GENDER_FITS.map((gf) => (
                    <button
                      key={gf.id}
                      type="button"
                      onClick={() => setHelpFitTab(gf.id)}
                      className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider border ${
                        helpFitTab === gf.id
                          ? 'bg-[#0F2942] text-white border-[#0F2942]'
                          : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#0F2942]'
                      }`}
                    >
                      {gf.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#111111] text-[11px] uppercase tracking-wider text-[#6B7280]">
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 pr-4">
                        {helpFitTab === 'Women' ? 'Bust / Chest (In)' : 'Chest (Inches)'}
                      </th>
                      <th className="py-2 pr-4">Chest (Cm)</th>
                      <th className="py-2 pr-4">Length</th>
                      <th className="py-2">Recommended Fit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(INDIAN_SIZE_CHARTS_BY_FIT[helpFitTab] || INDIAN_SIZE_CHARTS_BY_FIT.Men).map((row) => (
                      <tr key={row.size} className="border-b border-[#E5E7EB] last:border-b-0">
                        <td className="py-2.5 pr-4 font-bold text-[#111111]">{row.size}</td>
                        <td className="py-2.5 pr-4">{row.chestIn}</td>
                        <td className="py-2.5 pr-4">{row.chestCm}</td>
                        <td className="py-2.5 pr-4">{row.lengthIn}</td>
                        <td className="py-2.5 text-[#6B7280]">{row.fit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right: Netlify-Connected Callback / Inquiry Form */}
          <div className="lg:col-span-5">
            <div className="border border-[#111111] bg-white p-6 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                  Request Callback / Team Quote
                </h2>
                <p className="text-xs text-[#6B7280] mt-1">
                  Need custom roster sizing or college tournament pricing? Our specialist will call back within 2 business hours.
                </p>
              </div>

              {submittedTicket && (
                <div className="p-4 bg-[#F5F5F7] border-l-4 border-[#047857] text-xs space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#111111]">
                    <CheckCircle2 className="w-4 h-4 text-[#047857]" />
                    <span>Callback Request Logged ({submittedTicket.ticketId})</span>
                  </div>
                  <p className="text-[#4B5563]">
                    Our {BUSINESS_INFO.cityHub} support desk has received your inquiry for{' '}
                    <strong>+91 {submittedTicket.phone}</strong>.
                  </p>
                  <a
                    href={buildWhatsAppUrl(
                      `Hi ${BUSINESS_INFO.brandName}, Ticket ${submittedTicket.ticketId}: ${submittedTicket.name} (${submittedTicket.topic}) - ${submittedTicket.message}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0F2942] hover:bg-[#EA580C] text-white text-[11px] font-bold uppercase tracking-wider transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Fast-Track via WhatsApp</span>
                  </a>
                </div>
              )}

              {formError && (
                <div className="px-3.5 py-2.5 bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                  {formError}
                </div>
              )}

              <form
                name="spized-callback"
                method="POST"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <input type="hidden" name="form-name" value="spized-callback" />
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                    Your Name / Academy *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Coach Rahul / Apex Club"
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                    Mobile Number (+91) *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit Indian mobile"
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                    Inquiry Topic
                  </label>
                  <select
                    name="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm bg-white"
                  >
                    <option>Bulk Team Quote (10+ Kits)</option>
                    <option>Indian Size &amp; GSM Sample Request</option>
                    <option>Order Status / Pincode Delivery</option>
                    <option>GST Invoice &amp; UPI Payment Support</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                    Requirement Details *
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Mention sport, quantity, and target tournament date..."
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#0F2942] hover:bg-[#EA580C] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  {submitting ? 'Submitting Request...' : 'Submit Callback Request'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
