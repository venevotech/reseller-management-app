import React, { useState, useId } from 'react';
import {
  ShoppingBag,
  Shield,
  User as UserIcon,
  Lock,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { User } from '../../types';

interface UnifiedLoginPageProps {
  initialRole?: 'reseller' | 'admin';
  onResellerLoginSuccess: (user: User) => void;
  onAdminLoginSuccess: (user: User) => void;
}

export const UnifiedLoginPage: React.FC<UnifiedLoginPageProps> = ({
  initialRole = 'reseller',
  onResellerLoginSuccess,
  onAdminLoginSuccess
}) => {
  const [selectedRole, setSelectedRole] = useState<'reseller' | 'admin'>(initialRole);

  // Reseller Form State
  const [resellerIdentifier, setResellerIdentifier] = useState('');
  const [resellerPassword, setResellerPassword] = useState('');
  const [showResellerPassword, setShowResellerPassword] = useState(false);

  // Admin Form State
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  // Shared state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { loginReseller, loginAdmin } = useAuth();

  const resellerInputId = useId();
  const resellerPassId = useId();
  const adminUserInputId = useId();
  const adminPassId = useId();

  // Reset errors on role toggle
  const handleRoleChange = (role: 'reseller' | 'admin') => {
    setSelectedRole(role);
    setError(null);
  };

  const handleResellerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resellerIdentifier.trim()) {
      setError('Please enter your reseller Name, Phone number, or Email.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const user = await loginReseller({
        identifier: resellerIdentifier.trim(),
        password: resellerPassword.trim() || undefined
      });
      onResellerLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Reseller authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsername.trim() || !adminPassword.trim()) {
      setError('Please enter your administrator username and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const user = await loginAdmin({
        username: adminUsername.trim(),
        password: adminPassword.trim()
      });
      onAdminLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Invalid administrator username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="unified-login-page"
      className="min-h-[85vh] flex flex-col items-center justify-center px-3 sm:px-4 py-8 relative"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Glassmorphic Card */}
      <div className="w-full max-w-md backdrop-blur-xl bg-white/90 border border-white/60 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-900/10 text-slate-900 relative z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Icon & Title */}
        <div className="text-center pb-5">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 ring-4 ring-blue-50">
            {selectedRole === 'reseller' ? (
              <ShoppingBag className="w-7 h-7" />
            ) : (
              <Shield className="w-7 h-7" />
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold mb-1.5">
            <Sparkles className="w-3 h-3 text-blue-600" />
            <span>Bangladeshi Logistics & Fulfillment Platform</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {selectedRole === 'reseller' ? 'Reseller Portal Login' : 'Admin Management Access'}
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
            {selectedRole === 'reseller'
              ? 'Sign in to book parcels, track shipments, and view daily sales.'
              : 'Sign in to access centralized inventory, courier syncing, and analytics.'}
          </p>
        </div>

        {/* Role Toggle Switch / Tab Selector */}
        <div
          id="role-toggle-container"
          role="tablist"
          aria-label="Login Role Selection"
          className="p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80 grid grid-cols-2 gap-1 mb-5"
        >
          <button
            type="button"
            id="tab-role-reseller"
            role="tab"
            aria-selected={selectedRole === 'reseller'}
            onClick={() => handleRoleChange('reseller')}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              selectedRole === 'reseller'
                ? 'bg-white text-blue-600 shadow-md shadow-slate-200/80 ring-1 ring-black/5'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Login as Reseller</span>
          </button>

          <button
            type="button"
            id="tab-role-admin"
            role="tab"
            aria-selected={selectedRole === 'admin'}
            onClick={() => handleRoleChange('admin')}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              selectedRole === 'admin'
                ? 'bg-white text-blue-600 shadow-md shadow-slate-200/80 ring-1 ring-black/5'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span>Admin Login</span>
          </button>
        </div>

        {/* Error Notification Banner */}
        {error && (
          <div
            id="login-error-banner"
            className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in shake"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-semibold block">{error}</span>
            </div>
          </div>
        )}

        {/* FORM: Reseller Tab */}
        {selectedRole === 'reseller' && (
          <form onSubmit={handleResellerSubmit} className="space-y-4 text-xs">
            {/* Identifier Field */}
            <div>
              <label
                htmlFor={resellerInputId}
                className="block font-bold text-slate-700 mb-1.5"
              >
                <span>Reseller Name, Phone, or Email</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id={resellerInputId}
                  type="text"
                  required
                  autoComplete="username"
                  value={resellerIdentifier}
                  onChange={(e) => setResellerIdentifier(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed or 01811223344"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 rounded-2xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-medium transition-all"
                />
              </div>
            </div>

            {/* Optional Password Field */}
            <div>
              <label
                htmlFor={resellerPassId}
                className="block font-bold text-slate-700 mb-1.5 flex items-center justify-between"
              >
                <span>Password</span>
                <span className="text-[10px] text-slate-400 font-normal">Optional</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id={resellerPassId}
                  type={showResellerPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={resellerPassword}
                  onChange={(e) => setResellerPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-medium transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowResellerPassword(!showResellerPassword)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                  title={showResellerPassword ? 'Hide password' : 'Show password'}
                >
                  {showResellerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              id="btn-reseller-login-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Account...</span>
                </>
              ) : (
                <>
                  <span>Sign In as Reseller</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* FORM: Admin Tab */}
        {selectedRole === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="space-y-4 text-xs">
            {/* Username Field */}
            <div>
              <label
                htmlFor={adminUserInputId}
                className="block font-bold text-slate-700 mb-1.5"
              >
                <span>Admin Username</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id={adminUserInputId}
                  type="text"
                  required
                  autoComplete="username"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="Enter administrator username"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 rounded-2xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-medium transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor={adminPassId}
                className="block font-bold text-slate-700 mb-1.5"
              >
                <span>Admin Password</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id={adminPassId}
                  type={showAdminPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-medium transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword(!showAdminPassword)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                  title={showAdminPassword ? 'Hide password' : 'Show password'}
                >
                  {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              id="btn-admin-login-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Administrator...</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span>Sign In to Admin Dashboard</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
