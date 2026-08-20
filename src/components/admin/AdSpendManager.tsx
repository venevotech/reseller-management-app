import React, { useState, useEffect, useId } from 'react';
import { AdSpend, User } from '../../types';
import { api, formatBDT } from '../../lib/api';
import {
  TrendingUp,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  RefreshCw,
  Search,
  CheckCircle2,
  Users
} from 'lucide-react';

export const AdSpendManager: React.FC = () => {
  const dateId = useId();
  const amountId = useId();
  const platformId = useId();
  const resellerSelectId = useId();
  const notesId = useId();

  const [spends, setSpends] = useState<AdSpend[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayStr);
  const [resellerId, setResellerId] = useState('');
  const [amount, setAmount] = useState<number>(500);
  const [platform, setPlatform] = useState<'facebook' | 'google' | 'tiktok' | 'other'>('facebook');
  const [notes, setNotes] = useState('');

  const fetchSpendsAndUsers = async () => {
    setLoading(true);
    try {
      const [spendsData, usersData] = await Promise.all([
        api.getAdSpends(),
        api.getUsers()
      ]);
      setSpends(spendsData);
      setUsers(usersData);
      if (usersData.length > 0 && !resellerId) {
        const firstReseller = usersData.find(u => u.role === 'reseller') || usersData[0];
        setResellerId(firstReseller.uid);
      }
    } catch (e) {
      console.error('Error fetching ad spends:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpendsAndUsers();
  }, []);

  const totalAdSpendSum = spends.reduce((sum, s) => sum + s.amount, 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedUser = users.find(u => u.uid === resellerId);
    if (!selectedUser) {
      alert('Please choose a reseller');
      return;
    }

    try {
      const created = await api.createAdSpend({
        resellerId: selectedUser.uid,
        resellerName: selectedUser.name,
        date,
        amount: Number(amount) || 0,
        platform,
        notes: notes.trim()
      });
      setSpends(prev => [created, ...prev]);
      setIsModalOpen(false);
      setNotes('');
    } catch (err: any) {
      alert(err.message || 'Failed to save ad spend');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ad spend log? Reseller estimated profit will update automatically.')) {
      return;
    }
    try {
      await api.deleteAdSpend(id);
      setSpends(prev => prev.filter(s => s.id !== id));
    } catch (e) {
      alert('Failed to delete ad spend');
    }
  };

  return (
    <div id="ad-spend-manager" className="space-y-5 pb-16">
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-600" />
            <span>Reseller Ad Spend & Marketing Budget Logs</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Log ad spend per reseller, date, and marketing channel. Automatically deducted from Reseller Order Profit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-mono">
            <span className="text-gray-500">Total Spend: </span>
            <strong className="text-amber-700">{formatBDT(totalAdSpendSum)}</strong>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Log New Ad Spend</span>
          </button>
        </div>
      </div>

      {/* Ad Spend Table */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs">
        {loading ? (
          <div className="py-12 text-center text-gray-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-600" />
            <p className="text-xs">Loading ad spend logs...</p>
          </div>
        ) : spends.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <DollarSign className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <h4 className="font-bold text-gray-900 text-sm">No Ad Spend Logs Recorded</h4>
            <p className="text-xs text-gray-500 mt-1">
              Click "Log New Ad Spend" to record Facebook, Google, or TikTok campaign budgets.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 font-semibold text-[11px] uppercase tracking-wider bg-gray-50/50">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Reseller</th>
                  <th className="py-2.5 px-3 text-center">Channel / Platform</th>
                  <th className="py-2.5 px-3 text-right">Amount (৳)</th>
                  <th className="py-2.5 px-3">Campaign Notes</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {spends.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-3 text-gray-700 font-sans">
                      {new Date(s.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3 px-3 font-sans font-bold text-gray-900">
                      {s.resellerName}
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                        {s.platform}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-amber-700 text-sm">
                      {formatBDT(s.amount)}
                    </td>
                    <td className="py-3 px-3 text-gray-500 font-sans max-w-xs truncate">
                      {s.notes || '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-sans">
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors border border-rose-200"
                        title="Delete Spend Log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for New Ad Spend */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 text-gray-900 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2 text-gray-900">
                <TrendingUp className="w-4 h-4 text-amber-600" />
                <span>Log Reseller Ad Spend</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor={dateId} className="block font-semibold text-gray-700 mb-1">Date</label>
                <input
                  id={dateId}
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-amber-500 rounded-xl px-3 py-2 text-gray-900"
                />
              </div>

              <div>
                <label htmlFor={resellerSelectId} className="block font-semibold text-gray-700 mb-1">Select Reseller</label>
                <select
                  id={resellerSelectId}
                  value={resellerId}
                  onChange={(e) => setResellerId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-amber-500 rounded-xl px-3 py-2 text-gray-900"
                >
                  {users.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.name} ({u.role} - {u.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={amountId} className="block font-semibold text-gray-700 mb-1">Ad Spend Amount (৳)</label>
                  <input
                    id={amountId}
                    type="number"
                    min={0}
                    required
                    value={amount}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-amber-500 rounded-xl px-3 py-2 text-gray-900 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor={platformId} className="block font-semibold text-gray-700 mb-1">Platform / Channel</label>
                  <select
                    id={platformId}
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-amber-500 rounded-xl px-3 py-2 text-gray-900"
                  >
                    <option value="facebook">Facebook Ads</option>
                    <option value="google">Google Ads</option>
                    <option value="tiktok">TikTok Ads</option>
                    <option value="other">Other Channel</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={notesId} className="block font-semibold text-gray-700 mb-1">Campaign Details / Notes</label>
                <input
                  id={notesId}
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Earbuds CBO Campaign Day 3"
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-amber-500 rounded-xl px-3 py-2 text-gray-900 placeholder-gray-400"
                />
              </div>

              <div className="pt-2 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold border border-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
                >
                  Save Ad Spend
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
