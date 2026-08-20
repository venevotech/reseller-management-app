import { Product, User, Order, AdSpend, DailyReport } from '../types';

export const BD_DISTRICTS = [
  'Dhaka',
  'Gazipur',
  'Narayanganj',
  'Chattogram',
  'Cox\'s Bazar',
  'Cumilla',
  'Sylhet',
  'Moulvibazar',
  'Habiganj',
  'Sunamganj',
  'Rajshahi',
  'Bogura',
  'Pabna',
  'Sirajganj',
  'Naogaon',
  'Khulna',
  'Jashore',
  'Kushtia',
  'Satkhira',
  'Barishal',
  'Patuakhali',
  'Bhola',
  'Rangpur',
  'Dinajpur',
  'Kurigram',
  'Gaibandha',
  'Mymensingh',
  'Jamalpur',
  'Netrokona',
  'Sherpur',
  'Brahmanbaria',
  'Chandpur',
  'Feni',
  'Lakshmipur',
  'Noakhali',
  'Narsingdi',
  'Manikganj',
  'Munshiganj',
  'Tangail',
  'Kishoreganj',
  'Faridpur',
  'Gopalganj',
  'Madaripur',
  'Rajbari',
  'Shariatpur',
  'Bagerhat',
  'Chuadanga',
  'Jhenaidah',
  'Magura',
  'Meherpur',
  'Narainganj',
  'Natore',
  'Chapainawabganj',
  'Joypurhat',
  'Nilphamari',
  'Lalmonirhat',
  'Panchagarh',
  'Thakurgaon',
  'Barguna',
  'Jhalokathi',
  'Pirojpur',
  'Bandarban',
  'Khagrachhari',
  'Rangamati'
];

export const DHAKA_AREAS = [
  'Dhanmondi', 'Gulshan', 'Banani', 'Mirpur', 'Uttara', 'Mohakhali', 'Badda',
  'Mohammadpur', 'Motijheel', 'Old Dhaka', 'Farmgate', 'Rampura', 'Khilgaon',
  'Bashundhara R/A', 'Baridhara', 'Lalbagh', 'Jatrabari', 'Keraniganj',
  'Malibagh', 'Moghbazar', 'Tejgaon', 'Paltan', 'Shantinagar', 'Azimpur',
  'Elephant Road', 'Wari', 'Shyamoli', 'Kalyanpur', 'Kafrul', 'Cantonment',
  'Khilkhet', 'Nikunja', 'Shahbagh', 'Hazaribagh', 'Kamrangirchar'
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-101',
    name: 'Wireless ANC Earbuds Pro Max',
    sku: 'EAR-ANC-01',
    cost: 450,
    sellingPrice: 1250,
    packagingCost: 35,
    profitBeforeAd: 765, // 1250 - 450 - 35
    status: 'active',
    isDefault: true
  },
  {
    id: 'prod-102',
    name: 'Smart AMOLED Fitness Watch V2',
    sku: 'WATCH-FIT-02',
    cost: 850,
    sellingPrice: 1950,
    packagingCost: 40,
    profitBeforeAd: 1060, // 1950 - 850 - 40
    status: 'active',
    isDefault: false
  },
  {
    id: 'prod-103',
    name: 'Portable Ultra Fast Power Bank 20000mAh',
    sku: 'PWR-20K-03',
    cost: 720,
    sellingPrice: 1650,
    packagingCost: 45,
    profitBeforeAd: 885, // 1650 - 720 - 45
    status: 'active',
    isDefault: false
  },
  {
    id: 'prod-104',
    name: 'RGB Gaming Mechanical Keyboard Mini',
    sku: 'KB-RGB-04',
    cost: 950,
    sellingPrice: 2200,
    packagingCost: 50,
    profitBeforeAd: 1200, // 2200 - 950 - 50
    status: 'active',
    isDefault: false
  },
  {
    id: 'prod-105',
    name: 'Dual Lens HD Car Dashcam 1080P',
    sku: 'CAM-DASH-05',
    cost: 1100,
    sellingPrice: 2450,
    packagingCost: 45,
    profitBeforeAd: 1305, // 2450 - 1100 - 45
    status: 'active',
    isDefault: false
  }
];

