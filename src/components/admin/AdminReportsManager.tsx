import React, { useState, useEffect } from 'react';
import { DailyReport } from '../../types';
import { api, formatBDT } from '../../lib/api';
import {
  FileText,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Search,
  User
} from 'lucide-react';

export const AdminReportsManager: React.FC = () => {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await api.getDailyReports();
      setReports(data);
    } catch (e) {
      console.error('Error fetching admin reports:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredReports = reports.filter(r =>
    r.resellerName.toLowerCase().includes(search.toLowerCase()) ||
    r.date.includes(search) ||
    (r.notes && r.notes.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div id="admin-reports-manager" className="space-y-5 pb-16">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <span>Reseller Daily Shift & Work Reports Audit</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Audit daily logs submitted by resellers including active shift hours, daily orders count, and claimed marketing budget.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 transition-colors self-start sm:self-auto border border-gray-200"
          title="Refresh Reports"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Search Filter Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs flex items-center gap-2">
        <Search className="w-4 h-4 text-gray-400 ml-2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter reports by reseller name, date, or notes..."
          className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-gray-900 placeholder-gray-400"
        />
      </div>

      {/* Reports List */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs">
        {loading ? (
          <div className="py-12 text-center text-gray-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
            <p className="text-xs">Loading shift reports audit logs...</p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <Calendar className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <h4 className="font-bold text-gray-900 text-sm">No Shift Reports Found</h4>
            <p className="text-xs text-gray-500 mt-1">
              {search ? 'Try clearing your search filter.' : 'Resellers will appear here once they submit shift logs.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredReports.map((r) => (
              <div
                key={r.id}
                className="bg-gray-50/70 border border-gray-200 rounded-xl p-4 text-xs space-y-2.5 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-gray-200/80 pb-2">
                  <div>
                    <span className="font-bold text-gray-900 text-sm">{r.resellerName}</span>
                    <span className="text-[11px] text-gray-500 block font-mono">
                      {new Date(r.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-600" />
                    {r.startTime} - {r.endTime}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 py-1 font-mono text-center">
                  <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-2xs">
                    <span className="text-[10px] text-gray-500 block font-sans">Orders</span>
                    <strong className="text-gray-900 text-sm">{r.totalOrdersCount}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-2xs">
                    <span className="text-[10px] text-gray-500 block font-sans">Sales</span>
                    <strong className="text-emerald-700 text-sm">{formatBDT(r.totalSales)}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-2xs">
                    <span className="text-[10px] text-gray-500 block font-sans">Ad Spend</span>
                    <strong className="text-amber-700 text-sm">{formatBDT(r.totalAdSpend)}</strong>
                  </div>
                </div>

                {r.notes && (
                  <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-[11px] text-gray-700">
                    <span className="text-gray-500 font-semibold block mb-0.5">Shift Notes:</span>
                    {r.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
