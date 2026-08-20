import React, { useState, useId } from 'react';
import { User } from '../../types';
import { api } from '../../lib/api';
import {
  LogIn,
  UserCheck,
  Shield,
  Phone,
  Mail,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const phoneOrEmailId = useId();
  const [identifier, setIdentifier] = useState('sabigo.2003@gmail.com');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = async (idToUse?: string) => {
    const val = idToUse || identifier;
    if (!val.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const user = await api.login(val.trim());
      onLoginSuccess(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Login failed. User not found or disabled.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 text-gray-900 shadow-xl space-y-4 animate-in fade-in">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <LogIn className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-sm sm:text-base text-gray-900">
              Sign In to Reseller Management
            </h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
          className="space-y-3.5 text-xs"
        >
          <div>
            <label htmlFor={phoneOrEmailId} className="block font-semibold text-gray-700 mb-1">
              Email or Bangladesh Phone Number
            </label>
            <input
              id={phoneOrEmailId}
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. sabigo.2003@gmail.com or 01711223344"
              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-xl px-3 py-2 text-gray-900 placeholder-gray-400"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            <span>Sign In to Account</span>
          </button>
        </form>

        {/* Quick Demo Switcher */}
        <div className="pt-3 border-t border-gray-100">
          <span className="text-[11px] text-gray-500 font-semibold block mb-2">
            Quick Switch Demo Accounts:
          </span>
          <div className="space-y-1.5 text-xs">
            <button
              type="button"
              onClick={() => handleLogin('sabigo.2003@gmail.com')}
              className="w-full p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <span className="font-bold text-indigo-700 block">SabiGo Admin (Primary Account)</span>
                <span className="text-[11px] text-gray-500">sabigo.2003@gmail.com</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200">
                Admin
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleLogin('01711223344')}
              className="w-full p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <span className="font-bold text-emerald-700 block">Tanvir Ahmed</span>
                <span className="text-[11px] text-gray-500 font-mono">01711223344</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                Reseller
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleLogin('01822334455')}
              className="w-full p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <span className="font-bold text-teal-700 block">Farzana Yasmin</span>
                <span className="text-[11px] text-gray-500 font-mono">01822334455</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-semibold border border-teal-200">
                Reseller
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
