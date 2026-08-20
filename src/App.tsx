import React, { useState, useEffect, useCallback } from 'react';
import { User, Product, Order } from './types';
import { api } from './lib/api';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { OrderEntryForm } from './components/reseller/OrderEntryForm';
import { MyOrdersView } from './components/reseller/MyOrdersView';
import { DailyReportsView } from './components/reseller/DailyReportsView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminOrdersManager } from './components/admin/AdminOrdersManager';
import { ProductsManager } from './components/admin/ProductsManager';
import { ResellersManager } from './components/admin/ResellersManager';
import { AdSpendManager } from './components/admin/AdSpendManager';
import { AdminReportsManager } from './components/admin/AdminReportsManager';
import { AdminLoginPage } from './components/admin/AdminLoginPage';
import { CourierScannerModal } from './components/common/CourierScannerModal';
import { LoginModal } from './components/common/LoginModal';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { RefreshCw, ShoppingBag } from 'lucide-react';

function AppContent() {
  const { isAdminAuthenticated, adminUser, isLoading: isAuthLoading, logoutAdmin } = useAdminAuth();

  // Current User (Reseller or Admin)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [resellerUser, setResellerUser] = useState<User | null>(null);

  // Routing State
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname || '/';
    }
    return '/';
  });

  // Reseller Sub-Tabs: 'entry' | 'orders' | 'reports'
  const [resellerTab, setResellerTab] = useState<'entry' | 'orders' | 'reports'>('entry');
  // Admin Sub-Tabs: 'overview' | 'orders' | 'products' | 'resellers' | 'ad-spend' | 'reports'
  const [adminTab, setAdminTab] = useState<string>('overview');

  // Global Data
  const [products, setProducts] = useState<Product[]>([]);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [loadingApp, setLoadingApp] = useState(true);

  // Modals
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCourierScannerOpen, setIsCourierScannerOpen] = useState(false);

  // Helper to change URL and internal route
  const navigate = useCallback((path: string) => {
    setCurrentPath(path);
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
  }, []);

  // Listen to browser Back/Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Parse path to set tabs
  useEffect(() => {
    if (currentPath.startsWith('/admin')) {
      if (currentPath === '/admin/orders') setAdminTab('orders');
      else if (currentPath === '/admin/products') setAdminTab('products');
      else if (currentPath === '/admin/resellers') setAdminTab('resellers');
      else if (currentPath === '/admin/ad-spend') setAdminTab('ad-spend');
      else if (currentPath === '/admin/reports') setAdminTab('reports');
      else if (currentPath === '/admin/courier') {
        setAdminTab('overview');
        setIsCourierScannerOpen(true);
      } else {
        setAdminTab('overview');
      }
    }
  }, [currentPath]);

  // Initial App Load
  useEffect(() => {
    const initialize = async () => {
      setLoadingApp(true);
      try {
        // Fetch active products
        const prods = await api.getProducts();
        setProducts(prods);

        // Fetch users to set active default reseller
        const users = await api.getUsers();
        if (users.length > 0) {
          const defaultReseller = users.find(u => u.role === 'reseller' && u.status === 'active') || users[0];
          setResellerUser(defaultReseller);
          setCurrentUser(defaultReseller);

          if (defaultReseller) {
            const ordersRes = await api.getOrders({ resellerId: defaultReseller.uid });
            setOrdersCount(ordersRes.orders.length);
          }
        }
      } catch (e) {
        console.error('Initialization error:', e);
      } finally {
        setLoadingApp(false);
      }
    };
    initialize();
  }, []);

  // Sync current user when Admin auth status changes
  useEffect(() => {
    if (currentPath.startsWith('/admin')) {
      if (isAdminAuthenticated && adminUser) {
        setCurrentUser(adminUser);
      }
    } else {
      if (resellerUser) {
        setCurrentUser(resellerUser);
      }
    }
  }, [currentPath, isAdminAuthenticated, adminUser, resellerUser]);

  const handleAdminTabChange = (tabId: string) => {
    if (tabId === 'courier') {
      setIsCourierScannerOpen(true);
      return;
    }
    setAdminTab(tabId);
    if (tabId === 'overview') {
      navigate('/admin/dashboard');
    } else {
      navigate(`/admin/${tabId}`);
    }
  };

  const handleAdminLogout = async () => {
    await logoutAdmin();
    if (resellerUser) {
      setCurrentUser(resellerUser);
    }
    navigate('/admin/login');
  };

  const handleOrderCreated = (newOrder: Order) => {
    setOrdersCount(prev => prev + 1);
  };

  if (loadingApp || isAuthLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 flex flex-col items-center justify-center text-slate-900 p-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mb-4 shadow-xl shadow-blue-600/30 animate-bounce">
          <ShoppingBag className="w-7 h-7 text-white" />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">Reseller Hub</h2>
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
          <span>Verifying authentication & loading catalog...</span>
        </p>
      </div>
    );
  }

  // =========================================================================
  // ROUTE PROTECTION & VIEW DETERMINATION
  // =========================================================================
  const isAdminRoute = currentPath.startsWith('/admin');
  const isAdminLoginPage = currentPath === '/admin/login';

  // 1. Unauthenticated user trying to access any /admin/* route (or on /admin/login)
  if (isAdminRoute && !isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 text-slate-900 flex flex-col antialiased selection:bg-blue-500/20 selection:text-blue-900">
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
          <AdminLoginPage
            onLoginSuccess={(loggedUser) => {
              setCurrentUser(loggedUser);
              navigate('/admin/dashboard');
            }}
            onBackToPortal={() => {
              if (resellerUser) setCurrentUser(resellerUser);
              navigate('/');
            }}
          />
        </main>
      </div>
    );
  }

  // 2. Authenticated Admin visiting /admin/login -> redirect to dashboard
  if (isAdminLoginPage && isAdminAuthenticated) {
    navigate('/admin/dashboard');
  }

  // 3. Authenticated Admin View (`/admin/*`)
  if (isAdminRoute && isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 text-slate-900 flex flex-col antialiased selection:bg-blue-500/20 selection:text-blue-900">
        {/* Top Navigation Header rendered for Admin */}
        <Navbar
          currentUser={currentUser || adminUser}
          currentRole="admin"
          resellerTab={resellerTab}
          onSelectResellerTab={setResellerTab}
          adminTab={adminTab}
          onSelectAdminTab={handleAdminTabChange}
          onSwitchRole={(role) => {
            if (role === 'reseller') {
              if (resellerUser) setCurrentUser(resellerUser);
              navigate('/');
            }
          }}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
          onOpenReportModal={() => setResellerTab('reports')}
          onLogout={handleAdminLogout}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
          <div className="pb-16">
            {adminTab === 'overview' && (
              <AdminDashboard onNavigateTab={handleAdminTabChange} />
            )}

            {adminTab === 'orders' && (
              <AdminOrdersManager />
            )}

            {adminTab === 'products' && (
              <ProductsManager />
            )}

            {adminTab === 'resellers' && (
              <ResellersManager />
            )}

            {adminTab === 'ad-spend' && (
              <AdSpendManager />
            )}

            {adminTab === 'reports' && (
              <AdminReportsManager />
            )}
          </div>
        </main>

        {/* Steadfast Courier Scanner Modal */}
        <CourierScannerModal
          isOpen={isCourierScannerOpen}
          onClose={() => setIsCourierScannerOpen(false)}
        />

        {/* User Switch Modal if needed */}
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
          }}
        />
      </div>
    );
  }

  // 4. Default: Reseller View Portal (`/`)
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 text-slate-900 flex flex-col antialiased selection:bg-blue-500/20 selection:text-blue-900">
      {/* Main Reseller Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
        {currentUser && (
          <div>
            {resellerTab === 'entry' && (
              <OrderEntryForm
                currentUser={currentUser}
                availableProducts={products}
                onOrderCreated={handleOrderCreated}
              />
            )}

            {resellerTab === 'orders' && (
              <MyOrdersView currentUser={currentUser} />
            )}

            {resellerTab === 'reports' && (
              <DailyReportsView currentUser={currentUser} />
            )}
          </div>
        )}
      </main>

      {/* Sticky Glassmorphic Bottom Navigation Bar */}
      <BottomNav
        activeTab={resellerTab}
        onSelectTab={(tab) => {
          setResellerTab(tab);
          navigate('/');
        }}
        onOpenAdminLogin={() => {
          if (isAdminAuthenticated) {
            navigate('/admin/dashboard');
          } else {
            navigate('/admin/login');
          }
        }}
        isAdminLoggedIn={isAdminAuthenticated}
        ordersCount={ordersCount}
      />

      {/* Steadfast Courier Scanner Modal */}
      <CourierScannerModal
        isOpen={isCourierScannerOpen}
        onClose={() => setIsCourierScannerOpen(false)}
      />

      {/* Reseller Account Switch Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setResellerUser(user);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <AppContent />
    </AdminAuthProvider>
  );
}
