import { Customer, Invoice, Order, Product, SalesReturn, Seller } from '../types/store';

export const CATEGORY_LABELS: Record<Product['categoryKey'], string> = {
  electronics: 'أجهزة نقاط البيع',
  supplies: 'مستلزمات مكتبية',
  accessories: 'ملحقات وكابلات',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prd-1',
    sku: 'BJ-PRD-1042',
    name: 'طابعة باركود حرارية لاسلكية',
    category: 'أجهزة نقاط البيع',
    categoryKey: 'electronics',
    description: 'تدعم البلوتوث والطباعة السريعة لفواتير نقاط البيع.',
    price: 450,
    stock: 42,
    unit: 'قطعة',
  },
  {
    id: 'prd-2',
    sku: 'BJ-PRD-1088',
    name: 'قارئ باركود ثنائي الأبعاد USB',
    category: 'أجهزة نقاط البيع',
    categoryKey: 'electronics',
    description: 'قراءة فورية لرموز QR والباركود من الشاشات والملصقات.',
    price: 215,
    stock: 6,
    unit: 'قطعة',
  },
  {
    id: 'prd-3',
    sku: 'BJ-SUP-2015',
    name: 'ورق إيصالات حراري 80 ملم (كرتون)',
    category: 'مستلزمات مكتبية',
    categoryKey: 'supplies',
    description: 'كرتون يحتوي على 50 لفة عالية الجودة.',
    price: 180,
    stock: 120,
    unit: 'كرتون',
  },
  {
    id: 'prd-4',
    sku: 'BJ-ACC-3011',
    name: 'درج نقدية معدني 5 خانات',
    category: 'ملحقات وكابلات',
    categoryKey: 'accessories',
    description: 'درج نقدية فولاذي متين مزود بقفل أمان ومفتاح احتياطي.',
    price: 320,
    stock: 0,
    unit: 'قطعة',
  },
];

export const INITIAL_SELLERS: Seller[] = [
  {
    id: 'sel-1',
    fullName: 'فهد ناصر القحطاني',
    phone: '0554128900',
    email: 'seller@bridgejunction.sa',
    department: 'أجهزة نقاط البيع',
    crNumber: '1010482911',
    commissionRate: 5,
    ordersCount: 148,
    totalSales: 72400,
  },
  {
    id: 'sel-2',
    fullName: 'سلمان عبدالعزيز الحربي',
    phone: '0508912344',
    email: 'salman@bridgejunction.sa',
    department: 'مستلزمات مكتبية',
    crNumber: '1010739204',
    commissionRate: 5,
    ordersCount: 119,
    totalSales: 49820,
  },
  {
    id: 'sel-3',
    fullName: 'ريم محمد الدوسري',
    phone: '0543219877',
    email: 'reem@bridgejunction.sa',
    department: 'ملحقات وكابلات',
    crNumber: '1010928172',
    commissionRate: 5,
    ordersCount: 75,
    totalSales: 26300,
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cus-1',
    fullName: 'خالد عبدالله السالم',
    phone: '0501122334',
    email: 'customer@bridgejunction.sa',
    company: 'متاجر السالم التجارية',
    cityAddress: 'الرياض — حي العليا',
    creditLimit: 15000,
    notes: 'عميل معتمد بنظام الدفع الآجل 30 يوماً',
    createdAt: '2026-10-12',
  },
  {
    id: 'cus-2',
    fullName: 'مؤسسة آفاق للتجارة',
    phone: '0559988776',
    email: 'orders@afaq-trade.sa',
    company: 'مؤسسة آفاق للتجارة',
    cityAddress: 'جدة — طريق الملك فهد',
    creditLimit: 25000,
    notes: 'توصيل أسبوعي للمستودع الرئيسي',
    createdAt: '2026-11-04',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: '#ORD-4091',
    customerName: 'خالد عبدالله السالم',
    itemsCount: 3,
    total: 1350,
    status: 'pending',
    createdAt: '2026-12-05',
    items: [{ sku: 'BJ-PRD-1042', name: 'طابعة باركود حرارية لاسلكية', quantity: 3, unitPrice: 450 }],
  },
  {
    id: '#ORD-4092',
    customerName: 'مؤسسة آفاق للتجارة',
    itemsCount: 5,
    total: 2890,
    status: 'pending',
    createdAt: '2026-12-05',
    items: [{ sku: 'BJ-SUP-2015', name: 'ورق إيصالات حراري 80 ملم (كرتون)', quantity: 5, unitPrice: 180 }],
  },
];

export const INITIAL_INVOICES: Invoice[] = [
  { id: 'INV-2026-884', date: '2026-12-01', amount: 3450, status: 'due' },
  { id: 'INV-2026-812', date: '2026-11-18', amount: 2000, status: 'paid' },
];

export const INITIAL_RETURNS: SalesReturn[] = [
  {
    id: 'RET-101',
    invoiceNumber: 'INV-2026-812',
    productName: 'قارئ باركود ثنائي الأبعاد USB',
    quantity: 1,
    reason: 'استبدال بموديل لاسلكي',
    source: 'seller',
    status: 'approved',
    createdAt: '2026-11-24',
  },
];

export const INITIAL_CART = [
  { productId: 'prd-1', quantity: 2 },
  { productId: 'prd-3', quantity: 1 },
];
