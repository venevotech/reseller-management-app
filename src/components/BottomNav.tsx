import React from 'react';
import { Home, ClipboardList, Plus, FileText, Shield, Key } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'entry' | 'orders' | 'reports';
  onSelectTab: (tab: 'entry' | 'orders' | 'reports') => void;
  onOpenAdminLogin: () => void;
  isAdminLoggedIn?: boolean;
  ordersCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenAdminLogin,
  isAdminLoggedIn = false,
  ordersCount
}) => {
  return (
    <nav
      id="reseller-bottom-nav"
      aria-label="Reseller Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-t border-slate-200/50 shadow-lg shadow-blue-900/5"
    >
      <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between relative">
        {/* 1. Reseller View / Dashboard (Home icon) */}
        <button
          type="button"
          id="bottom-nav-home"
          onClick={() => onSelectTab('entry')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            activeTab === 'entry'
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className={`w-5 h-5 transition-transform ${activeTab === 'entry' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5 tracking-tight">Dashboard</span>
        </button>

        {/* 2. My Orders (List/Box icon) */}
        <button
          type="button"
          id="bottom-nav-orders"
          onClick={() => onSelectTab('orders')}
          className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-all ${
            activeTab === 'orders'
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <ClipboardList className={`w-5 h-5 transition-transform ${activeTab === 'orders' ? 'scale-110' : ''}`} />
            {ordersCount !== undefined && ordersCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full ring-2 ring-white">
                {ordersCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">My Orders</span>
        </button>

        {/* 3. New Order Entry (Center Floating Blue CTA Button) */}
        <div className="flex-1 flex justify-center -mt-6">
          <button
            type="button"
            id="bottom-nav-new-order"
            onClick={() => onSelectTab('entry')}
            title="Create New Order"
            className="w-13 h-13 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-blue-600/35 ring-4 ring-white transition-all transform hover:-translate-y-0.5"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
        </div>

        {/* 4. Daily Work Updates (Report icon) */}
        <button
          type="button"
          id="bottom-nav-reports"
          onClick={() => onSelectTab('reports')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            activeTab === 'reports'
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className={`w-5 h-5 transition-transform ${activeTab === 'reports' ? 'scale-110' : ''}`} />
          <span className="text-[10px] mt-0.5 tracking-tight">Updates</span>
        </button>

        {/* 5. Admin Login / Dashboard link */}
        <button
          type="button"
          id="bottom-nav-admin"
          onClick={onOpenAdminLogin}
          title={isAdminLoggedIn ? "Open Admin Dashboard (/admin/dashboard)" : "Admin SaaS Login (/admin/login)"}
          className="flex flex-col items-center justify-center flex-1 py-1 text-slate-400 hover:text-blue-600 transition-colors relative"
        >
          <div className="relative">
            <Shield className="w-4.5 h-4.5" />
            {isAdminLoggedIn && (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Admin</span>
        </button>
      </div>
    </nav>
  );
};
