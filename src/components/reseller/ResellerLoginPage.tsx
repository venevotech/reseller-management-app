import React, { useState, useId } from 'react';
import {
  ShoppingBag,
  User as UserIcon,
  Lock,
  Phone,
  ArrowRight,
  Shield,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Users,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { User } from '../../types';

interface ResellerLoginPageProps {
  onLoginSuccess: (user: User) => void;
  onNavigateToAdmin: () => void;
}

export const ResellerLoginPage: React.FC<ResellerLoginPageProps> = ({
  onLoginSuccess,
  onNavigateToAdmin
}) => {
  const identifierId = useId();
  const passwordId = useId();
  const { loginReseller } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your reseller Name, Phone number, or Email.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const user = await loginReseller({
        identifier: identifier.trim(),
        password: password.trim() || undefined
      });
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDemoAccount = (demoIdentifier: string) => {
    setIdentifier(demoIdentifier);
    setPassword('••••••••');
    setError(null);
  };

  return (
    <div
      id="reseller-login-page"
      className="min-h-[85vh] flex flex-col items-center justify-center px-3 sm:px-4 py-6 relative"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Glassmorphic Container */}
      <div className="w-full max-w-md backdrop-blur-xl bg-white/90 border border-white/60 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-900/10 text-slate-900 relative z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Branding */}
        <div className="text-center pb-5 border-b border-slate-100">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 ring-4 ring-blue-50">
            <ShoppingBag className="w-7 h-7" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold mb-1.5">
            <Sparkles className="w-3 h-3 text-blue-600" />
            <span>Reseller Order & Fulfillment Hub</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Reseller Sign In
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
            Log in with your registered Name, Phone number, or Email to place orders and view shift reports.
          </p>
        </div>

        {/* Error Notification Banner */}
        {error && (
          <div
            id="reseller-login-error"
            className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in shake"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-semibold block">{error}</span>
              {error.includes('Administrator') && (
                <button
                  type="button"
                  onClick={onNavigateToAdmin}
                  className="text-blue-700 hover:text-blue-800 underline font-medium text-[11px] inline-flex items-center gap-1"
                >
                  Go to Admin Login Portal <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          {/* Identifier Input */}
          <div>
            <label
              htmlFor={identifierId}
              className="block font-bold text-slate-700 mb-1.5 flex items-center justify-between"
            >
              <span>Reseller Name / Phone / Email</span>
              <span className="text-[10px] text-slate-400 font-normal">BD Phone or Registered Name</span>
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id={identifierId}
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. Tanvir Ahmed or 01811223344"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 rounded-2xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-medium transition-all"
              />
            </div>
          </div>

          {/* Optional Password Field */}
          <div>
            <label
              htmlFor={passwordId}
              className="block font-bold text-slate-700 mb-1.5 flex items-center justify-between"
            >
              <span>Password</span>
              <span className="text-[10px] text-slate-400 font-normal">Optional</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id={passwordId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-medium transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1.5 text-slate-400 hover:text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                <span>Verifying Reseller Account...</span>
              </>
            ) : (
              <>
                <span>Access Reseller Hub</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Accounts Selection */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Quick Demo Accounts:</span>
            </span>
            <span className="text-[10px] text-slate-400">Click to autofill</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleSelectDemoAccount('Tanvir Ahmed')}
              className="p-2 text-left rounded-xl bg-slate-50 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 transition-all group"
            >
              <div className="font-semibold text-slate-800 group-hover:text-blue-700 flex items-center justify-between">
                <span>Tanvir Ahmed</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              </div>
              <span className="text-[10px] text-slate-400 font-mono">01811223344</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDemoAccount('Sadia Rahman')}
              className="p-2 text-left rounded-xl bg-slate-50 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 transition-all group"
            >
              <div className="font-semibold text-slate-800 group-hover:text-blue-700 flex items-center justify-between">
                <span>Sadia Rahman</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              </div>
              <span className="text-[10px] text-slate-400 font-mono">01922334455</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDemoAccount('Rakibul Hasan')}
              className="p-2 text-left rounded-xl bg-slate-50 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 transition-all group"
            >
              <div className="font-semibold text-slate-800 group-hover:text-blue-700 flex items-center justify-between">
                <span>Rakibul Hasan</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              </div>
              <span className="text-[10px] text-slate-400 font-mono">01733445566</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDemoAccount('01544556677')}
              className="p-2 text-left rounded-xl bg-rose-50/50 hover:bg-rose-50 border border-rose-200/60 hover:border-rose-300 transition-all group"
              title="Test Deactivated Reseller Account Rejection"
            >
              <div className="font-semibold text-rose-800 flex items-center justify-between">
                <span>Nusrat (Disabled)</span>
                <XCircle className="w-3 h-3 text-rose-500" />
              </div>
              <span className="text-[10px] text-rose-400 font-mono">01544556677</span>
            </button>
          </div>
        </div>

        {/* Footer: Admin Login Shortcut */}
        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={onNavigateToAdmin}
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 text-xs font-semibold transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-blue-600" />
            <span>Are you an Administrator? Access Admin Portal</span>
          </button>
        </div>
      </div>
    </div>
  );
};
