export type UserRole = 'admin' | 'reseller';
export type UserStatus = 'active' | 'disabled';

export interface User {
  uid: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export type ProductStatus = 'active' | 'inactive';

export interface Product {
  id: string;
  name: string;
  sku?: string;
  cost: number; // Cost of product in BDT
  sellingPrice: number; // Selling price to customer in BDT
  packagingCost: number; // Packaging cost in BDT
  profitBeforeAd: number; // Calculated: sellingPrice - cost - packagingCost
  status: ProductStatus;
  isDefault?: boolean; // Admin-configured default product
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number; // Snapshot of selling price at order
  costAtOrder: number; // Snapshot of product cost at order
  packagingAtOrder: number; // Snapshot of packaging cost at order
}

export type OrderType = 'direct' | 'followup';
export type OrderStatus = 'pending' | 'in_review' | 'courier_shipped' | 'delivered' | 'cancelled' | 'returned';

export interface CustomerDetails {
  name: string;
  phone: string;
  location: string;
  district: string;
  area?: string;
}

export interface Order {
  orderId: string;
  resellerId: string;
  resellerName: string;
  customer: CustomerDetails;
  products: OrderItem[];
  deliveryCharge: number;
  codAmount: number; // (sum of qty * unitPrice) + deliveryCharge
  orderType: OrderType;
  profitBeforeAd: number; // Total revenue - Total product cost - Total packaging cost - Delivery cost
  status: OrderStatus;
  notes?: string;
  trackingCode?: string;
  courierStatus?: string;
  createdAt: string;
  updatedAt?: string;
}

export type AdPlatform = 'Facebook' | 'TikTok' | 'Google' | 'YouTube' | 'Instagram' | 'Other';

export interface AdSpend {
  id: string;
  resellerId: string;
  resellerName: string;
  date: string; // YYYY-MM-DD
  platform: AdPlatform;
  amount: number;
  notes?: string;
}

export interface DailyReport {
  id: string;
  resellerId: string;
  resellerName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  totalSales: number;
  totalAdSpend: number;
  totalOrdersCount: number;
  notes?: string;
  createdAt: string;
}

export interface CourierFraudResult {
  phone: string;
  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  returnedOrders: number;
  successRate: number; // e.g., 94.5%
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  courierSource: string; // e.g. 'Steadfast Courier API'
  message: string;
  repeatCustomerInSystem?: {
    isRepeat: boolean;
    count: number;
    deliveredCount: number;
    returnedCount: number;
  };
}

export interface ParsedOrderResult {
  rawText: string;
  customerName?: string;
  phone?: string;
  isValidPhone: boolean;
  address?: string;
  district?: string;
  area?: string;
  detectedProducts: Array<{
    productId?: string;
    productName: string;
    qty: number;
    suggestedPrice?: number;
  }>;
  suggestedDeliveryCharge: number;
  isFreeDeliveryEligible: boolean;
  codAmount?: number;
  missingFields: string[]; // e.g. ['Customer Name', '11-Digit BD Phone', 'Address']
  hasErrors: boolean;
}

export interface ResellerPerformanceMetric {
  resellerId: string;
  resellerName: string;
  resellerPhone: string;
  status: UserStatus;
  totalOrders: number;
  deliveredOrders: number;
  pendingOrders: number;
  returnedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  totalOrderProfitBeforeAd: number;
  totalAdSpend: number;
  estimatedProfit: number; // totalOrderProfitBeforeAd - totalAdSpend
  returnRate: number; // (returned / totalOrders) * 100
  directOrders: number;
  followupOrders: number;
}

export interface DashboardStats {
  totalEstimatedProfit: number; // Sum of All Reseller Estimated Profits
  totalOrders: number;
  totalRevenue: number;
  totalAdSpend: number;
  totalProductCost: number;
  totalPackagingCost: number;
  totalDeliveryCost: number;
  orderProfitBeforeAdTotal: number;
  deliveredOrdersCount: number;
  returnedOrdersCount: number;
  pendingOrdersCount: number;
  directOrdersCount: number;
  followupOrdersCount: number;
  resellerBreakdown: ResellerPerformanceMetric[];
}
