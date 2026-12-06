import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, SellerSection } from '../types/store';
import { NavItemConfig, PortalShell } from './PortalShell';

const HEADER_META: Record<SellerSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'واجهة البائع',
    subtitle: 'إدارة المنتجات والأسعار واستقبال الطلبات ومرتجعات المبيعات',
  },
  'add-product': {
    title: 'إضافة منتج جديد',
    subtitle: 'فورم تعبئة بيانات المنتج',
  },
  price: {
    title: 'تعديل سعر',
    subtitle: 'تحديث أسعار المنتجات المسجلة في المتجر مباشرة',
  },
  orders: {
    title: 'استقبال طلبات',
    subtitle: 'مراجعة طلبات العملاء الجديدة والموافقة على تجهيزها',
  },
  returns: {
    title: 'عمل راجع مبيعات',
    subtitle: 'تسجيل وإدارة فواتير مرتجعات المبيعات وطلبات العملاء',
  },
};

export function SellerDashboard() {
  const {
    session,
    logout,
    products,
    orders,
    returns,
    addProduct,
    updateProductPrice,
    acceptOrder,
    completeOrder,
    submitSalesReturn,
    approveReturn,
  } = useStore();

  const [section, setSection] = useState<SellerSection>('overview');

  // Add Product form state
  const [prdName, setPrdName] = useState('');
  const [prdSku, setPrdSku] = useState('');
  const [prdCat, setPrdCat] = useState<Product['categoryKey']>('electronics');
  const [prdPrice, setPrdPrice] = useState('');
  const [prdStock, setPrdStock] = useState('');
  const [prdUnit, setPrdUnit] = useState('');
  const [prdDesc, setPrdDesc] = useState('');
  const [prdSaved, setPrdSaved] = useState(false);

  // Price drafts
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [updatedPriceId, setUpdatedPriceId] = useState<string | null>(null);

  // Sales Return form state
  const [retInvoice, setRetInvoice] = useState('');
  const [retProduct, setRetProduct] = useState('');
  const [retQty, setRetQty] = useState('1');
  const [retReason, setRetReason] = useState('');
  const [retSaved, setRetSaved] = useState(false);

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;

  const navItems: NavItemConfig[] = [
    { id: 'overview', label: 'الرئيسية', icon: 'storefront' },
    { id: 'add-product', label: 'إضافة منتج', icon: 'add_box' },
    { id: 'price', label: 'تعديل سعر', icon: 'sell' },
    {
      id: 'orders',
      label: 'استقبال طلبات',
      icon: 'receipt_long',
      badgeCount: pendingOrdersCount,
    },
    { id: 'returns', label: 'عمل راجع مبيعات', icon: 'assignment_return' },
  ];

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({
      name: prdName,
      sku: prdSku,
      categoryKey: prdCat,
      price: Number(prdPrice) || 100,
      stock: Number(prdStock) || 0,
      unit: prdUnit,
      description: prdDesc,
    });
    setPrdSaved(true);
    setPrdName('');
    setPrdSku('');
    setPrdPrice('');
    setPrdStock('');
    setPrdUnit('');
    setPrdDesc('');
  };

  const handleSavePrice = (product: Product) => {
    const draftValue = priceDrafts[product.id];
    const nextPrice = draftValue !== undefined ? Number(draftValue) : product.price;
    if (!Number.isNaN(nextPrice) && nextPrice > 0) {
      updateProductPrice(product.id, nextPrice);
      setUpdatedPriceId(product.id);
      setTimeout(() => {
        setUpdatedPriceId((curr) => (curr === product.id ? null : curr));
      }, 2000);
    }
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSalesReturn({
      invoiceNumber: retInvoice,
      productName: retProduct,
      quantity: Math.max(1, Number(retQty) || 1),
      reason: retReason,
      source: 'seller',
    });
    setRetSaved(true);
    setRetInvoice('');
    setRetProduct('');
    setRetQty('1');
    setRetReason('');
  };

  const meta = HEADER_META[section];

  return (
    <PortalShell
      portalTitle="بوابة البائع"
      navAriaLabel="قائمة البائع"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(id) => {
        setSection(id as SellerSection);
        setPrdSaved(false);
        setRetSaved(false);
      }}
      userName={session?.displayName || 'فهد القحطاني'}
      userRoleLabel="بائع معتمد"
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      roleTag="صلاحية: البائع"
      showBackToOverview={section === 'add-product'}
      onBackToOverview={() => setSection('overview')}
      backAriaLabel="العودة لواجهة البائع"
      onLogout={logout}
    >
      {/* Overview Grid (4 Seller Modules) */}
      {section === 'overview' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: إضافة منتج */}
          <article className="h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-4">
                <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    add_box
                  </span>
                </div>
                <span className="font-label text-[12px] font-semibold text-light-secondary">
                  نموذج إدخال · {products.length} منتج
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                إضافة منتج
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                الانتقال إلى فورم تعبئة بيانات المنتج الجديد وتحديد السعر والكمية.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-end">
              <button
                type="button"
                onClick={() => setSection('add-product')}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors duration-120 whitespace-nowrap"
              >
                <span>فتح فورم تعبئة المنتج</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            </footer>
          </article>

          {/* Card 2: تعديل سعر */}
          <article
            onClick={() => setSection('price')}
            className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
          >
            <div className="flex flex-col gap-2">
              <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  sell
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                تعديل سعر
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                تحديث أسعار المنتجات المسجلة في المتجر.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-light-on-surface">
                إدارة التسعير ({products.length} أصناف)
              </span>
              <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </footer>
          </article>

          {/* Card 3: استقبال طلبات */}
          <article
            onClick={() => setSection('orders')}
            className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
          >
            <div className="flex flex-col gap-2">
              <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  receipt_long
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                استقبال طلبات
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                استعراض طلبات العملاء الواردة ومتابعة حالتها.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-light-on-surface">
                الطلبات الواردة ({pendingOrdersCount} بانتظار الموافقة)
              </span>
              <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </footer>
          </article>

          {/* Card 4: عمل راجع مبيعات */}
          <article
            onClick={() => setSection('returns')}
            className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
          >
            <div className="flex flex-col gap-2">
              <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  assignment_return
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                عمل راجع مبيعات
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                تسجيل وإدارة فواتير مرتجعات المبيعات.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-light-on-surface">
                سجل المرتجعات ({returns.length})
              </span>
              <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </footer>
          </article>
        </section>
      )}

      {/* Add Product Form */}
      {section === 'add-product' && (
        <section className="max-w-4xl w-full mx-auto">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6">
            <header className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                تفاصيل المنتج
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                أدخل مواصفات المنتج وسعر البيع والكمية المتوفرة لإضافته إلى المتجر.
              </p>
            </header>

            <form className="flex flex-col gap-6" onSubmit={handleAddProduct}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    اسم المنتج
                  </span>
                  <input
                    type="text"
                    required
                    value={prdName}
                    onChange={(e) => setPrdName(e.target.value)}
                    placeholder="مثال: طابعة باركود حرارية لاسلكية"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    رمز المنتج (SKU)
                  </span>
                  <input
                    type="text"
                    required
                    value={prdSku}
                    onChange={(e) => setPrdSku(e.target.value)}
                    placeholder="BJ-PRD-1042"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    التصنيف
                  </span>
                  <select
                    value={prdCat}
                    onChange={(e) =>
                      setPrdCat(e.target.value as Product['categoryKey'])
                    }
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="electronics">أجهزة نقاط البيع والإلكترونيات</option>
                    <option value="supplies">مستلزمات مكتبية وتجارية</option>
                    <option value="accessories">ملحقات وكابلات</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    السعر (ريال)
                  </span>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.5"
                    value={prdPrice}
                    onChange={(e) => setPrdPrice(e.target.value)}
                    placeholder="450.00"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    الكمية المتوفرة في المخزون
                  </span>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    value={prdStock}
                    onChange={(e) => setPrdStock(e.target.value)}
                    placeholder="25"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    وحدة القياس
                  </span>
                  <input
                    type="text"
                    value={prdUnit}
                    onChange={(e) => setPrdUnit(e.target.value)}
                    placeholder="قطعة / كرتون"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 w-full">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  وصف المنتج
                </span>
                <textarea
                  rows={3}
                  value={prdDesc}
                  onChange={(e) => setPrdDesc(e.target.value)}
                  placeholder="اكتب وصفاً مختصراً للمنتج ومواصفاته الفنية..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {prdSaved && (
                <div className="rounded-md bg-light-surface-container-low border border-success p-4 text-success">
                  <p className="font-label text-[14px] font-semibold">
                    تم حفظ وإضافة المنتج إلى المتجر بنجاح.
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
                  <span>حفظ وإضافة المنتج</span>
                </button>
              </footer>
            </form>
          </article>
        </section>
      )}

      {/* Section: Edit Price */}
      {section === 'price' && (
        <section className="flex flex-col gap-6">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  تعديل أسعار المنتجات
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  عدّل السعر مباشرة واضغط حفظ لتحديث التسعيرة في المتجر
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
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      رمز المنتج
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      المنتج
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      السعر الحالي
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      السعر الجديد (ر.س)
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      إجراء
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {products.map((product) => {
                    const draft =
                      priceDrafts[product.id] ?? product.price.toFixed(2);
                    const isUpdated = updatedPriceId === product.id;
                    return (
                      <tr key={product.id} className="hover:bg-light-surface-container-low/60">
                        <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant">
                          {product.sku}
                        </td>
                        <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                          {product.name}
                        </td>
                        <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                          {product.price.toFixed(2)} ر.س
                        </td>
                        <td className="px-6 py-3.5">
                          <input
                            type="number"
                            min="1"
                            step="0.5"
                            value={draft}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [product.id]: e.target.value,
                              }))
                            }
                            className="w-32 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 font-mono text-[13px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                          />
                        </td>
                        <td className="px-6 py-3.5">
                          <button
                            type="button"
                            onClick={() => handleSavePrice(product)}
                            className={`px-4 py-1.5 rounded font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                              isUpdated
                                ? 'bg-success text-white'
                                : 'bg-light-primary text-light-on-primary hover:bg-brand-charcoal'
                            }`}
                          >
                            {isUpdated ? 'تم التحديث' : 'تحديث السعر'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}

      {/* Section: Receive Orders */}
      {section === 'orders' && (
        <section className="flex flex-col gap-6">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  الطلبات الواردة
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  مراجعة طلبات العملاء الجديدة والموافقة على تجهيزها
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
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      رقم الطلب
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      العميل
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      عدد الأصناف
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الإجمالي
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الإجراء
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-light-surface-container-low/60">
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant">
                        {order.id}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                        {order.customerName}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                        {order.itemsCount} أصناف
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                        {order.total.toLocaleString('en-US')} ر.س
                      </td>
                      <td className="px-6 py-3.5">
                        {order.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => acceptOrder(order.id)}
                            className="px-4 py-1.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-[12px] font-semibold hover:opacity-90 whitespace-nowrap"
                          >
                            قبول وتجهيز
                          </button>
                        )}
                        {order.status === 'processing' && (
                          <button
                            type="button"
                            onClick={() => completeOrder(order.id)}
                            className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-brand-charcoal whitespace-nowrap"
                          >
                            جاري التجهيز · إنهاء
                          </button>
                        )}
                        {order.status === 'completed' && (
                          <span className="inline-flex px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-success font-label text-[12px] font-semibold whitespace-nowrap">
                            تم التسليم
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}

      {/* Section: Sales Return */}
      {section === 'returns' && (
        <section className="flex flex-col gap-6">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6">
            <header className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <div className="flex flex-col">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  تسجيل راجع مبيعات
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  إدخال بيانات الفاتورة والمنتج المرتجع لإعادته إلى المخزون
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

            <form
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
              onSubmit={handleReturnSubmit}
            >
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  رقم الفاتورة
                </span>
                <input
                  type="text"
                  required
                  value={retInvoice}
                  onChange={(e) => setRetInvoice(e.target.value)}
                  placeholder="INV-2026-884"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  المنتج المرتجع
                </span>
                <input
                  type="text"
                  required
                  value={retProduct}
                  onChange={(e) => setRetProduct(e.target.value)}
                  placeholder="قارئ باركود ثنائي الأبعاد USB"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  الكمية المرتجعة
                </span>
                <input
                  type="number"
                  min="1"
                  value={retQty}
                  onChange={(e) => setRetQty(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  سبب الإرجاع
                </span>
                <input
                  type="text"
                  required
                  value={retReason}
                  onChange={(e) => setRetReason(e.target.value)}
                  placeholder="استبدال بموديل آخر"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {retSaved && (
                <div className="md:col-span-2 rounded-md bg-light-surface-container-low border border-success p-4 text-success">
                  <p className="font-label text-[14px] font-semibold">
                    تم تسجيل راجع المبيعات وتحديث المخزون بنجاح.
                  </p>
                </div>
              )}

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors whitespace-nowrap"
                >
                  <span>تأكيد راجع المبيعات</span>
                </button>
              </div>
            </form>
          </article>

          {/* Returns Log (includes Customer return requests) */}
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant">
              <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                سجل مرتجعات المبيعات وطلبات الاسترجاع ({returns.length})
              </h3>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      رقم الفاتورة
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      المنتج
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الكمية
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      السبب
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الحالة / الإجراء
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {returns.map((ret) => (
                    <tr key={ret.id} className="hover:bg-light-surface-container-low/60">
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant">
                        {ret.invoiceNumber}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                        {ret.productName}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                        {ret.quantity}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface-variant">
                        {ret.reason}
                      </td>
                      <td className="px-6 py-3.5">
                        {ret.status === 'pending' ? (
                          <button
                            type="button"
                            onClick={() => approveReturn(ret.id)}
                            className="px-3 py-1.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-[12px] font-semibold hover:opacity-90 whitespace-nowrap"
                          >
                            اعتماد وإعادة للمخزون
                          </button>
                        ) : (
                          <span className="inline-flex px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-success font-label text-[12px] font-semibold whitespace-nowrap">
                            معتمد بالمخزون
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}
    </PortalShell>
  );
}
