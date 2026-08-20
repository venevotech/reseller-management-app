import React, { useState, useEffect, useId } from 'react';
import { User, Order, OrderStatus } from '../../types';
import { api, formatBDT } from '../../lib/api';
import { formatOrderClipboardText } from '../../lib/parser';
import {
  Search,
  Filter,
  Copy,
  Check,
  Package,
  Phone,
  User as UserIcon,
  MapPin,
  Calendar,
  Truck,
  Eye,
  RefreshCw,
  Sparkles
} from 'lucide-react';

interface MyOrdersViewProps {
  currentUser: User;
}

export const MyOrdersView: React.FC<MyOrdersViewProps> = ({ currentUser }) => {
  const searchId = useId();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState<string>('all');
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);

  const fetchMyOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getOrders({
        resellerId: currentUser.uid,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        orderType: orderTypeFilter !== 'all' ? orderTypeFilter : undefined,
        search: search || undefined
      });
      setOrders(res.orders);
    } catch (e) {
      console.error('Error fetching reseller orders:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, [currentUser.uid, statusFilter, orderTypeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMyOrders();
  };

  const handleCopyOrder = async (order: Order) => {
    const text = formatOrderClipboardText({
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

    try {
      await navigator.clipboard.writeText(text);
      setCopiedOrderId(order.orderId);
      setTimeout(() => setCopiedOrderId(null), 2000);
    } catch (e) {
      console.warn('Failed to copy', e);
    }
  };

  // Reseller Order Stats
  const totalCount = orders.length;
  const deliveredCount = orders.filter(o => o.status === 'delivered').length;
  const pendingCount = orders.filter(o => o.status === 'pending' || o.status === 'in_review').length;
  const totalProfitBeforeAd = orders.reduce((sum, o) => sum + (o.profitBeforeAd || 0), 0);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Delivered</span>;
      case 'pending':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Pending</span>;
      case 'in_review':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">In Review</span>;
      case 'courier_shipped':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">Shipped</span>;
      case 'returned':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Returned</span>;
      case 'cancelled':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Cancelled</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">{status}</span>;
    }
  };

  return (
    <div id="my-orders-view" className="max-w-4xl mx-auto space-y-4 pb-24">
      {/* Header Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-3.5 shadow-lg shadow-blue-900/5">
          <span className="text-[11px] text-slate-500 font-medium block">Total Orders</span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900 mt-0.5 block">
            {totalCount}
          </span>
        </div>

        <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-3.5 shadow-lg shadow-blue-900/5">
          <span className="text-[11px] text-emerald-700 font-medium block">Delivered</span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-700 mt-0.5 block">
            {deliveredCount}
          </span>
        </div>

        <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-3.5 shadow-lg shadow-blue-900/5">
          <span className="text-[11px] text-amber-700 font-medium block">Pending / Transit</span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-amber-700 mt-0.5 block">
            {pendingCount}
          </span>
        </div>

        <div className="backdrop-blur-md bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3.5 shadow-lg shadow-blue-900/5">
          <span className="text-[11px] text-blue-900 font-semibold block">Profit Before Ad</span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-blue-600 mt-0.5 block">
            {formatBDT(totalProfitBeforeAd)}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-3.5 shadow-lg shadow-blue-900/5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="w-full sm:flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <label htmlFor={searchId} className="sr-only">Search orders</label>
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id={searchId}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search phone (017...), Order ID, name..."
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 border border-slate-200 transition-colors"
            >
              Search
            </button>
          </form>

          {/* Filter Dropdowns */}
          <div className="w-full sm:w-auto flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 sm:flex-none bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_review">In Review</option>
              <option value="courier_shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="returned">Returned</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <button
              onClick={fetchMyOrders}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 transition-colors"
              title="Refresh Orders"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-16 text-center text-slate-400">
          <RefreshCw className="w-7 h-7 animate-spin mx-auto mb-2 text-blue-600" />
          <p className="text-xs">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-10 text-center text-slate-500 shadow-lg shadow-blue-900/5">
          <Package className="w-10 h-10 mx-auto mb-2 text-slate-300" />
          <h3 className="text-sm font-bold text-slate-900">No Orders Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            {search || statusFilter !== 'all'
              ? 'Try changing search keywords or status filter.'
              : 'You have not submitted any orders yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {orders.map((order) => (
            <div
              key={order.orderId}
              id={`order-card-${order.orderId}`}
              className="backdrop-blur-md bg-white/75 border border-white/40 hover:border-blue-300 rounded-2xl p-4 text-slate-900 shadow-lg shadow-blue-900/5 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs sm:text-sm text-blue-600">
                      #{order.orderId}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-semibold uppercase">
                      {order.orderType}
                    </span>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div className="space-y-1 text-xs text-slate-600 mb-2.5">
                  <div className="flex items-center gap-1.5 text-slate-900 font-semibold">
                    <UserIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{order.customer.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-slate-700">
                    <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{order.customer.phone}</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-slate-500 text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{order.customer.location}</span>
                  </div>
                </div>

                <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2 space-y-1 text-xs mb-2.5">
                  {order.products.map((p, idx) => (
                    <div key={idx} className="flex justify-between items-center text-slate-700 text-[11px]">
                      <span className="truncate max-w-[180px] font-medium">{p.name} × {p.qty}</span>
                      <span className="font-mono text-slate-900">{formatBDT(p.unitPrice * p.qty)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                    <span>Delivery: {order.deliveryCharge === 0 ? 'FREE' : formatBDT(order.deliveryCharge)}</span>
                    <span className="font-bold text-blue-600 text-xs font-mono">
                      COD: {formatBDT(order.codAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="text-[10px] text-slate-500">
                  <span>Profit: <strong className="text-emerald-700 font-mono">{formatBDT(order.profitBeforeAd)}</strong></span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCopyOrder(order)}
                    title="Copy Formatted Invoice Text"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs flex items-center gap-1 transition-colors"
                  >
                    {copiedOrderId === order.orderId ? (
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    onClick={() => setSelectedOrderDetails(order)}
                    className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 flex items-center gap-1 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Details View Modal */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-lg backdrop-blur-xl bg-white/95 border border-white/40 rounded-2xl p-5 text-slate-900 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <span className="font-mono text-blue-600 font-bold text-sm sm:text-base">
                  Order #{selectedOrderDetails.orderId}
                </span>
                <p className="text-[11px] text-slate-500">
                  {new Date(selectedOrderDetails.createdAt).toLocaleString()}
                </p>
              </div>
              {getStatusBadge(selectedOrderDetails.status)}
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                <span className="font-semibold text-slate-500 block text-[10px]">Customer Details</span>
                <p className="text-xs font-bold text-slate-900">{selectedOrderDetails.customer.name}</p>
                <p className="font-mono text-blue-600 font-semibold">{selectedOrderDetails.customer.phone}</p>
                <p className="text-slate-600 text-[11px]">{selectedOrderDetails.customer.location}</p>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                <span className="font-semibold text-slate-500 block text-[10px]">Products & Cost Snapshots</span>
                {selectedOrderDetails.products.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <div>
                      <p className="font-semibold text-slate-900">{p.name} × {p.qty}</p>
                      <p className="text-[10px] text-slate-500">
                        Cost: {formatBDT(p.costAtOrder)} • Packaging: {formatBDT(p.packagingAtOrder)}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-slate-900">{formatBDT(p.unitPrice * p.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1 text-slate-600">
                <div className="flex justify-between text-xs">
                  <span>Delivery Charge:</span>
                  <span className="font-mono text-blue-600">{formatBDT(selectedOrderDetails.deliveryCharge)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>Total COD:</span>
                  <span className="font-mono text-blue-600">{formatBDT(selectedOrderDetails.codAmount)}</span>
                </div>
                <div className="flex justify-between text-xs text-emerald-800 pt-1">
                  <span className="font-semibold">Profit Before Ad:</span>
                  <span className="font-mono font-bold text-emerald-700">{formatBDT(selectedOrderDetails.profitBeforeAd)}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => handleCopyOrder(selectedOrderDetails)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 border border-slate-200 flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                <span>Copy Invoice</span>
              </button>
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
