import { BD_DISTRICTS, DHAKA_AREAS } from './constants';
import { ParsedOrderResult, Product } from '../types';

export function normalizeBDPhone(rawPhone: string): string {
  if (!rawPhone) return '';
  // Strip non-digits
  let cleaned = rawPhone.replace(/\D/g, '');
  // If starts with 880, strip 88
  if (cleaned.startsWith('880')) {
    cleaned = cleaned.substring(2);
  }
  return cleaned;
}

export function isValidBDPhone(phone: string): boolean {
  const normalized = normalizeBDPhone(phone);
  return /^01[3-9]\d{8}$/.test(normalized);
}

export function parseUnstructuredOrderText(
  text: string,
  availableProducts: Product[] = []
): ParsedOrderResult {
  const result: ParsedOrderResult = {
    rawText: text,
    isValidPhone: false,
    detectedProducts: [],
    suggestedDeliveryCharge: 120, // default Other District
    isFreeDeliveryEligible: false,
    missingFields: [],
    hasErrors: false
  };

  if (!text || !text.trim()) {
    result.missingFields = ['Customer Name', '11-Digit BD Phone (01XXXXXXXXX)', 'Full Delivery Address', 'Product Selection'];
    result.hasErrors = true;
    return result;
  }

  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  // 1. Detect Bangladesh Phone Number
  // Look for 01[3-9] with 8 following digits, or with spaces / hyphens / +88 prefix
  const phoneRegex = /(?:\+?88\s*?)?(01[3-9](?:[\s-]?\d){8})/g;
  const phoneMatches = text.match(phoneRegex);
  if (phoneMatches && phoneMatches.length > 0) {
    const candidate = normalizeBDPhone(phoneMatches[0]);
    if (isValidBDPhone(candidate)) {
      result.phone = candidate;
      result.isValidPhone = true;
    }
  }

  // 2. Identify District & Area
  let detectedDistrict = '';
  let detectedArea = '';

  const lowerText = text.toLowerCase();

  // Check Dhaka areas first
  for (const area of DHAKA_AREAS) {
    if (lowerText.includes(area.toLowerCase())) {
      detectedArea = area;
      detectedDistrict = 'Dhaka';
      break;
    }
  }

  // Check 64 BD Districts
  if (!detectedDistrict) {
    for (const district of BD_DISTRICTS) {
      if (lowerText.includes(district.toLowerCase())) {
        detectedDistrict = district;
        break;
      }
    }
  }

  // If still not matched, check keywords like "dhaka", "ctg", "chittagong"
  if (!detectedDistrict) {
    if (lowerText.includes('dhaka') || lowerText.includes('ঢাকা')) {
      detectedDistrict = 'Dhaka';
    } else if (lowerText.includes('chittagong') || lowerText.includes('ctg') || lowerText.includes('চট্টগ্রাম')) {
      detectedDistrict = 'Chattogram';
    } else if (lowerText.includes('sylhet') || lowerText.includes('সিলেট')) {
      detectedDistrict = 'Sylhet';
    }
  }

  result.district = detectedDistrict || '';
  result.area = detectedArea || '';

  // 3. Detect Customer Name
  // Common patterns: "Name: MD X", "নাম: X", "Customer: X", or first non-empty line without numbers
  let foundName = '';
  for (const line of lines) {
    const nameMatch = line.match(/(?:name|customer|নাম|গ্রাহক|recipient)\s*[:=-]\s*(.+)/i);
    if (nameMatch && nameMatch[1]) {
      foundName = nameMatch[1].trim();
      break;
    }
  }

  if (!foundName) {
    // Try to find the line that doesn't contain phone number or address markers
    for (const line of lines) {
      const clean = line.replace(/[^a-zA-Z\s]/g, '').trim();
      const hasDigits = /\d/.test(line);
      const isHeader = /order|invoice|details|delivery|address|phone|tk|৳/i.test(line);
      if (!hasDigits && !isHeader && clean.length >= 3 && clean.length <= 40) {
        foundName = line.trim();
        break;
      }
    }
  }

  result.customerName = foundName;

  // 4. Extract Address
  let foundAddress = '';
  for (const line of lines) {
    const addrMatch = line.match(/(?:address|location|ঠিকানা|বাসা|রোড|এড্রেস)\s*[:=-]\s*(.+)/i);
    if (addrMatch && addrMatch[1]) {
      foundAddress = addrMatch[1].trim();
      break;
    }
  }

  if (!foundAddress) {
    // Collect lines that contain location keywords or house/road/sector/bazar/district
    const addrLines = lines.filter(line => {
      const isNameLine = foundName && line.includes(foundName);
      const isPhoneLine = result.phone && line.includes(result.phone);
      const isProductLine = /earbuds|watch|power bank|keyboard|dashcam|qty|৳|tk|cod|price|দাম|পণ্য/i.test(line);
      if (isNameLine || isPhoneLine || isProductLine) return false;
      return /road|sector|house|flat|block|bazar|thana|district|moholla|post|village|গ্রাম|থানা|জেলা|রোড|বাসা|ফ্ল্যাট/i.test(line) ||
             (line.length > 12 && !/^(order|cod|date|total)/i.test(line));
    });
    if (addrLines.length > 0) {
      foundAddress = addrLines.join(', ');
    }
  }

  result.address = foundAddress;

  // 5. Detect Products & Quantities
  const detectedProducts: Array<{ productId?: string; productName: string; qty: number; suggestedPrice?: number }> = [];

  // Match against catalog
  for (const prod of availableProducts) {
    const prodNameKeywords = prod.name.toLowerCase().split(' ').filter(w => w.length > 2);
    // check if prompt text matches major keywords
    const matchCount = prodNameKeywords.filter(k => lowerText.includes(k)).length;
    if (matchCount >= 2 || lowerText.includes(prod.name.toLowerCase()) || (prod.sku && lowerText.includes(prod.sku.toLowerCase()))) {
      // Find quantity near product mention
      let qty = 1;
      const qtyRegex = new RegExp(`(?:${prodNameKeywords.slice(0, 2).join('|')})[^\\n\\d]*?(\\d+)\\s*(?:pcs|pc|ta|টি|qty|piece)?`, 'i');
      const qMatch = text.match(qtyRegex);
      if (qMatch && parseInt(qMatch[1], 10) > 0 && parseInt(qMatch[1], 10) <= 20) {
        qty = parseInt(qMatch[1], 10);
      }
      detectedProducts.push({
        productId: prod.id,
        productName: prod.name,
        qty,
        suggestedPrice: prod.sellingPrice
      });
    }
  }

  // If no catalog product matched, look for generic product patterns: "Product: X", "Item: X", "1x Earbuds"
  if (detectedProducts.length === 0) {
    for (const line of lines) {
      const prodLineMatch = line.match(/(?:product|item|পণ্য|আইটেম)\s*[:=-]\s*(.+)/i);
      if (prodLineMatch && prodLineMatch[1]) {
        const itemText = prodLineMatch[1].trim();
        let qty = 1;
        const qtyM = itemText.match(/(\d+)\s*(?:pcs|pc|ta|টি|qty)/i);
        if (qtyM) qty = parseInt(qtyM[1], 10);

        // Try to match best available product
        const matchedProd = availableProducts.find(p => itemText.toLowerCase().includes(p.name.toLowerCase().substring(0, 5)));
        detectedProducts.push({
          productId: matchedProd ? matchedProd.id : (availableProducts[0]?.id || 'custom-1'),
          productName: matchedProd ? matchedProd.name : itemText,
          qty: qty || 1,
          suggestedPrice: matchedProd ? matchedProd.sellingPrice : 1250
        });
      }
    }
  }

  // Fallback to first available product if none found
  if (detectedProducts.length === 0 && availableProducts.length > 0) {
    detectedProducts.push({
      productId: availableProducts[0].id,
      productName: availableProducts[0].name,
      qty: 1,
      suggestedPrice: availableProducts[0].sellingPrice
    });
  }

  result.detectedProducts = detectedProducts;

  // 6. Delivery Charge & Free Delivery Logic
  // Total items quantity
  const totalItemQty = detectedProducts.reduce((sum, p) => sum + (p.qty || 1), 0);
  const isDhaka = result.district.toLowerCase() === 'dhaka';

  if (totalItemQty >= 2) {
    result.suggestedDeliveryCharge = 0;
    result.isFreeDeliveryEligible = true;
  } else if (isDhaka) {
    result.suggestedDeliveryCharge = 60;
  } else {
    result.suggestedDeliveryCharge = 120;
  }

  // 7. Missing fields check & Problem in order :( flag
  if (!result.customerName || result.customerName.length < 2) {
    result.missingFields.push('Customer Name');
  }

  if (!result.phone || !result.isValidPhone) {
    result.missingFields.push('Valid 11-Digit BD Phone (e.g. 01712345678)');
  }

  if (!result.address || result.address.length < 4) {
    result.missingFields.push('Customer Address / Location');
  }

  if (!result.district) {
    result.missingFields.push('District (e.g. Dhaka, Chattogram)');
  }

  if (result.detectedProducts.length === 0) {
    result.missingFields.push('At least 1 Product');
  }

  result.hasErrors = result.missingFields.length > 0;

  return result;
}

