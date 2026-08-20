import React, { useState, useEffect, useId } from 'react';
import { Order, OrderStatus } from '../../types';
import { api, formatBDT } from '../../lib/api';
import { formatOrderClipboardText } from '../../lib/parser';
import {
  Package,
  Search,
  RefreshCw,
  Copy,
  Check,
  Truck,
  Edit2,
  ExternalLink,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Download
} from 'lucide-react';

export const AdminOrdersManager: React.FC = () => {
  const searchId = useId();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState<string>('all');
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Edit status modal
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('pending');
  const [newTrackingCode, setNewTrackingCode] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getOrders({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        orderType: orderTypeFilter !== 'all' ? orderTypeFilter : undefined,
        search: search || undefined
      });
      setOrders(res.orders);
    } catch (e) {
      console.error('Error fetching admin orders:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, orderTypeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleDownloadCSV = () => {
    if (!orders || orders.length === 0) {
      alert('No orders available to export.');
      return;
    }

    setIsExporting(true);
    try {
      const headers = [
        'Order ID',
        'Date',
        'Order Type',
        'Status',
        'Reseller Name',
        'Reseller Phone',
        'Customer Name',
        'Customer Phone',
        'District',
        'Delivery Location',
        'Products',
        'Total Quantity',
        'Delivery Charge (BDT)',
        'COD Amount (BDT)',
        'Product Cost (BDT)',
        'Packaging Cost (BDT)',
        'Delivery Cost (BDT)',
        'Profit Before Ad (BDT)',
        'Courier Tracking Code',
        'Notes'
      ];

      const escapeCSV = (val: any) => {
        if (val === undefined || val === null) return '""';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      };

      const rows = orders.map((order) => {
        const dateStr = new Date(order.createdAt).toISOString().replace('T', ' ').substring(0, 19);
        const productsSummary = (order.products || [])
          .map((p) => `${p.name} (Qty: ${p.qty}, Price: ${p.unitPrice})`)
          .join(' | ');
        const totalQty = (order.products || []).reduce((sum, p) => sum + (p.qty || 1), 0);

        return [
          escapeCSV(order.orderId),
          escapeCSV(dateStr),
          escapeCSV(order.orderType),
          escapeCSV(order.status),
          escapeCSV(order.resellerName || ''),
          escapeCSV(order.resellerPhone || ''),
          escapeCSV(order.customer?.name || ''),
          escapeCSV(order.customer?.phone || ''),
          escapeCSV(order.customer?.district || ''),
          escapeCSV(order.customer?.location || ''),
          escapeCSV(productsSummary),
          escapeCSV(totalQty),
          escapeCSV(order.deliveryCharge || 0),
          escapeCSV(order.codAmount || 0),
          escapeCSV(order.productCost || 0),
          escapeCSV(order.packagingCost || 0),
          escapeCSV(order.deliveryCost || 0),
          escapeCSV(order.profitBeforeAd || 0),
          escapeCSV(order.trackingCode || ''),
          escapeCSV(order.notes || '')
        ].join(',');
      });

      const csvContent = [headers.join(','), ...rows].join('\r\n');
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateTag = new Date().toISOString().split('T')[0];
      const filterTag = statusFilter !== 'all' ? `_${statusFilter}` : '';
      link.setAttribute('href', url);
      link.setAttribute('download', `orders_report_${dateTag}${filterTag}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error generating CSV:', err);
      alert('Failed to generate CSV export.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyInvoice = async (order: Order) => {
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

  const handleOpenStatusModal = (order: Order) => {
    setEditingOrder(order);
    setNewStatus(order.status);
    setNewTrackingCode(order.trackingCode || '');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setUpdating(true);
    try {
      const updated = await api.updateOrderStatus(
        editingOrder.orderId,
        newStatus,
        newTrackingCode
      );
      setOrders(prev => prev.map(o => o.orderId === updated.orderId ? updated : o));
      setEditingOrder(null);
    } catch (err: any) {
      alert(err.message || 'Failed to update order');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Delivered</span>;
      case 'pending':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Pending</span>;
      case 'in_review':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">In Review</span>;
      case 'courier_shipped':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">Dispatched</span>;
      case 'returned':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Returned</span>;
      case 'cancelled':
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200">Cancelled</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200">{status}</span>;
    }
  };

  return (
    <div id="admin-orders-manager" className="space-y-5 pb-16">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-600" />
            <span>Master Orders Management & Fulfillment</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            View orders across all resellers, change order lifecycle status, and assign courier tracking IDs.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            id="btn-download-orders-csv"
            onClick={handleDownloadCSV}
            disabled={orders.length === 0 || isExporting}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-300 flex items-center gap-1.5 transition-all active:scale-95 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
            title="Export current filtered orders to CSV report"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>{isExporting ? 'Exporting...' : 'Download CSV'}</span>
          </button>

          <button
            onClick={fetchOrders}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 border border-gray-200 transition-colors"
            title="Refresh Orders"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <label htmlFor={searchId} className="sr-only">Search by phone, Order ID, customer, or reseller name</label>
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id={searchId}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by phone (01...), Order ID, Customer, or Reseller..."
              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-gray-900 placeholder-gray-400"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-xs"
          >
            Search
          </button>
        </form>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-900 focus:border-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_review">In Review</option>
            <option value="courier_shipped">Courier Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="returned">Returned</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={orderTypeFilter}
            onChange={(e) => setOrderTypeFilter(e.target.value)}
            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-900 focus:border-indigo-500"
          >
            <option value="all">All Types</option>
            <option value="direct">Direct</option>
            <option value="followup">Follow-up</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="admin-orders-table bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs">
        {loading ? (
          <div className="py-12 text-center text-gray-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
            <p className="text-xs">Loading orders database...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <Package className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <h4 className="font-bold text-gray-900 text-sm">No Orders Found</h4>
            <p className="text-xs text-gray-500 mt-1">Try modifying your search or status filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-orders-table w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 font-semibold text-[11px] uppercase tracking-wider bg-gray-50/50">
                  <th className="py-2.5 px-3">Order ID & Date</th>
                  <th className="py-2.5 px-3">Reseller</th>
                  <th className="py-2.5 px-3">Customer Info</th>
                  <th className="py-2.5 px-3">Products & Delivery</th>
                  <th className="py-2.5 px-3 text-right">COD Total</th>
                  <th className="py-2.5 px-3 text-right">Profit Before Ad</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {orders.map((order) => (
                  <tr key={order.orderId} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-3 font-sans">
                      <div className="font-mono font-bold text-emerald-700">#{order.orderId}</div>
                      <div className="text-[11px] text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 uppercase border border-gray-200">
                        {order.orderType}
                      </span>
                    </td>

                    <td className="py-3 px-3 font-sans font-bold text-gray-900">
                      {order.resellerName}
                    </td>

                    <td className="py-3 px-3 font-sans">
                      <div className="font-bold text-gray-900">{order.customer.name}</div>
                      <div className="font-mono text-gray-600 text-[11px]">{order.customer.phone}</div>
                      <div className="text-gray-500 text-[11px] truncate max-w-[180px]">
                        {order.customer.district} • {order.customer.location}
                      </div>
                    </td>

                    <td className="py-3 px-3 font-sans">
                      <div className="space-y-0.5 text-[11px] text-gray-700">
                        {order.products.map((p, idx) => (
                          <div key={idx}>
                            {p.name} <strong className="font-mono text-gray-900">×{p.qty}</strong>
                          </div>
                        ))}
                      </div>
                      <div className="text-[10px] text-gray-500 mt-1">
                        Delivery: {order.deliveryCharge === 0 ? 'FREE' : formatBDT(order.deliveryCharge)}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-emerald-700 text-sm">
                      {formatBDT(order.codAmount)}
                    </td>

                    <td className="py-3 px-3 text-right text-gray-700 font-semibold">
                      {formatBDT(order.profitBeforeAd)}
                    </td>

                    <td className="py-3 px-3 text-center font-sans">
                      {getStatusBadge(order.status)}
                      {order.trackingCode && (
                        <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                          {order.trackingCode}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right font-sans">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleCopyInvoice(order)}
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors border border-gray-200"
                          title="Copy Invoice"
                        >
                          {copiedOrderId === order.orderId ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleOpenStatusModal(order)}
                          className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors border border-indigo-200"
                          title="Change Status & Tracking"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Status Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 text-gray-900 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-sm sm:text-base text-gray-900">
                  Update Order #{editingOrder.orderId}
                </h3>
                <p className="text-xs text-gray-500">Reseller: {editingOrder.resellerName}</p>
              </div>
              <button
                onClick={() => setEditingOrder(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStatus} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Fulfillment Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3 py-2 text-gray-900 font-medium"
                >
                  <option value="pending">Pending (Waiting for Packaging)</option>
                  <option value="in_review">In Review (Verifying Address)</option>
                  <option value="courier_shipped">Courier Dispatched (Shipped via Steadfast)</option>
                  <option value="delivered">Delivered (Cash Collected)</option>
                  <option value="returned">Returned (Parcel Failed / Rejected)</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Courier Tracking Code (Steadfast)</label>
                <input
                  type="text"
                  value={newTrackingCode}
                  onChange={(e) => setNewTrackingCode(e.target.value)}
                  placeholder="e.g. ST-883920"
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3 py-2 text-gray-900 font-mono"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Customer:</span>
                  <span className="font-bold text-gray-900">{editingOrder.customer.name} ({editingOrder.customer.phone})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">COD Total:</span>
                  <span className="font-mono font-bold text-emerald-700">{formatBDT(editingOrder.codAmount)}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold border border-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold text-white flex items-center gap-1.5 shadow-xs"
                >
                  {updating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Status</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
