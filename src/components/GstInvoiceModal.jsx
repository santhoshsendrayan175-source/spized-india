import React from 'react';
import { X, Printer, ShieldCheck } from 'lucide-react';
import { formatINR } from '../utils/storage';
import { BUSINESS_INFO } from '../data/businessConfig';
import { SpizedWordmark } from './IndianFlagIcon';

export function GstInvoiceModal({ order, onClose }) {
  if (!order) return null;

  const cgst = Math.round((order.gstAmount || 0) / 2);
  const sgst = (order.gstAmount || 0) - cgst;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`GST Tax Invoice ${order.orderId}`}
    >
      <div className="w-full max-w-2xl bg-white border border-[#111111] shadow-2xl my-auto max-h-[92vh] flex flex-col">
        {/* Modal Action Bar (hidden when printing) */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0F2942] text-white flex flex-wrap items-center justify-between gap-2 shrink-0 print:hidden">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
            <span>GST Tax Invoice — {order.orderId}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold uppercase tracking-wider"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white border border-white/20"
              aria-label="Close Invoice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-4 sm:p-8 space-y-5 sm:space-y-6 text-xs text-[#111111] overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
            <div className="space-y-1.5">
              <SpizedWordmark />
              <p className="text-[11px] text-[#4B5563]">
                {BUSINESS_INFO.legalName} • {BUSINESS_INFO.factoryAddress}
              </p>
              <p className="text-[11px] font-mono text-[#111111]">
                GSTIN: <strong>{BUSINESS_INFO.gstin}</strong> • HSN: <strong>{BUSINESS_INFO.hsn}</strong>
              </p>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="font-display text-2xl font-extrabold uppercase text-[#0F2942]">
                TAX INVOICE
              </p>
              <p className="font-mono text-xs font-bold text-[#111111]">
                Invoice / Order: {order.orderId}
              </p>
              <p className="text-[11px] text-[#6B7280]">
                Date:{' '}
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] border border-[#E5E7EB] p-4">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                Billed &amp; Shipped To
              </p>
              <p className="font-bold text-sm text-[#111111]">{order.customerName}</p>
              <p className="text-[#4B5563]">
                {order.deliveryLocation?.area}, {order.deliveryLocation?.city} —{' '}
                <strong>{order.deliveryLocation?.pincode}</strong>
              </p>
              <p className="text-[#4B5563]">Mobile: +91 {order.customerPhone}</p>
            </div>

            <div className="space-y-1 sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                UPI Payment Details
              </p>
              <p className="font-semibold text-[#111111]">
                Paid via {order.paymentMethod}
              </p>
              <p className="font-mono text-[11px] text-[#4B5563]">{order.upiId}</p>
              <p className="text-[11px] font-semibold text-[#047857]">
                Status: Payment Settled (INR)
              </p>
            </div>
          </div>

          {/* Line Items */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#0F2942] text-[10px] font-bold uppercase tracking-wider text-[#4B5563]">
                  <th className="py-2 pr-3">Description &amp; Custom Specs</th>
                  <th className="py-2 px-2 text-center">Size</th>
                  <th className="py-2 px-2 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Unit Rate</th>
                  <th className="py-2 pl-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-[#E5E7EB]">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#111111]">
                        {item.sportName} — {item.apparelType}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {item.genderFit || 'Men'} Cut • {item.sleeveStyle || 'Standard'} •{' '}
                        {item.collarStyle} • {item.pattern}
                        {item.fabricGrade ? ` • ${item.fabricGrade}` : ''}
                      </p>
                      {(item.teamName || item.playerName || item.jerseyNumber) && (
                        <p className="text-[11px] text-[#374151]">
                          Print: {item.teamName || '—'} / {item.playerName || '—'} #
                          {item.jerseyNumber || '—'}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center font-semibold">{item.size}</td>
                    <td className="py-3 px-2 text-center font-semibold">{item.quantity}</td>
                    <td className="py-3 px-2 text-right">{formatINR(item.unitPrice)}</td>
                    <td className="py-3 pl-2 text-right font-bold">
                      {formatINR(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax Breakdown */}
          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-1.5 bg-[#F8FAFC] border border-[#E5E7EB] p-4">
              <div className="flex justify-between text-[#4B5563]">
                <span>Taxable Value</span>
                <span className="font-semibold text-[#111111]">
                  {formatINR(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>CGST (6%)</span>
                <span>{formatINR(cgst)}</span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>SGST (6%)</span>
                <span>{formatINR(sgst)}</span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Courier Shipping</span>
                <span>
                  {order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#0F2942] flex justify-between text-sm font-extrabold text-[#0F2942]">
                <span>Grand Total (INR)</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-[#6B7280] text-center pt-2 border-t border-[#E5E7EB]">
            Computer-generated Indian GST Tax Invoice • {BUSINESS_INFO.brandName} Custom Sportswear • {BUSINESS_INFO.email}
          </p>
        </div>
      </div>
    </div>
  );
}