export const INITIAL_USERS: User[] = [
  {
    uid: 'usr-admin-01',
    name: 'Admin Sabigo',
    phone: '01700000001',
    email: 'sabigo.2003@gmail.com',
    role: 'admin',
    status: 'active',
    createdAt: '2026-08-01T10:00:00.000Z'
  },
  {
    uid: 'usr-reseller-101',
    name: 'Tanvir Ahmed',
    phone: '01811223344',
    email: 'tanvir.reseller@gmail.com',
    role: 'reseller',
    status: 'active',
    createdAt: '2026-08-05T11:30:00.000Z'
  },
  {
    uid: 'usr-reseller-102',
    name: 'Sadia Rahman',
    phone: '01922334455',
    email: 'sadia.r@gmail.com',
    role: 'reseller',
    status: 'active',
    createdAt: '2026-08-07T14:15:00.000Z'
  },
  {
    uid: 'usr-reseller-103',
    name: 'Rakibul Hasan',
    phone: '01733445566',
    email: 'rakibul.h@gmail.com',
    role: 'reseller',
    status: 'active',
    createdAt: '2026-08-10T09:45:00.000Z'
  },
  {
    uid: 'usr-reseller-104',
    name: 'Nusrat Jahan (Disabled)',
    phone: '01544556677',
    email: 'nusrat.j@gmail.com',
    role: 'reseller',
    status: 'disabled',
    createdAt: '2026-08-02T08:00:00.000Z'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    orderId: 'ORD-8921',
    resellerId: 'usr-reseller-101',
    resellerName: 'Tanvir Ahmed',
    customer: {
      name: 'MD Kamrul Hasan',
      phone: '01712345678',
      location: 'House 24, Road 7, Sector 3, Uttara',
      district: 'Dhaka',
      area: 'Uttara'
    },
    products: [
      {
        productId: 'prod-101',
        name: 'Wireless ANC Earbuds Pro Max',
        qty: 1,
        unitPrice: 1250,
        costAtOrder: 450,
        packagingAtOrder: 35
      }
    ],
    deliveryCharge: 60,
    codAmount: 1310, // 1250 + 60
    orderType: 'direct',
    // profitBeforeAd = Revenue(1250) - Cost(450) - Packaging(35) - Delivery(60) = 705
    profitBeforeAd: 705,
    status: 'delivered',
    notes: 'Customer requested afternoon delivery',
    trackingCode: 'STEAD-8921001',
    courierStatus: 'Delivered',
    createdAt: '2026-08-18T10:15:00.000Z'
  },
  {
    orderId: 'ORD-8922',
    resellerId: 'usr-reseller-101',
    resellerName: 'Tanvir Ahmed',
    customer: {
      name: 'Farhana Akter',
      phone: '01898765432',
      location: 'GEC Circle, Nasirabad, Chattogram',
      district: 'Chattogram',
      area: 'Nasirabad'
    },
    products: [
      {
        productId: 'prod-102',
        name: 'Smart AMOLED Fitness Watch V2',
        qty: 2,
        unitPrice: 1950,
        costAtOrder: 850,
        packagingAtOrder: 40
      }
    ],
    deliveryCharge: 0, // items >= 2 => Free Delivery
    codAmount: 3900, // 2 * 1950 + 0
    orderType: 'direct',
    // profitBeforeAd = Revenue(3900) - Cost(1700) - Packaging(80) - Delivery(0) = 2120
    profitBeforeAd: 2120,
    status: 'delivered',
    notes: 'Free delivery applied for 2 items combo',
    trackingCode: 'STEAD-8922002',
    courierStatus: 'Delivered',
    createdAt: '2026-08-18T14:30:00.000Z'
  },
  {
    orderId: 'ORD-8923',
    resellerId: 'usr-reseller-102',
    resellerName: 'Sadia Rahman',
    customer: {
      name: 'Ashraf Ali',
      phone: '01911224488',
      location: 'Ambarkhana Point, Sylhet Sadar',
      district: 'Sylhet',
      area: 'Ambarkhana'
    },
    products: [
      {
        productId: 'prod-103',
        name: 'Portable Ultra Fast Power Bank 20000mAh',
        qty: 1,
        unitPrice: 1650,
        costAtOrder: 720,
        packagingAtOrder: 45
      }
    ],
    deliveryCharge: 120,
    codAmount: 1770, // 1650 + 120
    orderType: 'followup',
    // profitBeforeAd = Revenue(1650) - Cost(720) - Packaging(45) - Delivery(120) = 765
    profitBeforeAd: 765,
    status: 'courier_shipped',
    notes: 'Followup order from last week WhatsApp inquiry',
    trackingCode: 'STEAD-8923003',
    courierStatus: 'In Transit',
    createdAt: '2026-08-19T11:20:00.000Z'
  },
  {
    orderId: 'ORD-8924',
    resellerId: 'usr-reseller-102',
    resellerName: 'Sadia Rahman',
    customer: {
      name: 'Jubayer Khan',
      phone: '01755667788',
      location: 'Block C, Banani, Dhaka',
      district: 'Dhaka',
      area: 'Banani'
    },
    products: [
      {
        productId: 'prod-104',
        name: 'RGB Gaming Mechanical Keyboard Mini',
        qty: 1,
        unitPrice: 2200,
        costAtOrder: 950,
        packagingAtOrder: 50
      }
    ],
    deliveryCharge: 60,
    codAmount: 2260,
    orderType: 'direct',
    profitBeforeAd: 1140, // 2200 - 950 - 50 - 60
    status: 'pending',
    notes: 'Call before delivery',
    createdAt: '2026-08-20T09:10:00.000Z'
  },
  {
    orderId: 'ORD-8925',
    resellerId: 'usr-reseller-103',
    resellerName: 'Rakibul Hasan',
    customer: {
      name: 'Nadim Mahmud',
      phone: '01633445599',
      location: 'Shaheb Bazar, Rajshahi',
      district: 'Rajshahi',
      area: 'Shaheb Bazar'
    },
    products: [
      {
        productId: 'prod-101',
        name: 'Wireless ANC Earbuds Pro Max',
        qty: 1,
        unitPrice: 1250,
        costAtOrder: 450,
        packagingAtOrder: 35
      }
    ],
    deliveryCharge: 120,
    codAmount: 1370,
    orderType: 'direct',
    profitBeforeAd: 645, // 1250 - 450 - 35 - 120
    status: 'returned',
    notes: 'Customer refused phone at delivery time',
    trackingCode: 'STEAD-8925005',
    courierStatus: 'Returned to Merchant',
    createdAt: '2026-08-16T15:40:00.000Z'
  }
];

