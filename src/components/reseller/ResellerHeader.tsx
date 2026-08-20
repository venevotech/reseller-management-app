import React from 'react';
import { User } from '../../types';
import { ShoppingBag, LogOut, User as UserIcon, CheckCircle2 } from 'lucide-react';

interface ResellerHeaderProps {
  currentUser: User;
  onLogout: () => void;
  onSwitchAccount: () => void;
}

export const ResellerHeader: React.FC<ResellerHeaderProps> = ({
  currentUser,
  onLogout,
  onSwitchAccount
}) => {
  return (
    <header
      id="reseller-header"
      className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo & Portal Identity */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25 ring-2 ring-blue-50">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900">
                  Reseller Hub
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  <span>Active Reseller</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Bangladesh Order Fulfillment & Parcel Booking
              </p>
            </div>
          </div>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Reseller Chip */}
            <button
              type="button"
              id="btn-reseller-user-profile"
              onClick={onSwitchAccount}
              title="Click to switch account"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors text-left"
            >
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold ring-2 ring-white">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : <UserIcon className="w-3.5 h-3.5" />}
              </div>
              <div className="text-left leading-tight">
                <span className="block text-xs font-bold text-slate-900 truncate max-w-[110px] sm:max-w-[150px]">
                  {currentUser.name}
                </span>
                <span className="block text-[10px] text-slate-400 font-mono">
                  {currentUser.phone}
                </span>
              </div>
            </button>

            {/* Logout Action */}
            <button
              type="button"
              id="btn-reseller-header-logout"
              onClick={onLogout}
              title="Log out of Reseller Portal"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors flex items-center gap-1.5 text-xs font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
