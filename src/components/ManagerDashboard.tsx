import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ManagerSection } from '../types/store';
import { NavItemConfig, PortalShell } from './PortalShell';

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'overview', label: 'الرئيسية', icon: 'dashboard' },
  { id: 'add-customer', label: 'إضافة عملاء', icon: 'person_add' },
  { id: 'add-seller', label: 'إضافة بائعين', icon: 'storefront' },
  { id: 'reports', label: 'الاطلاع على تقارير', icon: 'bar_chart' },
  { id: 'inventory', label: 'مراقبة المخزون المتبقي', icon: 'inventory_2' },
];

const HEADER_META: Record<ManagerSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'واجهة المدير',
    subtitle: 'إدارة العملاء والبائعين ومتابعة التقارير والمخزون',
  },
  'add-customer': {
    title: 'إضافة عميل جديد',
    subtitle: 'فورم تعبئة بيانات العميل',
  },
  'add-seller': {
    title: 'إضافة بائع جديد',
    subtitle: 'فورم تعبئة بيانات البائع',
  },
  reports: {
    title: 'الاطلاع على تقارير',
    subtitle: 'مؤشرات الأداء المالي وتقرير مبيعات البائعين',
  },
  inventory: {
    title: 'مراقبة المخزون المتبقي',
    subtitle: 'متابعة الكميات المتوفرة وتنبيهات انخفاض المخزون',
  },
};

