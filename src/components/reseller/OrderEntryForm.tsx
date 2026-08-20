import React, { useState, useEffect, useMemo, useId, useRef } from 'react';
import {
  User,
  Product,
  Order,
  CourierFraudResult,
  ParsedOrderResult,
  OrderType
} from '../../types';
import { api, formatBDT } from '../../lib/api';
import { normalizeBDPhone, isValidBDPhone, parseUnstructuredOrderText } from '../../lib/parser';
import { OrderConfirmationModal } from './OrderConfirmationModal';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Phone,
  User as UserIcon,
  MapPin,
  Package,
  Plus,
  Minus,
  Trash2,
  Truck,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Send,
  Zap,
  Info,
  Check,
  Star
} from 'lucide-react';

interface OrderEntryFormProps {
  currentUser: User;
  availableProducts: Product[];
  onOrderCreated: (order: Order) => void;
}

export const OrderEntryForm: React.FC<OrderEntryFormProps> = ({
  currentUser,
  availableProducts,
  onOrderCreated
}) => {
  const pasteId = useId();
  const nameId = useId();
  const phoneId = useId();
  const addressId = useId();
  const notesId = useId();

  // 1. Raw pasted unstructured text
  const [rawText, setRawText] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  // 2. Structured Form State (District and Area removed as requested; single consolidated address)
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('direct');
  const [notes, setNotes] = useState('');

  // 3. Products Selected (Horizontal Toggle Chips / Cards)
  const [selectedItems, setSelectedItems] = useState<Array<{
    productId: string;
    name: string;
    qty: number;
    unitPrice: number;
    costAtOrder: number;
    packagingAtOrder: number;
  }>>([]);

  // 4. Delivery Charge State & Manual Override
  // Hardcoded default delivery selection: "Other District" (৳120)
  const [deliveryCharge, setDeliveryCharge] = useState<number>(120);
  const [isManualDeliveryOverride, setIsManualDeliveryOverride] = useState<boolean>(false);

  // 5. Automated Checks: Repeat Customer & Steadfast Courier Fraud
  const [repeatCustomerInfo, setRepeatCustomerInfo] = useState<{
    isRepeat: boolean;
    count: number;
    deliveredCount: number;
    returnedCount: number;
    orders: Order[];
  } | null>(null);
  const [isCheckingRepeat, setIsCheckingRepeat] = useState(false);

  const [courierFraudResult, setCourierFraudResult] = useState<CourierFraudResult | null>(null);
  const [isCheckingFraud, setIsCheckingFraud] = useState(false);

  // 6. Validation & Submitting
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [formSubmittedAttempt, setFormSubmittedAttempt] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  // Auto-Select Default Product on initial load
  useEffect(() => {
    if (selectedItems.length === 0 && availableProducts.length > 0) {
      const defaultProd = availableProducts.find(p => p.isDefault && p.status === 'active')
        || availableProducts.find(p => p.status === 'active')
        || availableProducts[0];

      if (defaultProd) {
        setSelectedItems([
          {
            productId: defaultProd.id,
            name: defaultProd.name,
            qty: 1,
            unitPrice: defaultProd.sellingPrice,
            costAtOrder: defaultProd.cost,
            packagingAtOrder: defaultProd.packagingCost
          }
        ]);
      }
    }
  }, [availableProducts]);

  // Derived financial & quantity metrics
  const totalItemQty = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + (item.qty || 1), 0);
  }, [selectedItems]);

  const productTotalRevenue = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + (item.unitPrice * (item.qty || 1)), 0);
  }, [selectedItems]);

  const totalProductCost = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + (item.costAtOrder * (item.qty || 1)), 0);
  }, [selectedItems]);

  const totalPackagingCost = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + (item.packagingAtOrder * (item.qty || 1)), 0);
  }, [selectedItems]);

  // Delivery Charge Auto Rules:
  // Default = Other District (৳120)
  // If total item quantity >= 2 => Auto Free Delivery (৳0)
  // If items < 2 and not manually overridden => Default back to ৳120
  useEffect(() => {
    if (isManualDeliveryOverride) return;

    if (totalItemQty >= 2) {
      setDeliveryCharge(0);
    } else {
      setDeliveryCharge(120);
    }
  }, [totalItemQty, isManualDeliveryOverride]);

  // COD Amount = Product Total + Delivery Charge
  const codAmount = productTotalRevenue + deliveryCharge;

  // Order Profit Before Ad Cost = Total Product Revenue - Total Product Cost - Total Packaging Cost - Delivery Cost
  const estimatedProfitBeforeAd = productTotalRevenue - totalProductCost - totalPackagingCost - deliveryCharge;

  // Real-time missing fields validator
  useEffect(() => {
    const missing: string[] = [];
    if (!customerName || customerName.trim().length < 2) {
      missing.push('Customer Name');
    }
    const cleanPhone = normalizeBDPhone(phone);
    if (!cleanPhone || !isValidBDPhone(cleanPhone)) {
      missing.push('Valid 11-digit BD Phone (01XXXXXXXXX)');
    }
    if (!location || location.trim().length < 4) {
      missing.push('Full Delivery Address');
    }
    if (selectedItems.length === 0) {
      missing.push('At least 1 Product Item');
    }
    setMissingFields(missing);
  }, [customerName, phone, location, selectedItems]);

  // AUTOMATIC EXECUTION: Debounced Courier Fraud & Customer History Check on Phone Entry
  const checkTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const clean = normalizeBDPhone(phone);

    if (checkTimeoutRef.current) {
      clearTimeout(checkTimeoutRef.current);
    }

    if (isValidBDPhone(clean)) {
      setIsCheckingFraud(true);
      setIsCheckingRepeat(true);

      checkTimeoutRef.current = setTimeout(async () => {
        try {
          const [fraudRes, customerRes] = await Promise.allSettled([
            api.checkCourierFraud(clean),
            api.checkCustomer(clean)
          ]);

          if (fraudRes.status === 'fulfilled') {
            setCourierFraudResult(fraudRes.value);
          }
          if (customerRes.status === 'fulfilled') {
            setRepeatCustomerInfo(customerRes.value);
          }
        } catch (e) {
          console.warn('Auto fraud check error:', e);
        } finally {
          setIsCheckingFraud(false);
          setIsCheckingRepeat(false);
        }
      }, 350);
    } else {
      setRepeatCustomerInfo(null);
      setCourierFraudResult(null);
      setIsCheckingFraud(false);
      setIsCheckingRepeat(false);
    }

    return () => {
      if (checkTimeoutRef.current) {
        clearTimeout(checkTimeoutRef.current);
      }
    };
  }, [phone]);

  // Smart Unstructured Text Parser
  const handleParseText = async (textToParse: string) => {
    if (!textToParse.trim()) return;
    setIsParsing(true);
    try {
      const res: ParsedOrderResult = await api.parseOrder(textToParse);
      if (res.customerName) setCustomerName(res.customerName);
      if (res.phone) {
        setPhone(res.phone);
      }
      if (res.address) setLocation(res.address);

      // Match products
      if (res.detectedProducts && res.detectedProducts.length > 0) {
        const mappedItems = res.detectedProducts.map(p => {
          const catalog = availableProducts.find(
            cp => cp.id === p.productId || cp.name.toLowerCase().includes(p.productName.toLowerCase())
          );
          return {
            productId: catalog ? catalog.id : (availableProducts[0]?.id || 'prod-custom'),
            name: catalog ? catalog.name : p.productName,
            qty: p.qty || 1,
            unitPrice: catalog ? catalog.sellingPrice : 1250,
            costAtOrder: catalog ? catalog.cost : 450,
            packagingAtOrder: catalog ? catalog.packagingCost : 35
          };
        });
        setSelectedItems(mappedItems);
      }

      // Check order type keywords in raw text
      if (/followup|follow-up|ফলোআপ|মেসেজ|পুরাতন|রিপিট/i.test(textToParse)) {
        setOrderType('followup');
      } else {
        setOrderType('direct');
      }

      if (res.suggestedDeliveryCharge !== undefined && !isManualDeliveryOverride) {
        setDeliveryCharge(res.suggestedDeliveryCharge);
      }
    } catch (e) {
      console.warn('Parser error, using fallback parser:', e);
      const fallback = parseUnstructuredOrderText(textToParse, availableProducts);
      if (fallback.customerName) setCustomerName(fallback.customerName);
      if (fallback.phone) setPhone(fallback.phone);
      if (fallback.address) setLocation(fallback.address);
    } finally {
      setIsParsing(false);
    }
  };

  // Horizontal Toggle Chip helper for products
  const handleToggleProduct = (product: Product) => {
    setSelectedItems(prev => {
      const existsIndex = prev.findIndex(item => item.productId === product.id);
      if (existsIndex > -1) {
        // If already selected and only 1 item in total cart, keep or allow removing
        if (prev.length === 1 && prev[0].qty === 1) {
          // If it's the only one, toggle quantity to 2
          return [{ ...prev[0], qty: 2 }];
        }
        // Remove from selection
        return prev.filter((_, i) => i !== existsIndex);
      } else {
        // Add to selection
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            qty: 1,
            unitPrice: product.sellingPrice,
            costAtOrder: product.cost,
            packagingAtOrder: product.packagingCost
          }
        ];
      }
    });
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setSelectedItems(prev => {
      const next = [...prev];
      const newQty = next[index].qty + delta;
      if (newQty <= 0) {
        next.splice(index, 1);
      } else {
        next[index].qty = newQty;
      }
      return next;
    });
  };

  const handleRemoveProduct = (index: number) => {
    setSelectedItems(prev => prev.filter((_, i) => i !== index));
  };

  // Submit Order Handler
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmittedAttempt(true);
    setServerError(null);

    if (missingFields.length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        resellerId: currentUser.uid,
        resellerName: currentUser.name,
        customer: {
          name: customerName.trim(),
          phone: normalizeBDPhone(phone),
          location: location.trim(),
          district: 'Other District', // Consolidated address
          area: ''
        },
        products: selectedItems,
        deliveryCharge,
        orderType,
        notes: notes.trim()
      };

      const newOrder = await api.createOrder(orderPayload);
      onOrderCreated(newOrder);
      setCreatedOrder(newOrder);
    } catch (err: any) {
      setServerError(err.message || 'Failed to submit order');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset Form for New Order
  const handleResetForNewOrder = () => {
    setCreatedOrder(null);
    setRawText('');
    setCustomerName('');
    setPhone('');
    setLocation('');
    setNotes('');
    setOrderType('direct');
    setIsManualDeliveryOverride(false);
    setRepeatCustomerInfo(null);
    setCourierFraudResult(null);
    setFormSubmittedAttempt(false);
    setServerError(null);
    setDeliveryCharge(120);

    const defaultProd = availableProducts.find(p => p.isDefault && p.status === 'active')
      || availableProducts.find(p => p.status === 'active')
      || availableProducts[0];

    if (defaultProd) {
      setSelectedItems([
        {
          productId: defaultProd.id,
          name: defaultProd.name,
          qty: 1,
          unitPrice: defaultProd.sellingPrice,
          costAtOrder: defaultProd.cost,
          packagingAtOrder: defaultProd.packagingCost
        }
      ]);
    }
  };

  return (
    <div id="order-entry-container" className="max-w-3xl mx-auto pb-24 space-y-4">
      {/* Reseller Info Banner */}
      <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-md shadow-blue-600/20">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <h1 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
              <span>{currentUser.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                Reseller
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-mono">
              {currentUser.phone} • Quick Order Entry
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetForNewOrder}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Reset Form</span>
        </button>
      </div>

      {/* SECTION 1: UNSTRUCTURED TEXT PARSER */}
      <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs sm:text-sm font-bold text-slate-900">
              Smart Message Parser
            </h2>
          </div>

          <button
            type="button"
            id="btn-auto-parse"
            disabled={!rawText.trim() || isParsing}
            onClick={() => handleParseText(rawText)}
            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 transition-all active:scale-95"
          >
            {isParsing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Extracting...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Auto-Extract Fields</span>
              </>
            )}
          </button>
        </div>

        <div className="relative">
          <label htmlFor={pasteId} className="sr-only">Paste Customer Order Text</label>
          <textarea
            id={pasteId}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            onBlur={() => {
              if (rawText.trim() && !customerName) {
                handleParseText(rawText);
              }
            }}
            placeholder="Paste messenger/WhatsApp text (Name, 11-digit phone, address)..."
            rows={3}
            className="w-full bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl p-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 font-mono resize-y transition-all"
          />
        </div>
      </div>

      {/* ERROR BANNER: Missing Required Fields */}
      {missingFields.length > 0 && (formSubmittedAttempt || rawText.trim().length > 10) && (
        <div
          id="missing-info-banner"
          className="backdrop-blur-md bg-amber-50/90 border border-amber-300/80 rounded-2xl p-4 text-amber-950 shadow-md shadow-amber-900/5 animate-in slide-in-from-top-2"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-900 text-xs sm:text-sm">
                Incomplete Order Details ({missingFields.length} missing)
              </h3>
              <ul className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                {missingFields.map((field, idx) => (
                  <li
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/90 border border-amber-300 text-amber-900 font-medium text-[11px]"
                  >
                    <span className="w-1 h-1 rounded-full bg-amber-500" />
                    <span>{field}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: STRUCTURED ORDER FORM */}
      <form onSubmit={handleSubmitOrder} className="space-y-4">
        {/* Customer Information Card */}
        <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-blue-600" />
              <span>Customer Details</span>
            </h2>

            {/* Order Type Toggle */}
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
              <button
                type="button"
                id="btn-order-type-direct"
                onClick={() => setOrderType('direct')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  orderType === 'direct'
                    ? 'bg-white text-blue-600 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Direct Order
              </button>
              <button
                type="button"
                id="btn-order-type-followup"
                onClick={() => setOrderType('followup')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  orderType === 'followup'
                    ? 'bg-white text-amber-700 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Follow-up
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Customer Name */}
            <div>
              <label htmlFor={nameId} className="block text-xs font-semibold text-slate-700 mb-1">
                Customer Name <span className="text-rose-500">*</span>
              </label>
              <input
                id={nameId}
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. MD Kamrul Hasan"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400"
              />
            </div>

            {/* Phone Number with BD Validation & Automatic Fraud Check */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor={phoneId} className="block text-xs font-semibold text-slate-700">
                  Phone <span className="text-rose-500">* (11 Digits)</span>
                </label>
                {isValidBDPhone(normalizeBDPhone(phone)) ? (
                  <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-blue-600" /> Valid BD Number
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">
                    Must be 01XXXXXXXXX
                  </span>
                )}
              </div>

              <div className="relative">
                <input
                  id={phoneId}
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  maxLength={14}
                  className={`w-full bg-slate-50 border ${
                    isValidBDPhone(normalizeBDPhone(phone))
                      ? 'border-blue-400 focus:border-blue-500 focus:bg-white'
                      : 'border-slate-200 focus:border-slate-400 focus:bg-white'
                  } focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-900 font-mono placeholder-slate-400`}
                />
                {isCheckingFraud && (
                  <div className="absolute right-3 top-2.5 flex items-center gap-1 text-slate-400 text-[10px]">
                    <RefreshCw className="w-3 h-3 animate-spin text-blue-600" />
                    <span>Checking...</span>
                  </div>
                )}
              </div>
            </div>

            {/* AUTOMATED INLINE COURIER FRAUD RESULT & REPEAT CUSTOMER BADGE */}
            {courierFraudResult && (
              <div
                className={`sm:col-span-2 rounded-xl p-3 text-xs border transition-all ${
                  courierFraudResult.riskLevel === 'LOW'
                    ? 'bg-blue-50/70 border-blue-200 text-blue-950'
                    : courierFraudResult.riskLevel === 'MEDIUM'
                    ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                    : 'bg-rose-50/80 border-rose-200 text-rose-950'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    {courierFraudResult.riskLevel === 'LOW' ? (
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                    )}
                    <span>Courier Fraud Check: {courierFraudResult.riskLevel} RISK</span>
                  </div>
                  <span className="font-mono font-bold text-[11px] bg-white px-2 py-0.5 rounded border border-slate-200">
                    {courierFraudResult.successRate}% Delivery Rate
                  </span>
                </div>

                <div className="flex items-center justify-between my-1.5 bg-white/80 px-3 py-1.5 rounded-lg font-mono text-[11px] border border-slate-200/60">
                  <span>Total: <strong>{courierFraudResult.totalOrders}</strong></span>
                  <span className="text-emerald-700">Delivered: <strong>{courierFraudResult.deliveredOrders}</strong></span>
                  <span className="text-rose-700">Returned: <strong>{courierFraudResult.returnedOrders}</strong></span>
                </div>

                <p className="text-[10px] text-slate-600 leading-tight">
                  {courierFraudResult.message}
                </p>
              </div>
            )}

            {repeatCustomerInfo && repeatCustomerInfo.isRepeat && (
              <div className="sm:col-span-2 bg-blue-50/60 border border-blue-200/80 rounded-xl p-2.5 text-xs text-blue-900 flex items-center justify-between">
                <span className="text-[11px]">
                  <strong>Repeat Buyer:</strong> {repeatCustomerInfo.count} past order(s) ({repeatCustomerInfo.deliveredCount} delivered, {repeatCustomerInfo.returnedCount} returned)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 rounded text-blue-800">
                  {repeatCustomerInfo.returnedCount === 0 ? 'Trusted' : 'Review History'}
                </span>
              </div>
            )}

            {/* CONSOLIDATED FULL DELIVERY ADDRESS (District & Area dropdowns removed) */}
            <div className="sm:col-span-2">
              <label htmlFor={addressId} className="block text-xs font-semibold text-slate-700 mb-1">
                Full Delivery Address <span className="text-rose-500">*</span>
              </label>
              <textarea
                id={addressId}
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                rows={2}
                placeholder="House, Road, Area/Village, Thana, District"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: PRODUCT SELECTION & HORIZONTAL TOGGLE CHIPS */}
        <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h2 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-600" />
                <span>Select Products</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Single-tap toggle cards from catalog. Admin default product auto-selected.
              </p>
            </div>

            <span className="text-xs font-mono font-bold bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200 text-blue-700">
              {totalItemQty} Item{totalItemQty !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Horizontal Toggle Cards / Chips */}
          <div className="overflow-x-auto pb-1 -mx-1 px-1">
            <div className="flex gap-2 min-w-max">
              {availableProducts.map((p) => {
                const isSelected = selectedItems.some(item => item.productId === p.id);
                const selectedItem = selectedItems.find(item => item.productId === p.id);

                return (
                  <button
                    key={p.id}
                    type="button"
                    id={`toggle-prod-${p.id}`}
                    onClick={() => handleToggleProduct(p)}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between w-48 shrink-0 ${
                      isSelected
                        ? 'bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-slate-400 font-mono">{p.sku || 'SKU'}</span>
                        {p.isDefault && (
                          <span className="text-[9px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-blue-600 text-blue-600" />
                            Default
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                        {p.name}
                      </h4>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Price</span>
                        <strong className="font-mono text-xs text-slate-900">{formatBDT(p.sellingPrice)}</strong>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block">Profit</span>
                        <strong className="font-mono text-xs text-emerald-700">{formatBDT(p.profitBeforeAd)}</strong>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 font-bold text-blue-700">
                          <Check className="w-3.5 h-3.5 text-blue-600 stroke-[3]" />
                          Qty: {selectedItem?.qty}
                        </span>
                      ) : (
                        <span className="text-slate-400 flex items-center gap-1">
                          <Plus className="w-3 h-3" /> Tap to Add
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Line Items Quantity Controls */}
          {selectedItems.length > 0 && (
            <div className="space-y-2 pt-2">
              {selectedItems.map((item, index) => (
                <div
                  key={index}
                  className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{item.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {formatBDT(item.unitPrice)} each
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(index, -1)}
                      className="w-5 h-5 rounded flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-mono font-bold text-xs text-slate-900">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(index, 1)}
                      className="w-5 h-5 rounded flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="w-20 text-right font-mono font-bold text-xs text-blue-600">
                    {formatBDT(item.unitPrice * item.qty)}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveProduct(index)}
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 4: DELIVERY RULES & COD */}
        <div className="backdrop-blur-md bg-white/75 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-blue-600" />
              <span>Delivery Charge & COD</span>
            </h2>

            {totalItemQty >= 2 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                🎉 Auto Free Delivery (Items ≥ 2)
              </span>
            )}
          </div>

          {/* Delivery Presets: Other District ৳120 (Default), Inside Dhaka ৳60, Free ৳0 */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              id="btn-delivery-other"
              onClick={() => {
                setIsManualDeliveryOverride(true);
                setDeliveryCharge(120);
              }}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                deliveryCharge === 120
                  ? 'bg-blue-50/90 border-blue-500 text-blue-950 font-bold ring-1 ring-blue-500 shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="text-[11px]">Other District</div>
              <div className="font-mono text-xs sm:text-sm font-bold text-blue-600">৳120 (Default)</div>
            </button>

            <button
              type="button"
              id="btn-delivery-dhaka"
              onClick={() => {
                setIsManualDeliveryOverride(true);
                setDeliveryCharge(60);
              }}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                deliveryCharge === 60
                  ? 'bg-blue-50/90 border-blue-500 text-blue-950 font-bold ring-1 ring-blue-500 shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="text-[11px]">Inside Dhaka</div>
              <div className="font-mono text-xs sm:text-sm font-bold text-blue-600">৳60</div>
            </button>

            <button
              type="button"
              id="btn-delivery-free"
              onClick={() => {
                setIsManualDeliveryOverride(true);
                setDeliveryCharge(0);
              }}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                deliveryCharge === 0
                  ? 'bg-blue-50/90 border-blue-500 text-blue-950 font-bold ring-1 ring-blue-500 shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="text-[11px]">Free Delivery</div>
              <div className="font-mono text-xs sm:text-sm font-bold text-blue-600">৳0</div>
            </button>
          </div>

          {/* Notes input */}
          <div>
            <label htmlFor={notesId} className="block text-xs font-semibold text-slate-700 mb-1">
              Order Notes / Delivery Instructions
            </label>
            <input
              id={notesId}
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Call before delivery, delivery in afternoon"
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400"
            />
          </div>
        </div>

        {/* SECTION 5: FINANCIAL SUMMARY & SUBMIT */}
        <div className="backdrop-blur-md bg-white/80 border border-white/40 rounded-2xl p-4 sm:p-5 shadow-lg shadow-blue-900/5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-100">
            {/* COD Total breakdown */}
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Product Revenue:</span>
                <span className="font-mono font-semibold text-slate-900">{formatBDT(productTotalRevenue)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charge:</span>
                <span className="font-mono font-semibold text-blue-600">{formatBDT(deliveryCharge)}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-bold text-slate-900">
                <span>Total COD:</span>
                <span className="font-mono text-blue-600 text-base font-extrabold">{formatBDT(codAmount)}</span>
              </div>
            </div>

            {/* Profit preview according to critical formula */}
            <div className="bg-blue-50/50 border border-blue-200/60 rounded-xl p-2.5 text-xs space-y-0.5">
              <span className="font-semibold text-slate-700 block text-[11px]">
                Estimated Order Profit (Before Ad):
              </span>
              <div className="flex justify-between text-slate-500 text-[10px]">
                <span>Total Cost + Pkg + Delivery:</span>
                <span className="font-mono text-slate-700">
                  -{formatBDT(totalProductCost + totalPackagingCost + deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-blue-200/60 font-bold text-emerald-800 text-xs">
                <span>Estimated Profit:</span>
                <span className="font-mono text-sm font-bold text-emerald-700">
                  {formatBDT(estimatedProfitBeforeAd)}
                </span>
              </div>
            </div>
          </div>

          {serverError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {serverError}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            id="btn-submit-order"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all active:scale-98"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Recording Order...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>CONFIRM RESELLER ORDER ({formatBDT(codAmount)})</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Confirmation Modal */}
      {createdOrder && (
        <OrderConfirmationModal
          order={createdOrder}
          onCloseAndNewOrder={handleResetForNewOrder}
        />
      )}
    </div>
  );
};
