import React from 'react';
import { Home, ClipboardList, Plus, FileText, User, LogOut, LogIn } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'entry' | 'orders' | 'reports' | 'login';
  onSelectTab: (tab: 'entry' | 'orders' | 'reports' | 'login') => void;
  isResellerLoggedIn?: boolean;
  resellerName?: string;
  onResellerLogout?: () => void;
  ordersCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  isResellerLoggedIn = false,
  resellerName,
  onResellerLogout,
  ordersCount
}) => {
  return (
    <nav
      id="reseller-bottom-nav"
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 shadow-lg shadow-blue-900/10"
    >
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between relative">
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
          <span className="text-[10px] mt-0.5 tracking-tight">Order</span>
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
        <div className="flex-1 flex justify-center -mt-5">
          <button
            type="button"
            id="bottom-nav-new-order"
            onClick={() => onSelectTab('entry')}
            title="Create New Order"
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-blue-600/35 ring-4 ring-white transition-all transform hover:-translate-y-0.5"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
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

        {/* 5. Account / Auth State */}
        {isResellerLoggedIn ? (
          <div className="flex-1 flex flex-col items-center justify-center py-1 relative group">
            <button
              type="button"
              id="bottom-nav-reseller-profile"
              onClick={() => onSelectTab('login')}
              title={`Logged in as ${resellerName || 'Reseller'}`}
              className={`flex flex-col items-center justify-center py-0.5 transition-all ${
                activeTab === 'login' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold ring-1 ring-blue-300">
                  {resellerName ? resellerName.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
              </div>
              <span className="text-[9px] mt-0.5 max-w-[48px] truncate tracking-tight">
                {resellerName ? resellerName.split(' ')[0] : 'Profile'}
              </span>
            </button>

            {/* Quick Logout Button on hover / tap */}
            {onResellerLogout && (
              <button
                type="button"
                id="btn-bottom-reseller-logout"
                onClick={(e) => {
                  e.stopPropagation();
                  onResellerLogout();
                }}
                title="Log out Reseller"
                className="absolute -top-7 bg-slate-900 text-white hover:bg-rose-600 text-[10px] font-semibold px-2 py-0.5 rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
              >
                <LogOut className="w-2.5 h-2.5" />
                <span>Logout</span>
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            id="bottom-nav-reseller-login"
            onClick={() => onSelectTab('login')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === 'login'
                ? 'text-blue-600 font-bold'
                : 'text-slate-500 hover:text-blue-600'
            }`}
          >
            <LogIn className={`w-5 h-5 transition-transform ${activeTab === 'login' ? 'scale-110' : ''}`} />
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">Sign In</span>
          </button>
        )}
      </div>
    </nav>
  );
};