export function ManagerDashboard() {
  const {
    session,
    logout,
    customers,
    sellers,
    products,
    orders,
    returns,
    addCustomer,
    addSeller,
    updateProductStock,
  } = useStore();

  const [section, setSection] = useState<ManagerSection>('overview');

  // Add Customer form state
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custCompany, setCustCompany] = useState('');
  const [custCity, setCustCity] = useState('');
  const [custCredit, setCustCredit] = useState('');
  const [custNotes, setCustNotes] = useState('');
  const [custSaved, setCustSaved] = useState(false);

  // Add Seller form state
  const [selName, setSelName] = useState('');
  const [selPhone, setSelPhone] = useState('');
  const [selEmail, setSelEmail] = useState('');
  const [selDept, setSelDept] = useState('');
  const [selCr, setSelCr] = useState('');
  const [selComm, setSelComm] = useState('5');
  const [selPass, setSelPass] = useState('');
  const [selSaved, setSelSaved] = useState(false);

  // Filters
  const [reportQuery, setReportQuery] = useState('');
  const [inventoryQuery, setInventoryQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'available' | 'low' | 'out'>('all');

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomer({
      fullName: custName.trim(),
      phone: custPhone.trim(),
      email: custEmail.trim(),
      company: custCompany.trim() || 'عميل فردي',
      cityAddress: custCity.trim(),
      creditLimit: Number(custCredit) || 15000,
      notes: custNotes.trim(),
    });
    setCustSaved(true);
    setCustName('');
    setCustPhone('');
    setCustEmail('');
    setCustCompany('');
    setCustCity('');
    setCustCredit('');
    setCustNotes('');
  };

  const handleSellerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addSeller({
      fullName: selName.trim(),
      phone: selPhone.trim(),
      email: selEmail.trim(),
      department: selDept.trim(),
      crNumber: selCr.trim(),
      commissionRate: Number(selComm) || 5,
    });
    setSelSaved(true);
    setSelName('');
    setSelPhone('');
    setSelEmail('');
    setSelDept('');
    setSelCr('');
    setSelComm('5');
    setSelPass('');
  };

  const reportMetrics = useMemo(() => {
    const baseSales = sellers.reduce((sum, s) => sum + s.totalSales, 0);
    const liveOrdersSales = orders
      .filter((o) => o.status !== 'pending' || Number(o.id.replace('#ORD-', '')) > 4092)
      .reduce((sum, o) => sum + o.total, 0);
    const totalSales = baseSales + liveOrdersSales;
    const completedOrders =
      sellers.reduce((sum, s) => sum + s.ordersCount, 0) +
      orders.filter((o) => o.status === 'completed').length;
    const avgOrder = completedOrders > 0 ? Math.round(totalSales / completedOrders) : 0;
    const netProfit = Math.round(totalSales * 0.262);
    const returnCount = 6 + returns.length;
    const returnRate = ((returnCount / Math.max(1, completedOrders)) * 100).toFixed(1);
    return { totalSales, completedOrders, avgOrder, netProfit, returnCount, returnRate };
  }, [sellers, orders, returns]);

  const filteredSellers = useMemo(() => {
    const q = reportQuery.trim().toLowerCase();
    if (!q) return sellers;
    return sellers.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
    );
  }, [sellers, reportQuery]);

  const filteredInventory = useMemo(() => {
    const q = inventoryQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      if (!matchesText) return false;
      if (stockFilter === 'available') return p.stock > 10;
      if (stockFilter === 'low') return p.stock > 0 && p.stock <= 10;
      if (stockFilter === 'out') return p.stock === 0;
      return true;
    });
  }, [products, inventoryQuery, stockFilter]);

  const meta = HEADER_META[section];

  return (
    <PortalShell
      portalTitle="لوحة المدير"
      navAriaLabel="قائمة المدير"
      navItems={NAV_ITEMS}
      activeSection={section}
      onSelectSection={(id) => {
        setSection(id as ManagerSection);
        setCustSaved(false);
        setSelSaved(false);
      }}
      userName={session?.displayName || 'سعيد أحمد'}
      userRoleLabel="المدير العام"
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      roleTag="صلاحية: المدير"
      showBackToOverview={section === 'add-customer' || section === 'add-seller'}
      onBackToOverview={() => setSection('overview')}
      backAriaLabel="العودة لواجهة المدير"
      onLogout={logout}
    >
      {/* Overview (4 Manager Modules) */}
      {section === 'overview' && (
        <section className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Card 1: إضافة عملاء */}
            <article className="h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      person_add
                    </span>
                  </div>
                  <span className="font-label text-[12px] font-semibold text-light-secondary">
                    نموذج إدخال · {customers.length} عميل مسجل
                  </span>
                </div>
                <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                  إضافة عملاء
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  فتح نموذج تعبئة بيانات العميل الجديد وتسجيل معلومات التواصل والحد الائتماني.
                </p>
              </div>
              <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSection('add-customer')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors duration-120 whitespace-nowrap"
                >
                  <span>فتح فورم تعبئة العميل</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
              </footer>
            </article>

            {/* Card 2: إضافة بائعين */}
            <article className="h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      storefront
                    </span>
                  </div>
                  <span className="font-label text-[12px] font-semibold text-light-secondary">
                    نموذج إدخال · {sellers.length} بائع معتمد
                  </span>
                </div>
                <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                  إضافة بائعين
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  فتح نموذج تعبئة بيانات البائع الجديد وتحديد القسم ونسبة العمولة.
                </p>
              </div>
              <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSection('add-seller')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors duration-120 whitespace-nowrap"
                >
                  <span>فتح فورم تعبئة البائع</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
              </footer>
            </article>

            {/* Card 3: الاطلاع على تقارير */}
            <article
              onClick={() => setSection('reports')}
              className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
            >
              <div className="flex flex-col gap-2">
                <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    bar_chart
                  </span>
                </div>
                <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                  الاطلاع على تقارير
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  عرض واجهة تقارير الأداء والمبيعات الدورية وتفاصيل عمولات البائعين.
                </p>
              </div>
              <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
                <span className="font-label text-[13px] font-semibold text-light-on-surface">
                  عرض تقارير الأداء
                </span>
                <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </footer>
            </article>

            {/* Card 4: مراقبة المخزون المتبقي */}
            <article
              onClick={() => setSection('inventory')}
              className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
            >
              <div className="flex flex-col gap-2">
                <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    inventory_2
                  </span>
                </div>
                <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                  مراقبة المخزون المتبقي
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  عرض واجهة متابعة الكميات المتوفرة في المستودعات وتنبيهات النفاد.
                </p>
              </div>
              <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
                <span className="font-label text-[13px] font-semibold text-light-on-surface">
                  متابعة المخزون ({products.length} صنف)
                </span>
                <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </footer>
            </article>
          </div>
        </section>
      )}

      {/* Add Customer Form */}
      {section === 'add-customer' && (
        <section className="max-w-4xl w-full mx-auto flex flex-col gap-6">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6">
            <header className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                بيانات العميل الأساسية
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                يرجى تعبئة الحقول المطلوبة لتسجيل العميل في النظام.
              </p>
            </header>

            <form className="flex flex-col gap-6" onSubmit={handleCustomerSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    الاسم الكامل للعميل
                  </span>
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="مثال: خالد عبدالله السالم"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    رقم الجوال
                  </span>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    البريد الإلكتروني
                  </span>
                  <input
                    type="email"
                    required
                    inputMode="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="client@company.sa"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    اسم المنشأة / المتجر
                  </span>
                  <input
                    type="text"
                    value={custCompany}
                    onChange={(e) => setCustCompany(e.target.value)}
                    placeholder="مؤسسة آفاق للتجارة"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    المدينة والعنوان
                  </span>
                  <input
                    type="text"
                    required
                    value={custCity}
                    onChange={(e) => setCustCity(e.target.value)}
                    placeholder="الرياض — حي العليا"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    الحد الائتماني (ريال)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={custCredit}
                    onChange={(e) => setCustCredit(e.target.value)}
                    placeholder="15000"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 w-full">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  ملاحظات إضافية
                </span>
                <textarea
                  rows={3}
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                  placeholder="أي تفاصيل إضافية تخص شروط التعامل أو التوصيل..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {custSaved && (
                <div className="rounded-md bg-light-surface-container-low border border-success p-4 text-success">
                  <p className="font-label text-[14px] font-semibold">
                    تم حفظ بيانات العميل بنجاح.
                  </p>
                </div>
              )}

              <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setSection('overview')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors duration-120 whitespace-nowrap"
                >
                  <span>إلغاء</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors duration-120 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check
                  </span>
                  <span>حفظ بيانات العميل</span>
                </button>
              </footer>
            </form>
          </article>

          {/* Registered Customers List */}
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                العملاء المسجلون ({customers.length})
              </h3>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الاسم
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      المنشأة
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الجوال
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      المدينة
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الحد الائتماني
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-light-surface-container-low/60">
                      <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                        {c.fullName}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface-variant">
                        {c.company}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                        {c.phone}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface-variant">
                        {c.cityAddress}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                        {c.creditLimit.toLocaleString('en-US')} ر.س
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}

      {/* Add Seller Form */}
      {section === 'add-seller' && (
        <section className="max-w-4xl w-full mx-auto flex flex-col gap-6">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6">
            <header className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                بيانات البائع وحساب البيع
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                أدخل معلومات البائع لمنحه صلاحية إضافة المنتجات واستقبال الطلبات.
              </p>
            </header>

            <form className="flex flex-col gap-6" onSubmit={handleSellerSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    اسم البائع الكامل
                  </span>
                  <input
                    type="text"
                    required
                    value={selName}
                    onChange={(e) => setSelName(e.target.value)}
                    placeholder="مثال: فهد ناصر القحطاني"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    رقم الجوال
                  </span>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    value={selPhone}
                    onChange={(e) => setSelPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    البريد الإلكتروني
                  </span>
                  <input
                    type="email"
                    required
                    inputMode="email"
                    value={selEmail}
                    onChange={(e) => setSelEmail(e.target.value)}
                    placeholder="seller@bridgejunction.sa"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    اسم القسم / المتجر
                  </span>
                  <input
                    type="text"
                    required
                    value={selDept}
                    onChange={(e) => setSelDept(e.target.value)}
                    placeholder="قسم الإلكترونيات والأجهزة"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    رقم الهوية / السجل التجاري
                  </span>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    value={selCr}
                    onChange={(e) => setSelCr(e.target.value)}
                    placeholder="1010XXXXXX"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    نسبة العمولة (%)
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={selComm}
                    onChange={(e) => setSelComm(e.target.value)}
                    placeholder="5.0"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 w-full">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  كلمة المرور المؤقتة
                </span>
                <input
                  type="password"
                  required
                  value={selPass}
                  onChange={(e) => setSelPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {selSaved && (
                <div className="rounded-md bg-light-surface-container-low border border-success p-4 text-success">
                  <p className="font-label text-[14px] font-semibold">
                    تم حفظ بيانات البائع بنجاح.
                  </p>
                </div>
              )}

              <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setSection('overview')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors duration-120 whitespace-nowrap"
                >
                  <span>إلغاء</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors duration-120 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check
                  </span>
                  <span>حفظ بيانات البائع</span>
                </button>
              </footer>
            </form>
          </article>
        </section>
      )}

      {/* Reports Section */}
      {section === 'reports' && (
        <section className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                إجمالي المبيعات الشهرية
              </span>
              <span className="font-headline text-[22px] leading-[30px] font-bold text-light-on-surface tabular-nums">
                {reportMetrics.totalSales.toLocaleString('en-US')} ر.س
              </span>
              <span className="font-label text-[12px] font-semibold text-success">
                +12.4% عن الشهر الماضي
              </span>
            </article>

            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                الطلبات المكتملة
              </span>
              <span className="font-headline text-[22px] leading-[30px] font-bold text-light-on-surface tabular-nums">
                {reportMetrics.completedOrders} طلب
              </span>
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
                متوسط قيمة الطلب {reportMetrics.avgOrder} ر.س
              </span>
            </article>

            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                صافي الأرباح
              </span>
              <span className="font-headline text-[22px] leading-[30px] font-bold text-light-on-surface tabular-nums">
                {reportMetrics.netProfit.toLocaleString('en-US')} ر.س
              </span>
              <span className="font-label text-[12px] font-semibold text-success">
                هامش ربح 26.2%
              </span>
            </article>

            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                نسبة المرتجعات
              </span>
              <span className="font-headline text-[22px] leading-[30px] font-bold text-light-on-surface tabular-nums">
                {reportMetrics.returnRate}%
              </span>
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
                {reportMetrics.returnCount} طلبات استرجاع
              </span>
            </article>
          </div>

          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                تقرير أداء البائعين
              </h2>
              <div className="flex items-center gap-3">
                <input
                  type="search"
                  value={reportQuery}
                  onChange={(e) => setReportQuery(e.target.value)}
                  placeholder="بحث باسم البائع أو القسم..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSection('overview')}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-[12px] font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
                >
                  <span>العودة للرئيسية</span>
                </button>
              </div>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      البائع
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      القسم
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      عدد الطلبات
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      إجمالي المبيعات
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      العمولة المستحقة
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filteredSellers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-8 text-center font-body text-[14px] text-light-on-surface-variant"
                      >
                        لا توجد نتائج مطابقة للبحث الحالي.
                      </td>
                    </tr>
                  ) : (
                    filteredSellers.map((seller) => {
                      const commission = Math.round(
                        (seller.totalSales * seller.commissionRate) / 100
                      );
                      return (
                        <tr key={seller.id} className="hover:bg-light-surface-container-low/60">
                          <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                            {seller.fullName}
                          </td>
                          <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface-variant">
                            {seller.department}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                            {seller.ordersCount}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                            {seller.totalSales.toLocaleString('en-US')} ر.س
                          </td>
                          <td className="px-6 py-3.5 font-mono text-[13px] text-success tabular-nums">
                            {commission.toLocaleString('en-US')} ر.س ({seller.commissionRate}%)
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}

      {/* Inventory Section */}
      {section === 'inventory' && (
        <section className="flex flex-col gap-6">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  حالة المخزون المتبقي في المستودعات
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  متابعة الكميات المتوفرة وتنبيهات انخفاض المخزون
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSection('overview')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-[12px] font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
              >
                <span>العودة للرئيسية</span>
              </button>
            </header>

            <div className="px-6 py-3 border-b border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={inventoryQuery}
                onChange={(e) => setInventoryQuery(e.target.value)}
                placeholder="بحث برمز المنتج أو الاسم..."
                className="w-full sm:w-64 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
              <div className="flex items-center gap-1 p-1 bg-light-surface-container rounded">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'available', label: 'متوفر' },
                    { id: 'low', label: 'مخزون منخفض' },
                    { id: 'out', label: 'نفذ' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStockFilter(tab.id)}
                    className={`px-3 py-1 rounded-sm text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      stockFilter === tab.id
                        ? 'bg-light-surface-container-lowest text-light-on-surface'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      رمز المنتج
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      اسم المنتج
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      التصنيف
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الكمية المتبقية
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الحالة
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      تعديل سريع
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filteredInventory.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-8 text-center font-body text-[14px] text-light-on-surface-variant"
                      >
                        لا توجد أصناف مطابقة للتصفية الحالية.
                      </td>
                    </tr>
                  ) : (
                    filteredInventory.map((product) => {
                      const statusMeta =
                        product.stock === 0
                          ? {
                              label: 'نفذ من المخزون',
                              cls: 'bg-light-error-container text-light-on-error-container',
                            }
                          : product.stock <= 10
                          ? {
                              label: 'مخزون منخفض',
                              cls: 'bg-light-secondary-container text-light-on-secondary-container',
                            }
                          : {
                              label: 'متوفر',
                              cls: 'bg-light-surface-container-low text-success border border-light-outline-variant',
                            };
                      return (
                        <tr key={product.id} className="hover:bg-light-surface-container-low/60">
                          <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant">
                            {product.sku}
                          </td>
                          <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                            {product.name}
                          </td>
                          <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface-variant">
                            {product.category}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                            {product.stock} {product.unit}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-sm font-label text-[12px] font-semibold whitespace-nowrap ${statusMeta.cls}`}
                            >
                              {statusMeta.label}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductStock(product.id, product.stock + 5)
                                }
                                className="px-2 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[12px] font-mono hover:bg-light-surface-container"
                                title="تزويد +5"
                              >
                                +5
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductStock(
                                    product.id,
                                    Math.max(0, product.stock - 1)
                                  )
                                }
                                className="px-2 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[12px] font-mono hover:bg-light-surface-container"
                                title="إنقاص 1"
                              >
                                -1
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}
    </PortalShell>
  );
}