export const INITIAL_AD_SPENDS: AdSpend[] = [
  {
    id: 'ad-001',
    resellerId: 'usr-reseller-101',
    resellerName: 'Tanvir Ahmed',
    date: '2026-08-18',
    platform: 'Facebook',
    amount: 550,
    notes: 'Earbuds campaign AdSet #2'
  },
  {
    id: 'ad-002',
    resellerId: 'usr-reseller-101',
    resellerName: 'Tanvir Ahmed',
    date: '2026-08-19',
    platform: 'Facebook',
    amount: 600,
    notes: 'Fitness watch carousel boost'
  },
  {
    id: 'ad-003',
    resellerId: 'usr-reseller-102',
    resellerName: 'Sadia Rahman',
    date: '2026-08-18',
    platform: 'TikTok',
    amount: 400,
    notes: 'Power bank unboxing reel'
  },
  {
    id: 'ad-004',
    resellerId: 'usr-reseller-102',
    resellerName: 'Sadia Rahman',
    date: '2026-08-19',
    platform: 'Facebook',
    amount: 450,
    notes: 'Keyboard video campaign'
  },
  {
    id: 'ad-005',
    resellerId: 'usr-reseller-103',
    resellerName: 'Rakibul Hasan',
    date: '2026-08-16',
    platform: 'Facebook',
    amount: 350,
    notes: 'Earbuds general target'
  }
];

export const INITIAL_DAILY_REPORTS: DailyReport[] = [
  {
    id: 'rep-001',
    resellerId: 'usr-reseller-101',
    resellerName: 'Tanvir Ahmed',
    date: '2026-08-18',
    startTime: '10:00',
    endTime: '19:30',
    totalSales: 5150,
    totalAdSpend: 550,
    totalOrdersCount: 2,
    notes: 'Handled 42 messenger inquiries. Closed 2 high-ticket orders with zero returns so far.',
    createdAt: '2026-08-18T19:40:00.000Z'
  },
  {
    id: 'rep-002',
    resellerId: 'usr-reseller-102',
    resellerName: 'Sadia Rahman',
    date: '2026-08-18',
    startTime: '11:00',
    endTime: '20:00',
    totalSales: 1650,
    totalAdSpend: 400,
    totalOrdersCount: 1,
    notes: 'Followed up 15 pending cart leads from TikTok page.',
    createdAt: '2026-08-18T20:10:00.000Z'
  }
];
