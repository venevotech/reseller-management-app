import React, { useState, useId } from 'react';
import { api } from '../../lib/api';
import { CourierFraudResult } from '../../types';
import { normalizeBDPhone, isValidBDPhone } from '../../lib/parser';
import {
  Truck,
  ShieldCheck,
  ShieldAlert,
  Search,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface CourierScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CourierScannerModal: React.FC<CourierScannerModalProps> = ({
  isOpen,
  onClose
}) => {
  const phoneScanId = useId();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CourierFraudResult | null>(null);

  if (!isOpen) return null;

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeBDPhone(phone);
    if (!isValidBDPhone(clean)) {
      alert('Please enter a valid 11-digit Bangladesh phone number starting with 01');
      return;
    }

    setLoading(true);
    try {
      const res = await api.checkCourierFraud(clean);
      setResult(res);
    } catch (e: any) {
      alert(e.message || 'Courier API lookup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 text-gray-900 shadow-xl space-y-4 animate-in fade-in">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-gray-900">
                Steadfast Courier Fraud & Return Intelligence
              </h3>
              <p className="text-xs text-gray-500">Check customer delivery history and risk score</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleScan} className="flex gap-2">
          <label htmlFor={phoneScanId} className="sr-only">Enter 11-digit phone number</label>
          <input
            id={phoneScanId}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter customer 11-digit phone (017...)"
            className="flex-1 bg-gray-50 border border-gray-200 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-gray-900 font-mono placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Check Risk</span>
          </button>
        </form>

        {result && (
          <div
            className={`rounded-xl p-4 text-xs border space-y-3 ${
              result.riskLevel === 'LOW'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : result.riskLevel === 'MEDIUM'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                {result.riskLevel === 'LOW' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                )}
                <span>Courier Risk Level: {result.riskLevel}</span>
              </div>
              <span className="font-mono font-bold text-sm bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-gray-900 shadow-2xs">
                {result.successRate}% Success Rate
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-white p-3 rounded-xl font-mono border border-gray-200 shadow-2xs">
              <div>
                <span className="text-[10px] text-gray-500 block font-sans">Total Parcels</span>
                <strong className="text-gray-900 text-base">{result.totalOrders}</strong>
              </div>
              <div>
                <span className="text-[10px] text-emerald-700 block font-sans">Delivered</span>
                <strong className="text-emerald-700 text-base">{result.deliveredOrders}</strong>
              </div>
              <div>
                <span className="text-[10px] text-rose-700 block font-sans">Returned</span>
                <strong className="text-rose-700 text-base">{result.returnedOrders}</strong>
              </div>
            </div>

            <p className="text-gray-700 leading-relaxed text-xs">
              {result.message}
            </p>
          </div>
        )}

        <div className="pt-2 border-t border-gray-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 border border-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