export function formatOrderClipboardText(order: {
  orderId: string;
  resellerName: string;
  customer: { name: string; phone: string; location: string; district: string; area?: string };
  products: Array<{ name: string; qty: number; unitPrice: number }>;
  deliveryCharge: number;
  codAmount: number;
  orderType: string;
  notes?: string;
}): string {
  const itemsText = order.products
    .map(p => `• ${p.name} × ${p.qty} (৳${p.unitPrice} each)`)
    .join('\n');

  return `📦 *RESELLER ORDER CONFIRMATION*
━━━━━━━━━━━━━━━━━━━━━
🆔 *Order ID:* ${order.orderId}
👤 *Reseller:* ${order.resellerName}
📅 *Date:* ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━
👤 *Customer Name:* ${order.customer.name}
📱 *Phone:* ${order.customer.phone}
📍 *Address:* ${order.customer.location}
🏙️ *District:* ${order.customer.district} ${order.customer.area ? `(${order.customer.area})` : ''}
━━━━━━━━━━━━━━━━━━━━━
🛍️ *Products:*
${itemsText}
━━━━━━━━━━━━━━━━━━━━━
🚚 *Delivery Charge:* ৳${order.deliveryCharge} ${order.deliveryCharge === 0 ? '(Free Delivery Combo)' : ''}
💰 *Total Cash On Delivery (COD):* ৳${order.codAmount}
🏷️ *Order Type:* ${order.orderType === 'direct' ? 'Direct Customer' : 'Follow-up Customer'}
${order.notes ? `📝 *Notes:* ${order.notes}\n` : ''}━━━━━━━━━━━━━━━━━━━━━
✅ *Status:* Order placed successfully & queued for Steadfast Courier packaging!`;
}
