import React, { useState, useEffect, useCallback } from 'react';
import { User, Product, Order } from './types';
import { api } from './lib/api';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { OrderEntryForm } from './components/reseller/OrderEntryForm';
import { MyOrdersView } from './components/reseller/MyOrdersView';
import { DailyReportsView } from './components/reseller/DailyReportsView';
import { UnifiedLoginPage } from './components/auth/UnifiedLoginPage';
import { ResellerHeader } from './components/reseller/ResellerHeader';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminOrdersManager } from './components/admin/AdminOrdersManager';
import { ProductsManager } from './components/admin/ProductsManager';
import { ResellersManager } from './components/admin/ResellersManager';
import { AdSpendManager } from './components/admin/AdSpendManager';
import { AdminReportsManager } from './components/admin/AdminReportsManager';
import { CourierScannerModal } from './components/common/CourierScannerModal';
import { LoginModal } from './components/common/LoginModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RefreshCw, ShoppingBag } from 'lucide-react';

function AppContent() {
  const {
    isAdminAuthenticated,
    adminUser,
    isResellerAuthenticated,
    resellerUser,
    isLoading: isAuthLoading,
    logoutAdmin,
    logoutReseller,
    setDirectReseller
  } = useAuth();

  // Current Route State
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname || '/';
    }
    return '/';
  });

  // Reseller Sub-Tabs: 'entry' | 'orders' | 'reports' | 'login'
  const [resellerTab, setResellerTab] = useState<'entry' | 'orders' | 'reports' | 'login'>('entry');
  // Admin Sub-Tabs: 'overview' | 'orders' | 'products' | 'resellers' | 'ad-spend' | 'reports'
  const [adminTab, setAdminTab] = useState<string>('overview');

  // Global App Data
  const [products, setProducts] = useState<Product[]>([]);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [loadingProducts, setLoadingProducts] = useState(true);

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

  // Sync internal state with URL paths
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
    } else {
      if (currentPath === '/my-orders') setResellerTab('orders');
      else if (currentPath === '/daily-reports') setResellerTab('reports');
      else if (currentPath === '/reseller/login' || currentPath === '/login') setResellerTab('login');
      else setResellerTab('entry');
    }
  }, [currentPath]);

  // Initial Product Data Load
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoadingProducts(true);
      try {
        const prods = await api.getProducts();
        setProducts(prods);
      } catch (e) {
        console.error('Error loading products catalog:', e);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchCatalog();
  }, []);

  // Load orders count for current reseller
  useEffect(() => {
    if (resellerUser) {
      api.getOrders({ resellerId: resellerUser.uid })
        .then(res => setOrdersCount(res.orders.length))
        .catch(() => {});
    } else {
      setOrdersCount(0);
    }
  }, [resellerUser]);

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
    navigate('/login');
  };

  const handleResellerLogout = async () => {
    await logoutReseller();
    navigate('/login');
  };

  const handleOrderCreated = (_newOrder: Order) => {
    setOrdersCount(prev => prev + 1);
  };

  if (isAuthLoading || loadingProducts) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 flex flex-col items-center justify-center text-slate-900 p-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mb-4 shadow-xl shadow-blue-600/30 animate-bounce text-white">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">Reseller Hub</h2>
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
          <span>Loading workspace...</span>
        </p>
      </div>
    );
  }

  // =========================================================================
  // ROUTE LOGIC: ADMIN PATHS
  // =========================================================================
  const isAdminRoute = currentPath.startsWith('/admin');
  const isAdminLoginPage = currentPath === '/admin/login';

  // 1. Unauthenticated user trying to access any /admin/* route (or on /admin/login)
  if (isAdminRoute && !isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 text-slate-900 flex flex-col antialiased selection:bg-blue-500/20 selection:text-blue-900 pb-20">
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
          <UnifiedLoginPage
            initialRole="admin"
            onResellerLoginSuccess={(user) => {
              setDirectReseller(user);
              setResellerTab('entry');
              navigate('/place-order');
            }}
            onAdminLoginSuccess={() => {
              navigate('/admin/dashboard');
            }}
          />
        </main>

        <BottomNav
          activeTab="login"
          onSelectTab={(tab) => {
            if (tab === 'login') {
              navigate('/login');
            } else {
              setResellerTab(tab);
              navigate(tab === 'orders' ? '/my-orders' : tab === 'reports' ? '/daily-reports' : '/place-order');
            }
          }}
          isResellerLoggedIn={false}
          ordersCount={0}
        />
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
          currentUser={adminUser}
          currentRole="admin"
          resellerTab="entry"
          onSelectResellerTab={(tab) => {
            if (tab === 'orders') navigate('/my-orders');
            else if (tab === 'reports') navigate('/daily-reports');
            else navigate('/place-order');
          }}
          adminTab={adminTab}
          onSelectAdminTab={handleAdminTabChange}
          onSwitchRole={(role) => {
            if (role === 'reseller') {
              navigate('/place-order');
            }
          }}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
          onOpenReportModal={() => navigate('/daily-reports')}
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

        {/* User Switch Modal */}
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={(user) => {
            setDirectReseller(user);
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // ROUTE LOGIC: RESELLER AUTHENTICATION & VIEWS
  // =========================================================================

  // 4. Unified Login Page View or Unauthenticated Access
  const isExplicitLoginRoute = currentPath === '/reseller/login' || currentPath === '/login' || resellerTab === 'login';

  if (!isResellerAuthenticated || !resellerUser || isExplicitLoginRoute) {
    if (isResellerAuthenticated && resellerUser && isExplicitLoginRoute) {
      // Already logged in, switch to place order view
      setResellerTab('entry');
      navigate('/place-order');
    } else {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 text-slate-900 flex flex-col antialiased selection:bg-blue-500/20 selection:text-blue-900 pb-20">
          <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
            <UnifiedLoginPage
              initialRole="reseller"
              onResellerLoginSuccess={(user) => {
                setDirectReseller(user);
                setResellerTab('entry');
                navigate('/place-order');
              }}
              onAdminLoginSuccess={() => {
                navigate('/admin/dashboard');
              }}
            />
          </main>

          {/* Bottom Nav on Login Screen */}
          <BottomNav
            activeTab="login"
            onSelectTab={(tab) => {
              if (tab === 'login') {
                navigate('/login');
              } else {
                setResellerTab(tab);
                navigate(tab === 'orders' ? '/my-orders' : tab === 'reports' ? '/daily-reports' : '/place-order');
              }
            }}
            isResellerLoggedIn={false}
            ordersCount={0}
          />
        </div>
      );
    }
  }

  // 5. Authenticated Reseller Portal Views (`/`, `/place-order`, `/my-orders`, `/daily-reports`)
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 text-slate-900 flex flex-col antialiased selection:bg-blue-500/20 selection:text-blue-900 pb-20">
      {/* Sticky Reseller Top Bar Header */}
      <ResellerHeader
        currentUser={resellerUser}
        onLogout={handleResellerLogout}
        onSwitchAccount={() => setIsLoginModalOpen(true)}
      />

      {/* Main Reseller Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
        <div>
          {resellerTab === 'entry' && (
            <OrderEntryForm
              currentUser={resellerUser}
              availableProducts={products}
              onOrderCreated={handleOrderCreated}
            />
          )}

          {resellerTab === 'orders' && (
            <MyOrdersView currentUser={resellerUser} />
          )}

          {resellerTab === 'reports' && (
            <DailyReportsView currentUser={resellerUser} />
          )}
        </div>
      </main>

      {/* Sticky Glassmorphic Bottom Navigation Bar */}
      <BottomNav
        activeTab={resellerTab}
        onSelectTab={(tab) => {
          if (tab === 'login') {
            navigate('/login');
          } else {
            setResellerTab(tab);
            if (tab === 'entry') navigate('/place-order');
            else if (tab === 'orders') navigate('/my-orders');
            else if (tab === 'reports') navigate('/daily-reports');
          }
        }}
        isResellerLoggedIn={true}
        resellerName={resellerUser.name}
        onResellerLogout={handleResellerLogout}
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
          setDirectReseller(user);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
