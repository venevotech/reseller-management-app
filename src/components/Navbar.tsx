import React from 'react';
import { User } from '../types';
import {
  ShoppingBag,
  Shield,
  UserCheck,
  LogOut,
  Sparkles,
  ClipboardList,
  PlusCircle,
  BarChart3,
  Truck
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  currentRole: 'admin' | 'reseller';
  resellerTab: 'entry' | 'orders' | 'reports';
  onSelectResellerTab: (tab: 'entry' | 'orders' | 'reports') => void;
  adminTab: string;
  onSelectAdminTab: (tab: string) => void;
  onSwitchRole: (role: 'admin' | 'reseller') => void;
  onOpenLoginModal: () => void;
  onOpenReportModal: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentRole,
  resellerTab,
  onSelectResellerTab,
  adminTab,
  onSelectAdminTab,
  onSwitchRole,
  onOpenLoginModal,
  onOpenReportModal,
  onLogout
}) => {
  return (
    <header id="app-header" className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-slate-200/60 text-slate-900 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/20 text-white">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900">Reseller Hub</span>
                <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Admin Panel
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                SaaS Dashboard • Multi-Reseller Profit Engine
              </p>
            </div>
          </div>

          {/* Center Role Toggle */}
          <div className="flex items-center gap-2">
            <div className="bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 flex items-center">
              <button
                id="tab-reseller-mode"
                onClick={() => onSwitchRole('reseller')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  currentRole === 'reseller'
                    ? 'bg-white text-blue-600 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Reseller View</span>
              </button>

              <button
                id="tab-admin-mode"
                onClick={() => onSwitchRole('admin')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  currentRole === 'admin'
                    ? 'bg-white text-blue-600 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin SaaS</span>
              </button>
            </div>
          </div>

          {/* Right User & Actions */}
          <div className="flex items-center gap-2">
            {currentUser && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-slate-50/90 px-2.5 py-1.5 rounded-xl border border-slate-200">
                  <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[120px]">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] text-slate-500 leading-tight">
                      Super Admin
                    </p>
                  </div>
                </div>

                <button
                  id="btn-logout"
                  onClick={onLogout}
                  title="Switch User / Logout"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sub-bar Navigation for Admin */}
        <div className="flex items-center justify-between border-t border-slate-100 py-2 overflow-x-auto gap-2">
          <div className="flex items-center gap-1 sm:gap-1.5">
            {[
              { id: 'overview', label: 'Financial Overview', icon: BarChart3 },
              { id: 'orders', label: 'All Orders', icon: ClipboardList },
              { id: 'products', label: 'Products Catalog', icon: ShoppingBag },
              { id: 'resellers', label: 'Resellers (CRUD)', icon: UserCheck },
              { id: 'ad-spend', label: 'Ad Spend Manager', icon: Sparkles },
              { id: 'reports', label: 'Daily Shift Reports', icon: ClipboardList },
              { id: 'courier', label: 'Fraud Scanner', icon: Truck }
            ].map(tab => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`admin-tab-${tab.id}`}
                  onClick={() => onSelectAdminTab(tab.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                    adminTab === tab.id
                      ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <IconComponent className="w-3.5 h-3.5 text-blue-600" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden xl:flex items-center gap-2 text-[11px] text-blue-900 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
            <span>Admin: <strong className="text-blue-950">sabigo.2003@gmail.com</strong></span>
          </div>
        </div>
      </div>
    </header>
  );
};
