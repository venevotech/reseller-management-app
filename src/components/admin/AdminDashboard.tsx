import React, { useState, useEffect } from 'react';
import { DashboardStats, Order, Product, User, AdSpend } from '../../types';
import { api, formatBDT } from '../../lib/api';
import {
  DollarSign,
  TrendingUp,
  Package,
  ShoppingBag,
  UserCheck,
  Sparkles,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Info,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateTab }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (e) {
      console.error('Error fetching admin dashboard stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="py-24 text-center text-gray-400">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-600" />
        <p className="text-sm">Calculating real-time financial stats & profit formulas...</p>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-container" className="space-y-6 pb-16">
      {/* Financial Formula Info Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 text-xs text-gray-700 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-gray-900 text-xs sm:text-sm">
              Strict Mathematical Financial Model (Zero Double Counting)
            </h4>
            <p className="text-gray-600 mt-1 text-[11px] sm:text-xs leading-relaxed">
              <strong className="text-indigo-700">Order Profit Before Ad Cost</strong> = Total Product Revenue - Total Product Cost - Total Packaging Cost - Delivery Cost
              <br />
              <strong className="text-indigo-700">Reseller Estimated Profit</strong> = Total Order Profit Before Ad Cost - Reseller Daily Ad Spend
              <br />
              <strong className="text-emerald-700">Total Estimated Profit</strong> = Sum of All Reseller Estimated Profits
            </p>
          </div>
        </div>
      </div>

      {/* HERO METRIC: TOTAL ESTIMATED PROFIT (MOST PROMINENT) */}
      <div className="relative overflow-hidden bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 text-gray-900 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Core Profitability Indicator</span>
            </div>
            <h1 className="text-gray-500 text-xs sm:text-sm font-semibold uppercase tracking-wider">
              Total Estimated Net Profit (After Reseller Ad Spend)
            </h1>
            <div className="flex items-baseline gap-3 mt-1.5">
              <span className="text-3xl sm:text-5xl font-extrabold font-mono text-emerald-600 tracking-tight">
                {formatBDT(stats.totalEstimatedProfit)}
              </span>
              <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-lg border border-gray-200">
                {stats.totalOrders} Orders
              </span>
            </div>
            <p className="text-xs text-gray-600 mt-2 max-w-xl">
              Gross Order Profit before ad cost is <strong className="text-gray-900">{formatBDT(stats.orderProfitBeforeAdTotal)}</strong> minus total logged ad spend of <strong className="text-amber-700">{formatBDT(stats.totalAdSpend)}</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs font-mono">
            <div>
              <span className="text-gray-500 text-[10px] block">Total Product Cost</span>
              <strong className="text-gray-900 text-sm">{formatBDT(stats.totalProductCost)}</strong>
            </div>
            <div>
              <span className="text-gray-500 text-[10px] block">Total Packaging</span>
              <strong className="text-gray-900 text-sm">{formatBDT(stats.totalPackagingCost)}</strong>
            </div>
            <div>
              <span className="text-gray-500 text-[10px] block">Total Delivery Fees</span>
              <strong className="text-gray-900 text-sm">{formatBDT(stats.totalDeliveryCost)}</strong>
            </div>
            <div>
              <span className="text-gray-500 text-[10px] block">Total Ad Spend</span>
              <strong className="text-amber-600 text-sm">{formatBDT(stats.totalAdSpend)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* METRIC GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 text-gray-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span className="font-semibold">Total Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-xl sm:text-2xl font-bold font-mono text-gray-900 block">
            {formatBDT(stats.totalRevenue)}
          </span>
          <p className="text-[10px] text-gray-500 mt-1">Sum of Product Sales</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 text-gray-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span className="font-semibold">Total Ad Spend</span>
            <Sparkles className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-xl sm:text-2xl font-bold font-mono text-amber-600 block">
            {formatBDT(stats.totalAdSpend)}
          </span>
          <p className="text-[10px] text-gray-500 mt-1">Logged marketing budget</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 text-gray-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span className="font-semibold">Order Volume</span>
            <Package className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-xl sm:text-2xl font-bold font-mono text-gray-900 block">
            {stats.totalOrders}
          </span>
          <p className="text-[10px] text-emerald-600 font-medium mt-1">
            {stats.deliveredOrdersCount} Delivered • {stats.returnedOrdersCount} Returned
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 text-gray-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span className="font-semibold">Direct vs Follow-up</span>
            <PieChart className="w-4 h-4 text-teal-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold font-mono text-teal-700">
              {stats.directOrdersCount} Direct
            </span>
            <span className="text-xs text-gray-500 font-mono">
              / {stats.followupOrdersCount} Follow-up
            </span>
          </div>
          <p className="text-[10px] text-gray-500 mt-1">Customer Acquisition Split</p>
        </div>
      </div>

      {/* RESELLER PERFORMANCE BREAKDOWN TABLE */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3 mb-4">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-gray-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span>Reseller Performance Breakdown</span>
            </h3>
            <p className="text-xs text-gray-500">
              Real-time audit of sales revenue, ad spend deduction, net estimated profit, and return rate per reseller.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateTab('resellers')}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Manage Resellers</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50 text-gray-500 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3">Reseller</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Orders</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
                <th className="py-2.5 px-3 text-right">Gross Profit</th>
                <th className="py-2.5 px-3 text-right">Ad Spend</th>
                <th className="py-2.5 px-3 text-right">Est. Net Profit</th>
                <th className="py-2.5 px-3 text-right">Return Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {stats.resellerBreakdown.map((r) => (
                <tr key={r.resellerId} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-sans font-bold text-gray-900">{r.resellerName}</div>
                    <div className="text-[11px] text-gray-500">{r.resellerPhone}</div>
                  </td>
                  <td className="py-3 px-3 text-center font-sans">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-gray-900">
                    {r.totalOrders}
                    <span className="block text-[10px] text-gray-400 font-normal">
                      {r.deliveredOrders} del / {r.returnedOrders} ret
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-gray-900 font-semibold">
                    {formatBDT(r.totalRevenue)}
                  </td>
                  <td className="py-3 px-3 text-right text-gray-600">
                    {formatBDT(r.totalOrderProfitBeforeAd)}
                  </td>
                  <td className="py-3 px-3 text-right text-amber-600 font-semibold">
                    {formatBDT(r.totalAdSpend)}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-600 text-sm">
                    {formatBDT(r.estimatedProfit)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span
                      className={`font-semibold ${
                        r.returnRate > 15 ? 'text-rose-600' : 'text-gray-600'
                      }`}
                    >
                      {r.returnRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
