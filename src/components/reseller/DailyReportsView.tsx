import React, { useState, useEffect, useId } from 'react';
import { User, DailyReport } from '../../types';
import { api, formatBDT } from '../../lib/api';
import {
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  FileText,
  Send,
  CheckCircle2,
  RefreshCw,
  Plus,
  BarChart3
} from 'lucide-react';

interface DailyReportsViewProps {
  currentUser: User;
}

export const DailyReportsView: React.FC<DailyReportsViewProps> = ({ currentUser }) => {
  const dateId = useId();
  const startId = useId();
  const endId = useId();
  const salesId = useId();
  const adSpendId = useId();
  const ordersCountId = useId();
  const notesId = useId();

  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form fields
  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('19:00');
  const [totalSales, setTotalSales] = useState<number>(0);
  const [totalAdSpend, setTotalAdSpend] = useState<number>(0);
  const [totalOrdersCount, setTotalOrdersCount] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await api.getDailyReports(currentUser.uid);
      setReports(data);

      // Auto calculate today's orders & sales for quick fill
      const ordersRes = await api.getOrders({ resellerId: currentUser.uid });
      const todayOrders = ordersRes.orders.filter(o => o.createdAt.startsWith(todayStr));
      const todaySalesSum = todayOrders.reduce((sum, o) => sum + o.codAmount, 0);
      setTotalOrdersCount(todayOrders.length);
      setTotalSales(todaySalesSum);
    } catch (e) {
      console.error('Failed to fetch daily reports:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [currentUser.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const newReport = await api.createDailyReport({
        resellerId: currentUser.uid,
        resellerName: currentUser.name,
        date,
        startTime,
        endTime,
        totalSales: Number(totalSales) || 0,
        totalAdSpend: Number(totalAdSpend) || 0,
        totalOrdersCount: Number(totalOrdersCount) || 0,
        notes: notes.trim()
      });

      setReports(prev => [newReport, ...prev]);
      setShowSubmitModal(false);
      setSuccessMessage('Daily Work Report submitted successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
      setNotes('');
    } catch (err: any) {
      alert(err.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="daily-reports-view" className="max-w-4xl mx-auto space-y-4 pb-24">
      {/* Header Banner */}
      <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span>Daily Shift & Work Reports</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log shift working hours, sales totals, and ad spend for admin verification.
          </p>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Today's Report</span>
        </button>
      </div>

      {successMessage && (
        <div className="backdrop-blur-md bg-blue-50/90 border border-blue-200 text-blue-900 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-blue-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Reports History */}
      <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
          <h3 className="font-semibold text-xs sm:text-sm text-slate-800">Your Submitted Work Reports</h3>
          <button
            onClick={fetchReports}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            <p className="text-xs">Loading shift records...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-semibold text-slate-700">No shift reports submitted yet</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Submit your first daily work report using the button above.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 text-xs space-y-2 hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-200/60 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">
                      {new Date(report.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 text-blue-600" />
                      {report.startTime} - {report.endTime}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Submitted: {new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 font-mono">
                  <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] text-slate-500 block font-sans">Orders Created</span>
                    <strong className="text-slate-900 text-xs sm:text-sm">{report.totalOrdersCount}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] text-slate-500 block font-sans">Total Sales</span>
                    <strong className="text-blue-600 text-xs sm:text-sm">{formatBDT(report.totalSales)}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] text-slate-500 block font-sans">Ad Spend</span>
                    <strong className="text-amber-700 text-xs sm:text-sm">{formatBDT(report.totalAdSpend)}</strong>
                  </div>
                </div>

                {report.notes && (
                  <p className="text-slate-700 bg-white p-2 rounded-lg text-[11px] leading-relaxed border border-slate-200/80">
                    <strong className="text-slate-500">Notes:</strong> {report.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submission Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md backdrop-blur-xl bg-white/95 border border-white/40 rounded-2xl p-5 text-slate-900 shadow-2xl space-y-3.5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-bold text-xs sm:text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Submit Daily Shift Report</span>
              </h3>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label htmlFor={dateId} className="block font-semibold text-slate-700 mb-1">Report Date</label>
                <input
                  id={dateId}
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3 py-1.5 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor={startId} className="block font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    id={startId}
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3 py-1.5 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor={endId} className="block font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    id={endId}
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3 py-1.5 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor={ordersCountId} className="block font-semibold text-slate-700 mb-1">Orders</label>
                  <input
                    id={ordersCountId}
                    type="number"
                    min={0}
                    value={totalOrdersCount}
                    onChange={(e) => setTotalOrdersCount(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-2 py-1.5 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor={salesId} className="block font-semibold text-slate-700 mb-1">Sales (৳)</label>
                  <input
                    id={salesId}
                    type="number"
                    min={0}
                    value={totalSales}
                    onChange={(e) => setTotalSales(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-2 py-1.5 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor={adSpendId} className="block font-semibold text-slate-700 mb-1">Ad Spend (৳)</label>
                  <input
                    id={adSpendId}
                    type="number"
                    min={0}
                    value={totalAdSpend}
                    onChange={(e) => setTotalAdSpend(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-2 py-1.5 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={notesId} className="block font-semibold text-slate-700 mb-1">
                  Shift Notes & Handled Queries
                </label>
                <textarea
                  id={notesId}
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Inquiries on Messenger, confirmed 4 carts."
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl p-2.5 text-slate-900 placeholder-slate-400"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold text-white text-xs flex items-center gap-1 shadow-sm"
                >
                  {submitting ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                  <span>Submit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
