import {
  User,
  Product,
  Order,
  AdSpend,
  DailyReport,
  CourierFraudResult,
  ParsedOrderResult,
  DashboardStats
} from '../types';

export const api = {
  // Admin Secure Auth
  async adminLogin(credentials: { username: string; password: string }): Promise<{ success: boolean; token: string; user: User }> {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Invalid username or password');
    }
    if (data.token) {
      try {
        localStorage.setItem('admin_token', data.token);
      } catch (e) {
        // Safe fallback
      }
    }
    return data;
  },

  async checkAdminSession(): Promise<{ authenticated: boolean; user?: User; token?: string }> {
    const storedToken = typeof localStorage !== 'undefined' ? localStorage.getItem('admin_token') : null;
    const headers: Record<string, string> = {};
    if (storedToken) {
      headers['Authorization'] = `Bearer ${storedToken}`;
      headers['x-admin-session'] = storedToken;
    }

    try {
      const res = await fetch('/api/admin/session', {
        headers,
        credentials: 'include'
      });
      if (!res.ok) {
        return { authenticated: false };
      }
      const data = await res.json();
      return data;
    } catch (e) {
      return { authenticated: false };
    }
  },

  async adminLogout(): Promise<void> {
    const storedToken = typeof localStorage !== 'undefined' ? localStorage.getItem('admin_token') : null;
    const headers: Record<string, string> = {};
    if (storedToken) {
      headers['Authorization'] = `Bearer ${storedToken}`;
      headers['x-admin-session'] = storedToken;
    }

    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers,
        credentials: 'include'
      });
    } catch (e) {
      console.warn('Logout request failed:', e);
    } finally {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('admin_token');
      }
    }
  },

  // Reseller / General Auth
  async login(credentials: { name?: string; phone?: string; email?: string; passcode?: string; role?: string }) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to login');
    }
    return res.json() as Promise<{ user: User; role: string }>;
  },

  // Users / Resellers
  async getUsers(): Promise<User[]> {
    const res = await fetch('/api/users');
    return res.json();
  },

  async createUser(user: Partial<User>): Promise<User> {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create user');
    }
    return res.json();
  },

  async updateUser(uid: string, data: Partial<User>): Promise<User> {
    const res = await fetch(`/api/users/${uid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteUser(uid: string): Promise<void> {
    await fetch(`/api/users/${uid}`, { method: 'DELETE' });
  },

  // Products
  async getProducts(): Promise<Product[]> {
    const res = await fetch('/api/products');
    return res.json();
  },

  async createProduct(product: Partial<Product>): Promise<Product> {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create product');
    }
    return res.json();
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteProduct(id: string): Promise<void> {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
  },

  // Smart Parser
  async parseOrder(text: string): Promise<ParsedOrderResult> {
    const res = await fetch('/api/parse-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    return res.json();
  },

  // Repeat Customer Check
  async checkCustomer(phone: string): Promise<{
    isRepeat: boolean;
    count: number;
    deliveredCount: number;
    returnedCount: number;
    cancelledCount: number;
    orders: Order[];
  }> {
    const res = await fetch(`/api/orders/check-customer?phone=${encodeURIComponent(phone)}`);
    return res.json();
  },

  // Steadfast Fraud Check
  async checkCourierFraud(phone: string): Promise<CourierFraudResult> {
    const res = await fetch('/api/courier/check-fraud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to query courier fraud database');
    }
    return res.json();
  },

  // Orders
  async getOrders(params?: {
    resellerId?: string;
    status?: string;
    search?: string;
    orderType?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ total: number; orders: Order[] }> {
    const query = new URLSearchParams();
    if (params?.resellerId) query.set('resellerId', params.resellerId);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    if (params?.orderType) query.set('orderType', params.orderType);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));

    const res = await fetch(`/api/orders?${query.toString()}`);
    return res.json();
  },

  async createOrder(orderData: any): Promise<Order> {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit order');
    }
    return res.json();
  },

  async updateOrderStatus(
    orderId: string,
    statusOrData: string | { status: string; notes?: string; courierStatus?: string; trackingCode?: string },
    trackingCode?: string,
    notes?: string
  ): Promise<Order> {
    const payload = typeof statusOrData === 'string'
      ? { status: statusOrData, trackingCode, notes }
      : statusOrData;

    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update order status');
    }
    return res.json();
  },

  async deleteOrder(orderId: string): Promise<void> {
    await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
  },

  // Ad Spend
  async getAdSpends(params?: { resellerId?: string; date?: string }): Promise<AdSpend[]> {
    const query = new URLSearchParams();
    if (params?.resellerId) query.set('resellerId', params.resellerId);
    if (params?.date) query.set('date', params.date);
    const res = await fetch(`/api/ad-spend?${query.toString()}`);
    return res.json();
  },

  async createAdSpend(data: Partial<AdSpend>): Promise<AdSpend> {
    const res = await fetch('/api/ad-spend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save ad spend');
    }
    return res.json();
  },

  async updateAdSpend(id: string, data: Partial<AdSpend>): Promise<AdSpend> {
    const res = await fetch(`/api/ad-spend/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteAdSpend(id: string): Promise<void> {
    await fetch(`/api/ad-spend/${id}`, { method: 'DELETE' });
  },

  // Daily Reports
  async getDailyReports(resellerId?: string): Promise<DailyReport[]> {
    const query = resellerId ? `?resellerId=${resellerId}` : '';
    const res = await fetch(`/api/daily-reports${query}`);
    return res.json();
  },

  async createDailyReport(data: Partial<DailyReport>): Promise<DailyReport> {
    const res = await fetch('/api/daily-reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit daily report');
    }
    return res.json();
  },

  // Dashboard Stats
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch('/api/dashboard/stats');
    return res.json();
  }
};

export function formatBDT(amount: number): string {
  return `৳${(amount || 0).toLocaleString('en-IN')}`;
}
