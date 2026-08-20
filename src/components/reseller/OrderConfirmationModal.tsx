import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Order } from '../../types';
import { formatOrderClipboardText } from '../../lib/parser';
import { formatBDT } from '../../lib/api';
import {
  CheckCircle2,
  Copy,
  Check,
  Share2,
  PlusCircle,
  Package,
  MapPin,
  Phone,
  User,
  Truck,
  Sparkles
} from 'lucide-react';

interface OrderConfirmationModalProps {
  order: Order | null;
  onCloseAndNewOrder: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  onCloseAndNewOrder
}) => {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (order) {
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [order]);

  if (!order) return null;

  const clipboardText = formatOrderClipboardText({
    orderId: order.orderId,
    resellerName: order.resellerName,
    customer: order.customer,
    products: order.products.map(p => ({
      name: p.name,
      qty: p.qty,
      unitPrice: p.unitPrice
    })),
    deliveryCharge: order.deliveryCharge,
    codAmount: order.codAmount,
    orderType: order.orderType,
    notes: order.notes
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(clipboardText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.warn('Failed to copy text:', e);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Order ${order.orderId} - Reseller Hub`,
          text: clipboardText
        });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      } catch (err) {
        handleCopy();
      }
    } else {
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(clipboardText)}`;
      window.open(waUrl, '_blank');
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return (
    <div id="order-confirmation-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div id="order-confirmation-card" className="w-full max-w-lg backdrop-blur-xl bg-white/95 border border-white/40 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-900 my-8">
        {/* Success Header */}
        <div className="text-center pb-3.5 border-b border-slate-100">
          <div className="w-12 h-12 mx-auto mb-2 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-sm">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-1">
            <Sparkles className="w-3 h-3" /> Order Successfully Recorded
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Order #{order.orderId}
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Placed on {new Date(order.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
        </div>

        {/* Order Details Body */}
        <div className="py-3.5 space-y-3 text-xs">
          {/* Customer info card */}
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-1.5">
            <div className="flex items-center justify-between text-slate-500 border-b border-slate-200/60 pb-1">
              <span className="font-semibold text-slate-700">Customer Details</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-slate-200/80 text-slate-700 uppercase">
                {order.orderType === 'direct' ? 'Direct' : 'Follow-up'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <div className="flex items-center gap-1.5 text-slate-800">
                <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="font-medium truncate">{order.customer.name}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-800">
                <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="font-mono font-medium">{order.customer.phone}</span>
              </div>
            </div>

            <div className="flex items-start gap-1.5 text-slate-600 pt-1 border-t border-slate-200/60">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <span>{order.customer.location}</span>
            </div>
          </div>

          {/* Product line items */}
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-1.5">
            <div className="flex items-center justify-between text-slate-500 border-b border-slate-200/60 pb-1">
              <span className="font-semibold text-slate-700">Products ({order.products.reduce((s, p) => s + p.qty, 0)} items)</span>
              <Package className="w-3.5 h-3.5 text-slate-400" />
            </div>

            <div className="space-y-1">
              {order.products.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="text-slate-800 font-medium">
                    {item.name} <span className="text-slate-400 font-mono">× {item.qty}</span>
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatBDT(item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-600">
              <span>Delivery Charge</span>
              <span className="font-mono font-medium text-blue-600">
                {order.deliveryCharge === 0 ? 'FREE' : formatBDT(order.deliveryCharge)}
              </span>
            </div>

            <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-sm font-bold text-slate-900">
              <span className="text-slate-700">Total COD Amount</span>
              <span className="font-mono text-blue-600 text-base font-extrabold">
                {formatBDT(order.codAmount)}
              </span>
            </div>
          </div>

          {/* Logistics & Profit Info */}
          <div className="flex items-center justify-between bg-blue-50/70 border border-blue-200/80 rounded-xl px-3 py-2 text-xs text-blue-900">
            <div className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-blue-600" />
              <span>Tracking: <strong className="font-mono text-slate-900">{order.trackingCode}</strong></span>
            </div>
            <span className="font-semibold text-slate-700">
              Est. Profit: <strong className="text-emerald-700">{formatBDT(order.profitBeforeAd)}</strong>
            </span>
          </div>
        </div>

        {/* Action Buttons: COPY ORDER, SHARE ORDER, NEW ORDER */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {/* COPY ORDER */}
            <button
              id="btn-copy-order"
              onClick={handleCopy}
              className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-blue-600 font-bold">COPIED!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>COPY ORDER</span>
                </>
              )}
            </button>

            {/* SHARE ORDER */}
            <button
              id="btn-share-order"
              onClick={handleShare}
              className="w-full py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors active:scale-95"
            >
              <Share2 className="w-3.5 h-3.5 text-blue-600" />
              <span>{shared ? 'SHARED!' : 'SHARE ORDER'}</span>
            </button>
          </div>

          {/* NEW ORDER */}
          <button
            id="btn-new-order"
            onClick={onCloseAndNewOrder}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>CREATE ANOTHER ORDER</span>
          </button>
        </div>
      </div>
    </div>
  );
};
