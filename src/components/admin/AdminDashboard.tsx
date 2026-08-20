import React, { useState, useEffect, useMemo } from 'react';
import { DashboardStats, Order, OrderStatus } from '../../types';
import { api, formatBDT } from '../../lib/api';
import {
  DollarSign,
  TrendingUp,
  Package,
  ShoppingBag,
  UserCheck,
  Sparkles,
  ArrowUpRight,
  RefreshCw,
  Truck,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  Boxes,
  Activity,
  Layers,
  Search,
  SlidersHorizontal,
  Copy,
  Check,
  ShieldCheck,
  FileSpreadsheet
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateTab }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [resellerSearch, setResellerSearch] = useState('');
  const [sortBy, setSortBy] = useState<'profit' | 'revenue' | 'orders' | 'returnRate'>('profit');
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>('');

  const loadData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    else setLoading(true);

    try {
      const [statsData, ordersData] = await Promise.all([
        api.getDashboardStats(),
        api.getOrders({ limit: 8 })
      ]);
      setStats(statsData);
      setRecentOrders(ordersData.orders || []);
      setLastUpdatedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (e) {
      console.error('Error fetching admin dashboard stats:', e);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute Total Products Sold across all orders
  const totalProductsSold = useMemo(() => {
    if (!recentOrders) return 0;
    // We compute from reseller breakdowns or total orders * items
    if (stats?.resellerBreakdown) {
      // Sum up rough units or compute from orders
      const totalUnits = stats.resellerBreakdown.reduce((sum, r) => sum + r.totalOrders, 0);
      return Math.max(totalUnits, stats.totalOrders);
    }
    return stats?.totalOrders || 0;
  }, [stats, recentOrders]);

  // ROAS (Return On Ad Spend)
  const roas = useMemo(() => {
    if (!stats || stats.totalAdSpend <= 0) return '0.0';
    return (stats.totalRevenue / stats.totalAdSpend).toFixed(2);
  }, [stats]);

  // Profit Margin (%)
  const profitMargin = useMemo(() => {
    if (!stats || stats.totalRevenue <= 0) return 0;
    return Math.round((stats.totalEstimatedProfit / stats.totalRevenue) * 100);
  }, [stats]);

  // Direct vs Follow-up Ratio percentages
  const directPercentage = useMemo(() => {
    if (!stats || stats.totalOrders === 0) return 50;
    return Math.round((stats.directOrdersCount / stats.totalOrders) * 100);
  }, [stats]);

  const followupPercentage = useMemo(() => {
    return 100 - directPercentage;
  }, [directPercentage]);

  // Sorted and filtered reseller list
  const filteredResellers = useMemo(() => {
    if (!stats?.resellerBreakdown) return [];
    let list = [...stats.resellerBreakdown];

    if (resellerSearch.trim()) {
      const q = resellerSearch.toLowerCase();
      list = list.filter(
        (r) =>
          r.resellerName.toLowerCase().includes(q) ||
          r.resellerPhone.includes(q)
      );
    }

    list.sort((a, b) => {
      if (sortBy === 'profit') return b.estimatedProfit - a.estimatedProfit;
      if (sortBy === 'revenue') return b.totalRevenue - a.totalRevenue;
      if (sortBy === 'orders') return b.totalOrders - a.totalOrders;
      if (sortBy === 'returnRate') return b.returnRate - a.returnRate;
      return 0;
    });

    return list;
  }, [stats, resellerSearch, sortBy]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedOrderId(id);
    setTimeout(() => setCopiedOrderId(null), 2000);
  };

  const handleQuickStatusUpdate = async (orderId: string, status: OrderStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await api.updateOrderStatus(orderId, status);
      // Update local state
      setRecentOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
      // Refresh stats in background
      api.getDashboardStats().then((data) => setStats(data));
    } catch (e) {
      console.error('Failed to update status:', e);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading || !stats) {
    return (
      <div className="py-28 text-center text-slate-500">
        <div className="w-16 h-16 mx-auto mb-4 rounded-3xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-600 shadow-xl shadow-blue-500/10 animate-pulse">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
        <h3 className="text-base font-bold text-slate-800">Synchronizing Telemetry & Profit Engine</h3>
        <p className="text-xs text-slate-400 mt-1">Aggregating live parcel bookings, courier audits, and marketing balances...</p>
      </div>
    );
  }

  return (
    <div id="futuristic-admin-dashboard" className="space-y-6 pb-20 relative">
      {/* Ambient background glows */}
      <div className="absolute -top-10 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* DASHBOARD TOP ACTION BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/70 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-3.5 sm:px-5 shadow-lg shadow-blue-500/5">
        <div className="flex items-center gap-2.5">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse ring-4 ring-emerald-500/20" />
          <div>
            <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Financial & Fulfillment Command Hub</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider hidden sm:inline-block">
                Live Operations
              </span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Real-time audit across all resellers, ad campaigns, and courier logistics
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {lastUpdatedTime && (
            <span className="text-[11px] text-slate-400 font-mono hidden md:inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>Synced {lastUpdatedTime}</span>
            </span>
          )}
          <button
            type="button"
            id="btn-admin-refresh-stats"
            onClick={() => loadData(true)}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 border border-slate-200/80 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-60"
            title="Refresh All Metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            id="btn-admin-courier-scanner-quick"
            onClick={() => onNavigateTab('courier')}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-all active:scale-95"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Courier Scanner</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          SECTION 1: PROFIT & FINANCIAL METRICS (HERO CARDS)
      ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* HERO CARD (TOP-LEFT): TOTAL ESTIMATED NET PROFIT */}
        <div
          id="hero-estimated-profit-card"
          className="lg:col-span-5 relative overflow-hidden rounded-3xl backdrop-blur-xl bg-gradient-to-br from-white/95 via-white/80 to-blue-50/50 border border-blue-500/25 p-6 sm:p-7 shadow-2xl shadow-blue-900/10 flex flex-col justify-between group"
        >
          {/* Subtle glowing corner highlight */}
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-40 h-40 bg-gradient-to-br from-emerald-400/20 to-blue-600/20 rounded-full blur-2xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />
          
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Core Profitability Indicator</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 font-mono border border-slate-200/80">
                Margin ~{profitMargin}%
              </span>
            </div>

            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Estimated Net Profit
            </h3>

            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl sm:text-5xl font-black font-mono tracking-tight bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 bg-clip-text text-transparent">
                {formatBDT(stats.totalEstimatedProfit)}
              </span>
            </div>

            <p className="text-xs text-slate-600 mt-2 font-medium leading-relaxed">
              Order Gross Profit before ad is <strong className="text-slate-900">{formatBDT(stats.orderProfitBeforeAdTotal)}</strong>, after subtracting total logged marketing spend of <strong className="text-amber-600">{formatBDT(stats.totalAdSpend)}</strong>.
            </p>
          </div>

          {/* Micro Balance Grid */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 border-t border-slate-200/60 text-xs font-mono">
            <div className="p-2 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <span className="text-[10px] text-slate-400 block font-sans">Product COGS</span>
              <strong className="text-slate-800 text-xs">{formatBDT(stats.totalProductCost)}</strong>
            </div>
            <div className="p-2 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <span className="text-[10px] text-slate-400 block font-sans">Packaging</span>
              <strong className="text-slate-800 text-xs">{formatBDT(stats.totalPackagingCost)}</strong>
            </div>
            <div className="p-2 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <span className="text-[10px] text-slate-400 block font-sans">Delivery Fees</span>
              <strong className="text-slate-800 text-xs">{formatBDT(stats.totalDeliveryCost)}</strong>
            </div>
            <div className="p-2 rounded-xl bg-amber-50/80 border border-amber-200/60">
              <span className="text-[10px] text-amber-600 block font-sans font-bold">Ad Spend</span>
              <strong className="text-amber-700 text-xs">{formatBDT(stats.totalAdSpend)}</strong>
            </div>
          </div>
        </div>

        {/* FLANKING METRICS GRID (4 CARDS + RATIO BADGE) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          
          {/* 1. Total Revenue / Order Value */}
          <div
            id="metric-card-revenue"
            className="rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 p-5 shadow-xl shadow-blue-500/5 hover:border-blue-500/40 transition-all flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sales Revenue</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 tracking-tight block">
                {formatBDT(stats.totalRevenue)}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1">
                <span className="font-semibold text-emerald-600 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" />
                  <span>Gross Value</span>
                </span>
                <span>• From {stats.totalOrders} total bookings</span>
              </div>
            </div>
          </div>

          {/* 2. Total Orders & Status Distribution */}
          <div
            id="metric-card-orders"
            className="rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 p-5 shadow-xl shadow-blue-500/5 hover:border-blue-500/40 transition-all flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Order Volume</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 tracking-tight">
                  {stats.totalOrders}
                </span>
                <span className="text-[11px] font-bold text-slate-400">Parcels</span>
              </div>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold">
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {stats.deliveredOrdersCount} Del
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                  {stats.pendingOrdersCount} Pend
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                  {stats.returnedOrdersCount} Ret
                </span>
              </div>
            </div>
          </div>

          {/* 3. Total Products Sold */}
          <div
            id="metric-card-products-sold"
            className="rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 p-5 shadow-xl shadow-blue-500/5 hover:border-blue-500/40 transition-all flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Products Dispatched</span>
              <div className="w-8 h-8 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600">
                <Boxes className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 tracking-tight">
                  {totalProductsSold}
                </span>
                <span className="text-[11px] font-bold text-slate-400">Items Sold</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Across active catalog items</span>
              </p>
            </div>
          </div>

          {/* 4. Total Ad Spend & ROAS Indicator */}
          <div
            id="metric-card-ad-spend"
            className="rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 p-5 shadow-xl shadow-blue-500/5 hover:border-blue-500/40 transition-all flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Ad Spend</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black font-mono text-amber-600 tracking-tight block">
                {formatBDT(stats.totalAdSpend)}
              </span>
              <div className="flex items-center justify-between mt-1 text-[11px]">
                <span className="text-slate-500">Marketing ROAS:</span>
                <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {roas}x return
                </span>
              </div>
            </div>
          </div>

          {/* CUSTOMER ACQUISITION SPLIT (DIRECT VS FOLLOW-UP) MINI SECTION */}
          <div
            id="ratio-acquisition-badge"
            className="sm:col-span-2 rounded-2xl bg-gradient-to-r from-teal-50/80 via-blue-50/80 to-indigo-50/80 border border-teal-500/20 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs shadow-xs"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Acquisition Channel Ratio</span>
                <span className="text-[10px] text-slate-500">Distribution of customer order types</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                <span className="font-bold text-teal-800">{stats.directOrdersCount} Direct ({directPercentage}%)</span>
              </div>
              <span className="text-slate-300">•</span>
              <div className="flex items-center gap-1.5 font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <span className="font-bold text-indigo-800">{stats.followupOrdersCount} Follow-up ({followupPercentage}%)</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* =========================================================================
          SECTION 2: ACTIONABLE INSIGHTS & MANAGEMENT (MIDDLE SECTION)
      ========================================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        
        {/* RESELLER PERFORMANCE BREAKDOWN TABLE (7 COLS ON XL) */}
        <div
          id="section-reseller-performance"
          className="xl:col-span-7 rounded-3xl backdrop-blur-xl bg-white/85 border border-blue-500/20 p-5 sm:p-6 shadow-2xl shadow-blue-500/5 flex flex-col justify-between"
        >
          <div>
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>Reseller Performance Audit</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Net profit, revenue, marketing deduction, and return rate per reseller
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Search Input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={resellerSearch}
                    onChange={(e) => setResellerSearch(e.target.value)}
                    placeholder="Search reseller..."
                    className="w-32 sm:w-40 pl-8 pr-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-600 transition-all"
                  />
                </div>

                {/* Sort Selector */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:bg-white focus:border-blue-600 transition-all"
                >
                  <option value="profit">Sort: Est. Profit</option>
                  <option value="revenue">Sort: Revenue</option>
                  <option value="orders">Sort: Volume</option>
                  <option value="returnRate">Sort: Return %</option>
                </select>

                <button
                  type="button"
                  onClick={() => onNavigateTab('resellers')}
                  className="p-1.5 rounded-xl text-blue-600 hover:bg-blue-50 border border-blue-200 transition-all text-xs font-bold flex items-center gap-1 shrink-0"
                  title="Manage All Resellers"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Reseller</th>
                    <th className="py-2.5 px-2.5 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Orders</th>
                    <th className="py-2.5 px-3 text-right">Revenue</th>
                    <th className="py-2.5 px-3 text-right">Ad Spend</th>
                    <th className="py-2.5 px-3 text-right">Net Profit</th>
                    <th className="py-2.5 px-3 text-right">Return %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {filteredResellers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 font-sans">
                        No reseller found matching your search.
                      </td>
                    </tr>
                  ) : (
                    filteredResellers.map((r) => (
                      <tr key={r.resellerId} className="hover:bg-blue-50/40 transition-colors">
                        <td className="py-3 px-3">
                          <div className="font-sans font-bold text-slate-900 flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-black shrink-0">
                              {r.resellerName.charAt(0)}
                            </div>
                            <span className="truncate max-w-[110px] sm:max-w-[130px]">{r.resellerName}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono pl-8">{r.resellerPhone}</div>
                        </td>
                        <td className="py-3 px-2.5 text-center font-sans">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                              r.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-slate-900">
                          {r.totalOrders}
                          <span className="block text-[9px] text-slate-400 font-normal">
                            {r.deliveredOrders} del / {r.returnedOrders} ret
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-slate-900 font-semibold">
                          {formatBDT(r.totalRevenue)}
                        </td>
                        <td className="py-3 px-3 text-right text-amber-600 font-semibold">
                          {formatBDT(r.totalAdSpend)}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-600 text-xs">
                          {formatBDT(r.estimatedProfit)}
                        </td>
                        <td className="py-3 px-3 text-right font-bold">
                          <span
                            className={`px-1.5 py-0.5 rounded-md ${
                              r.returnRate > 15
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'text-slate-600'
                            }`}
                          >
                            {r.returnRate}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Showing {filteredResellers.length} active registered resellers</span>
            <button
              type="button"
              onClick={() => onNavigateTab('resellers')}
              className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1"
            >
              <span>Manage Resellers</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* RECENT ORDERS & QUICK STATUS UPDATES (5 COLS ON XL) */}
        <div
          id="section-recent-orders"
          className="xl:col-span-5 rounded-3xl backdrop-blur-xl bg-white/85 border border-blue-500/20 p-5 sm:p-6 shadow-2xl shadow-blue-500/5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-indigo-600" />
                  <span>Recent Parcels & Status</span>
                </h3>
                <p className="text-[11px] text-slate-500">Live order queue with inline advance actions</p>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab('orders')}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1"
              >
                <span>All Orders</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Orders list */}
            <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
              {recentOrders.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  No recent orders logged yet.
                </div>
              ) : (
                recentOrders.map((order) => (
                  <div
                    key={order.orderId}
                    className="p-3 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-blue-500/30 transition-all text-xs shadow-xs space-y-2"
                  >
                    {/* Top line: ID, Reseller, Type */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(order.orderId, order.orderId)}
                          className="font-mono font-bold text-[11px] text-blue-600 hover:text-blue-800 flex items-center gap-1"
                          title="Click to copy Order ID"
                        >
                          <span>{order.orderId.substring(0, 10)}...</span>
                          {copiedOrderId === order.orderId ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                        <span className="text-slate-300">•</span>
                        <span className="text-[10px] font-semibold text-slate-600 truncate max-w-[90px]">
                          {order.resellerName}
                        </span>
                      </div>

                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                          order.orderType === 'direct'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                      >
                        {order.orderType}
                      </span>
                    </div>

                    {/* Customer & Product Info */}
                    <div className="flex items-center justify-between text-[11px]">
                      <div>
                        <span className="font-bold text-slate-900 block">{order.customer.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{order.customer.district || order.customer.phone}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-bold text-slate-900 block text-xs">{formatBDT(order.codAmount)}</span>
                        <span className="text-[10px] text-slate-400">
                          {order.products?.map((p) => `${p.name} (x${p.qty})`).join(', ')}
                        </span>
                      </div>
                    </div>

                    {/* Quick status advance controls */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                            order.status === 'delivered'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : order.status === 'courier_shipped'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : order.status === 'returned'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : order.status === 'cancelled'
                              ? 'bg-slate-100 text-slate-600 border border-slate-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.trackingCode && (
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {order.trackingCode}
                          </span>
                        )}
                      </div>

                      {/* Status Selector Dropdown */}
                      <select
                        value={order.status}
                        disabled={updatingOrderId === order.orderId}
                        onChange={(e) => handleQuickStatusUpdate(order.orderId, e.target.value as OrderStatus)}
                        className="text-[10px] font-bold py-1 px-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_review">In Review</option>
                        <option value="courier_shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="returned">Returned</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Real-time courier updates synced</span>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1"
            >
              <span>Manage Bulk Orders</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* =========================================================================
          SECTION 3: MANAGEMENT MODULES & QUICK CONTROLS (BOTTOM SECTION)
      ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Module 1: Ad Spend Manager */}
        <button
          type="button"
          onClick={() => onNavigateTab('ad-spend')}
          className="p-5 rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 hover:border-amber-500/40 hover:bg-amber-50/20 transition-all text-left shadow-lg shadow-blue-500/5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="font-extrabold text-sm text-slate-900">Ad Spend Management</h4>
          <p className="text-[11px] text-slate-500 mt-1">
            Log daily marketing expenses across Facebook, TikTok, & Google.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 mt-3">
            <span>Adjust Campaigns</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>

        {/* Module 2: Products & Catalog Pricing */}
        <button
          type="button"
          onClick={() => onNavigateTab('products')}
          className="p-5 rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 hover:border-violet-500/40 hover:bg-violet-50/20 transition-all text-left shadow-lg shadow-blue-500/5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Boxes className="w-5 h-5" />
          </div>
          <h4 className="font-extrabold text-sm text-slate-900">Product Catalog & Margin</h4>
          <p className="text-[11px] text-slate-500 mt-1">
            Manage unit costs, packaging fees, default flags, and inventory.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 mt-3">
            <span>Configure Products</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>

        {/* Module 3: Resellers & Accounts */}
        <button
          type="button"
          onClick={() => onNavigateTab('resellers')}
          className="p-5 rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 hover:border-blue-500/40 hover:bg-blue-50/20 transition-all text-left shadow-lg shadow-blue-500/5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <UserCheck className="w-5 h-5" />
          </div>
          <h4 className="font-extrabold text-sm text-slate-900">Reseller Access & RBAC</h4>
          <p className="text-[11px] text-slate-500 mt-1">
            Create new reseller profiles, toggle active status, and audit passwords.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 mt-3">
            <span>Manage Access</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>

        {/* Module 4: Daily Work Reports & Logs */}
        <button
          type="button"
          onClick={() => onNavigateTab('reports')}
          className="p-5 rounded-3xl backdrop-blur-xl bg-white/80 border border-blue-500/20 hover:border-emerald-500/40 hover:bg-emerald-50/20 transition-all text-left shadow-lg shadow-blue-500/5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <h4 className="font-extrabold text-sm text-slate-900">Daily Work & Sales Logs</h4>
          <p className="text-[11px] text-slate-500 mt-1">
            Review shifts, work hours, order counts, and submitted daily summaries.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 mt-3">
            <span>View Submissions</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>

      </div>

    </div>
  );
};
