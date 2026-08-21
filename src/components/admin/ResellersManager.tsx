import React, { useState, useEffect, useId } from 'react';
import { User } from '../../types';
import { api } from '../../lib/api';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import {
  UserCheck,
  UserX,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Mail,
  Shield,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const ResellersManager: React.FC = () => {
  const searchId = useId();
  const nameId = useId();
  const phoneId = useId();
  const emailId = useId();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'admin' | 'reseller'>('reseller');
  const [status, setStatus] = useState<'active' | 'disabled'>('active');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (e) {
      console.error('Failed to fetch users:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setName('');
    setPhone('');
    setEmail('');
    setRole('reseller');
    setStatus('active');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setName(user.name);
    setPhone(user.phone);
    setEmail(user.email);
    setRole(user.role);
    setStatus(user.status);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (user: User) => {
    const nextStatus = user.status === 'active' ? 'disabled' : 'active';
    try {
      const updated = await api.updateUser(user.uid, { status: nextStatus });
      setUsers(prev => prev.map(u => u.uid === user.uid ? updated : u));
    } catch (e) {
      alert('Failed to update status');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);

      if (editingUser) {
        // Update existing reseller
        try {
          if (editingUser.uid) {
            await updateDoc(doc(db, 'users', editingUser.uid), {
              name: name.trim(),
              phone: phone.trim(),
              email: email ? email.trim() : '',
              role,
              status
            }).catch(() => {});
          }
        } catch (fbErr) {
          console.warn('Firestore update fallback:', fbErr);
        }

        const updated = await api.updateUser(editingUser.uid, {
          name,
          phone,
          email,
          role,
          status
        });
        setUsers(prev => prev.map(u => u.uid === updated.uid ? updated : u));
      } else {
        // Direct Firestore submission (Client-Side SDK)
        let generatedUid = `usr-reseller-${Date.now()}`;
        try {
          const docRef = await addDoc(collection(db, 'users'), {
            name: name.trim(),
            phone: phone.trim(),
            email: email ? email.trim() : '',
            role: 'reseller',
            status: status || 'active',
            createdAt: serverTimestamp()
          });
          if (docRef && docRef.id) {
            generatedUid = docRef.id;
          }
        } catch (firestoreError: any) {
          console.warn('Direct Firestore write info:', firestoreError);
        }

        // Sync with API/local state for immediate list rendering
        try {
          const created = await api.createUser({
            name,
            phone,
            email,
            role,
            status
          });
          setUsers(prev => [created, ...prev]);
        } catch (apiErr) {
          // Fallback user object if offline
          const fallbackUser: User = {
            uid: generatedUid,
            name: name.trim(),
            phone: phone.trim(),
            email: email ? email.trim() : `${phone.trim()}@reseller.hub`,
            role: 'reseller',
            status: status || 'active',
            createdAt: new Date().toISOString()
          };
          setUsers(prev => [fallbackUser, ...prev]);
        }
      }

      // Reset form and close modal
      setIsModalOpen(false);
      setName('');
      setPhone('');
      setEmail('');
    } catch (error: any) {
      console.error('Error adding reseller:', error);
      alert('Failed to add reseller: ' + (error.message || 'Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.phone.includes(search) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div id="resellers-manager" className="space-y-5 pb-16">
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" />
            <span>Reseller Accounts & Access Control (CRUD)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Create or deactivate resellers. Deactivating disables their login while preserving all historical order and profit data.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Reseller</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs flex items-center gap-2">
        <label htmlFor={searchId} className="sr-only">Search by reseller name, phone number, or email</label>
        <Search className="w-4 h-4 text-gray-400 ml-2" />
        <input
          id={searchId}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by reseller name, phone number (01...), or email..."
          className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-gray-900 placeholder-gray-400"
        />
      </div>

      {/* Resellers Table */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 text-gray-900 shadow-xs">
        {loading ? (
          <div className="py-12 text-center text-gray-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
            <p className="text-xs">Loading user directory...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 font-semibold text-[11px] uppercase tracking-wider bg-gray-50/50">
                  <th className="py-2.5 px-3">Name & Phone</th>
                  <th className="py-2.5 px-3">Email Address</th>
                  <th className="py-2.5 px-3 text-center">Role</th>
                  <th className="py-2.5 px-3 text-center">Account Status</th>
                  <th className="py-2.5 px-3">Joined Date</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {filteredUsers.map((user) => (
                  <tr key={user.uid} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-3 font-sans">
                      <div className="font-bold text-gray-900 text-sm">{user.name}</div>
                      <div className="text-[11px] text-gray-500 font-mono flex items-center gap-1">
                        <Phone className="w-3 h-3 text-emerald-600" />
                        <span>{user.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-gray-700 font-sans">
                      {user.email}
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          user.role === 'admin'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        title="Click to toggle status"
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 mx-auto transition-all ${
                          user.status === 'active'
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700'
                            : 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700'
                        }`}
                      >
                        {user.status === 'active' ? (
                          <>
                            <UserCheck className="w-3 h-3" />
                            <span>Active (Click to Disable)</span>
                          </>
                        ) : (
                          <>
                            <UserX className="w-3 h-3" />
                            <span>Disabled (Click to Activate)</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-gray-500 text-[11px]">
                      {new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3 px-3 text-right font-sans">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(user)}
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 transition-colors border border-gray-200"
                          title="Edit User"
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

      {/* Modal for Create/Edit Reseller */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 text-gray-900 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-sm sm:text-base text-gray-900">
                {editingUser ? 'Edit Reseller Account' : 'Create New Reseller'}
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
                <label htmlFor={nameId} className="block font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  id={nameId}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed"
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3 py-2 text-gray-900"
                />
              </div>

              <div>
                <label htmlFor={phoneId} className="block font-semibold text-gray-700 mb-1">
                  Bangladesh Phone (11 Digits)
                </label>
                <input
                  id={phoneId}
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="018XXXXXXXX"
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3 py-2 text-gray-900 font-mono"
                />
              </div>

              <div>
                <label htmlFor={emailId} className="block font-semibold text-gray-700 mb-1">Email Address</label>
                <input
                  id={emailId}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. tanvir@reseller.hub"
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3 py-2 text-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'admin' | 'reseller')}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3 py-2 text-gray-900"
                  >
                    <option value="reseller">Reseller</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'disabled')}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl px-3 py-2 text-gray-900"
                  >
                    <option value="active">Active (Can Login)</option>
                    <option value="disabled">Disabled (Blocked)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold border border-gray-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Reseller</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
