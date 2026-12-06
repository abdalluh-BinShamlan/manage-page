import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { CustomerSection } from '../types/store';
import { NavItemConfig, PortalShell } from './PortalShell';

const HEADER_META: Record<CustomerSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'واجهة العميل',
    subtitle: 'تصفح المنتجات، متابعة السلة، مراجعة الحساب، وطلب الاسترجاع',
  },
  browse: {
    title: 'تصفح وإضافة منتج',
    subtitle: 'استعراض المنتجات المتوفرة وإضافتها إلى سلة المشتريات',
  },
  cart: {
    title: 'الاطلاع على السلة',
    subtitle: 'مراجعة المنتجات المضافة وإتمام الطلب',
  },
  account: {
    title: 'الاطلاع على الحساب اللي عليه',
    subtitle: 'متابعة كشف الحساب والمبالغ المستحقة والفواتير',
  },
  return: {
    title: 'طلب استرجاع منتج',
    subtitle: 'تقديم ومتابعة طلبات استرجاع المنتجات المشتراة',
  },
};

export function CustomerDashboard() {
  const {
    session,
    logout,
    products,
    cart,
    invoices,
    creditLimitTotal,
    lastPaymentAmount,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    checkoutCart,
    payInvoice,
    submitSalesReturn,
  } = useStore();

  const [section, setSection] = useState<CustomerSection>('overview');
  const [browseQuery, setBrowseQuery] = useState('');
  const [browseCategory, setBrowseCategory] = useState<string>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  // Return request form
  const [retOrderId, setRetOrderId] = useState('');
  const [retProductName, setRetProductName] = useState('');
  const [retReason, setRetReason] = useState('');
  const [retSent, setRetSent] = useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems: NavItemConfig[] = [
    { id: 'overview', label: 'الرئيسية', icon: 'home' },
    { id: 'browse', label: 'تصفح وإضافة منتج', icon: 'store' },
    {
      id: 'cart',
      label: 'الاطلاع على السلة',
      icon: 'shopping_cart',
      badgeCount: totalCartItems,
    },
    { id: 'account', label: 'الاطلاع على الحساب', icon: 'account_balance_wallet' },
    { id: 'return', label: 'طلب استرجاع منتج', icon: 'keyboard_return' },
  ];

  const filteredProducts = useMemo(() => {
    const q = browseQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        browseCategory === 'all' || p.categoryKey === browseCategory;
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [products, browseQuery, browseCategory]);

  const cartDetails = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotal: product.price * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const subtotal = cartDetails.reduce((sum, i) => sum + i.lineTotal, 0);
  const vat = Math.round(subtotal * 0.15);
  const grandTotal = subtotal + vat;

  const dueAmount = invoices
    .filter((inv) => inv.status === 'due')
    .reduce((sum, inv) => sum + inv.amount, 0);
  const availableCredit = Math.max(0, creditLimitTotal - dueAmount);

  const handleAddToCart = (productId: string) => {
    addToCart(productId);
    setJustAddedId(productId);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === productId ? null : curr));
    }, 1500);
  };

  const handleCheckout = () => {
    const created = checkoutCart();
    if (created) {
      setOrderPlacedId(created.id);
    }
  };

  const handleReturnRequest = (e: React.FormEvent) => {
    e.preventDefault();
    submitSalesReturn({
      invoiceNumber: retOrderId,
      productName: retProductName,
      quantity: 1,
      reason: retReason,
      source: 'customer',
    });
    setRetSent(true);
    setRetOrderId('');
    setRetProductName('');
    setRetReason('');
  };

  const meta = HEADER_META[section];

  return (
    <PortalShell
      portalTitle="بوابة العميل"
      navAriaLabel="قائمة العميل"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(id) => {
        setSection(id as CustomerSection);
        setOrderPlacedId(null);
        setRetSent(false);
      }}
      userName={session?.displayName || 'خالد السالم'}
      userRoleLabel="حساب عميل"
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      roleTag="صلاحية: العميل"
      onLogout={logout}
    >
      {/* Overview Grid (4 Customer Modules) */}
      {section === 'overview' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <article
            onClick={() => setSection('browse')}
            className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
          >
            <div className="flex flex-col gap-2">
              <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  store
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                تصفح وإضافة منتج
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                استعراض المنتجات المتوفرة وإضافتها إلى سلة المشتريات.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-light-on-surface">
                تصفح المتجر ({products.length} منتجات)
              </span>
              <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </footer>
          </article>

          <article
            onClick={() => setSection('cart')}
            className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
          >
            <div className="flex flex-col gap-2">
              <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  shopping_cart
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                الاطلاع على السلة
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                مراجعة المنتجات المضافة وإتمام الطلب.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-light-on-surface">
                محتويات السلة ({totalCartItems} منتجات)
              </span>
              <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </footer>
          </article>

          <article
            onClick={() => setSection('account')}
            className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
          >
            <div className="flex flex-col gap-2">
              <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  account_balance_wallet
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                الاطلاع على الحساب اللي عليه
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                متابعة كشف الحساب والمبالغ المستحقة والفواتير.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-light-on-surface tabular-nums">
                الرصيد المستحق ({dueAmount.toLocaleString('en-US')} ر.س)
              </span>
              <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </footer>
          </article>

          <article
            onClick={() => setSection('return')}
            className="h-full cursor-pointer rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-120"
          >
            <div className="flex flex-col gap-2">
              <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  keyboard_return
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                طلب استرجاع منتج
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                تقديم ومتابعة طلبات استرجاع المنتجات المشتراة.
              </p>
            </div>
            <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[13px] font-semibold text-light-on-surface">
                تقديم طلب استرجاع
              </span>
              <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </footer>
          </article>
        </section>
      )}

      {/* Section: Browse & Add Product */}
      {section === 'browse' && (
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                المنتجات المتوفرة
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSection('cart')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-[12px] font-semibold whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    shopping_cart
                  </span>
                  <span>السلة ({totalCartItems})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSection('overview')}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-[12px] font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
                >
                  <span>العودة للرئيسية</span>
                </button>
              </div>
            </div>

            <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-3 flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={browseQuery}
                onChange={(e) => setBrowseQuery(e.target.value)}
                placeholder="ابحث عن منتج بالاسم أو الرمز..."
                className="w-full sm:w-64 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-1 p-1 bg-light-surface-container rounded">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'electronics', label: 'نقاط البيع' },
                  { id: 'supplies', label: 'مكتبية' },
                  { id: 'accessories', label: 'ملحقات' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setBrowseCategory(cat.id)}
                    className={`px-3 py-1 rounded-sm text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      browseCategory === cat.id
                        ? 'bg-light-surface-container-lowest text-light-on-surface'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-8 text-center text-light-on-surface-variant">
              لا توجد منتجات مطابقة للبحث الحالي.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
              {filteredProducts.map((product) => {
                const isAdded = justAddedId === product.id;
                const outOfStock = product.stock === 0;
                return (
                  <article
                    key={product.id}
                    className="h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[13px] text-light-on-surface-variant">
                          {product.sku}
                        </span>
                        <span className="font-label text-[12px] text-light-on-surface-variant">
                          {product.category}
                        </span>
                      </div>
                      <h3 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                        {product.name}
                      </h3>
                      <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                        {product.description}
                      </p>
                    </div>
                    <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <span className="font-headline text-[18px] font-bold text-light-on-surface tabular-nums">
                        {product.price.toLocaleString('en-US')} ر.س
                      </span>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleAddToCart(product.id)}
                        className={`px-4 py-2 rounded font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                          outOfStock
                            ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                            : isAdded
                            ? 'bg-success text-white'
                            : 'bg-light-primary text-light-on-primary hover:bg-brand-charcoal'
                        }`}
                      >
                        {outOfStock
                          ? 'نفذ من المخزون'
                          : isAdded
                          ? 'تمت الإضافة'
                          : 'إضافة للسلة'}
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Section: Cart */}
      {section === 'cart' && (
        <section className="flex flex-col gap-6">
          {orderPlacedId && (
            <div className="rounded-md bg-light-surface-container-low border border-success p-4 text-success flex flex-wrap items-center justify-between gap-3">
              <p className="font-label text-[14px] font-semibold">
                تم إرسال الطلب ({orderPlacedId}) بنجاح وإصدار الفاتورة في كشف حسابك.
              </p>
              <button
                type="button"
                onClick={() => setSection('account')}
                className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-semibold"
              >
                عرض الفاتورة في الحساب
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <article className="xl:col-span-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
              <header className="pb-4 border-b border-light-outline-variant flex items-center justify-between">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  محتويات السلة ({totalCartItems} منتجات)
                </h2>
                <button
                  type="button"
                  onClick={() => setSection('browse')}
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-[12px] font-semibold whitespace-nowrap"
                >
                  تصفح المزيد
                </button>
              </header>

              {cartDetails.length === 0 ? (
                <div className="py-10 text-center flex flex-col items-center gap-3">
                  <p className="font-body text-[14px] text-light-on-surface-variant">
                    سلة المشتريات فارغة حالياً.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSection('browse')}
                    className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-[13px] font-semibold"
                  >
                    استعراض المنتجات
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-light-outline-variant">
                  {cartDetails.map((item) => (
                    <div
                      key={item.productId}
                      className="py-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex flex-col">
                        <span className="font-title text-[16px] font-semibold text-light-on-surface">
                          {item.product.name}
                        </span>
                        <span className="font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                          الكمية: {item.quantity} × {item.product.price} ر.س
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="inline-flex items-center border border-light-outline-variant rounded">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productId, 1)}
                            aria-label="زيادة الكمية"
                            className="px-2.5 py-1 text-[14px] font-semibold hover:bg-light-surface-container-low"
                          >
                            +
                          </button>
                          <span className="px-3 py-1 font-mono text-[13px] tabular-nums border-x border-light-outline-variant">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.productId, -1)}
                            aria-label="إنقاص الكمية"
                            className="px-2.5 py-1 text-[14px] font-semibold hover:bg-light-surface-container-low"
                          >
                            -
                          </button>
                        </div>

                        <span className="font-headline text-[18px] font-bold text-light-on-surface tabular-nums min-w-[85px] text-left">
                          {item.lineTotal.toLocaleString('en-US')} ر.س
                        </span>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          aria-label="حذف من السلة"
                          className="text-light-error hover:opacity-80 p-1"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <h3 className="font-title text-[18px] font-semibold text-light-on-surface">
                  ملخص الطلب
                </h3>
                <div className="flex justify-between font-body text-[14px] text-light-on-surface-variant">
                  <span>المجموع الفرعي</span>
                  <span className="font-mono tabular-nums">
                    {subtotal.toLocaleString('en-US')} ر.س
                  </span>
                </div>
                <div className="flex justify-between font-body text-[14px] text-light-on-surface-variant">
                  <span>ضريبة القيمة المضافة (15%)</span>
                  <span className="font-mono tabular-nums">
                    {vat.toLocaleString('en-US')} ر.س
                  </span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex justify-between font-title text-[18px] font-semibold text-light-on-surface">
                  <span>الإجمالي</span>
                  <span className="font-mono tabular-nums">
                    {grandTotal.toLocaleString('en-US')} ر.س
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={cartDetails.length === 0}
                onClick={handleCheckout}
                className="w-full py-3 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                إتمام الطلب
              </button>
            </article>
          </div>
        </section>
      )}

      {/* Section: Account Balance */}
      {section === 'account' && (
        <section className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                المبلغ المستحق عليك
              </span>
              <span className="font-headline text-[22px] font-bold text-light-error tabular-nums">
                {dueAmount.toLocaleString('en-US')} ر.س
              </span>
            </article>
            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                الحد الائتماني المتاح
              </span>
              <span className="font-headline text-[22px] font-bold text-success tabular-nums">
                {availableCredit.toLocaleString('en-US')} ر.س
              </span>
            </article>
            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                آخر دفعة مسددة
              </span>
              <span className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums">
                {lastPaymentAmount.toLocaleString('en-US')} ر.س
              </span>
            </article>
          </div>

          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                كشف الحساب والفواتير
              </h2>
              <button
                type="button"
                onClick={() => setSection('overview')}
                className="px-4 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-[12px] font-semibold whitespace-nowrap"
              >
                العودة للرئيسية
              </button>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      رقم الفاتورة
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      التاريخ
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      المبلغ
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      الحالة
                    </th>
                    <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                      إجراء
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-light-surface-container-low/60">
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant">
                        {inv.id}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                        {inv.date}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface tabular-nums">
                        {inv.amount.toLocaleString('en-US')} ر.س
                      </td>
                      <td className="px-6 py-3.5">
                        {inv.status === 'due' ? (
                          <span className="inline-flex px-2.5 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[12px] font-semibold whitespace-nowrap">
                            مستحق الدفع
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-success font-label text-[12px] font-semibold whitespace-nowrap">
                            مسددة
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3.5">
                        {inv.status === 'due' ? (
                          <button
                            type="button"
                            onClick={() => payInvoice(inv.id)}
                            className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-brand-charcoal whitespace-nowrap"
                          >
                            سداد الفاتورة
                          </button>
                        ) : (
                          <span className="font-body text-[12px] text-light-on-surface-variant">
                            مكتملة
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

      {/* Section: Product Return Request */}
      {section === 'return' && (
        <section className="flex flex-col gap-6">
          <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6 max-w-3xl">
            <header className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <div className="flex flex-col">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  تقديم طلب استرجاع منتج
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  حدد رقم الطلب والمنتج المراد إرجاعه مع توضيح السبب
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSection('overview')}
                className="px-4 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-[12px] font-semibold whitespace-nowrap"
              >
                العودة للرئيسية
              </button>
            </header>

            <form className="flex flex-col gap-4" onSubmit={handleReturnRequest}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    رقم الطلب / الفاتورة
                  </span>
                  <input
                    type="text"
                    required
                    value={retOrderId}
                    onChange={(e) => setRetOrderId(e.target.value)}
                    placeholder="INV-2026-884"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    اسم المنتج
                  </span>
                  <input
                    type="text"
                    required
                    value={retProductName}
                    onChange={(e) => setRetProductName(e.target.value)}
                    placeholder="طابعة باركود حرارية لاسلكية"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  سبب طلب الاسترجاع
                </span>
                <textarea
                  rows={3}
                  required
                  value={retReason}
                  onChange={(e) => setRetReason(e.target.value)}
                  placeholder="اذكر سبب الاسترجاع (مثال: وجود خلل مصنعي أو عدم مطابقة المواصفات)..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {retSent && (
                <div className="rounded-md bg-light-surface-container-low border border-success p-4 text-success">
                  <p className="font-label text-[14px] font-semibold">
                    تم إرسال طلب استرجاع المنتج بنجاح، وسيتم مراجعته من قبل البائع.
                  </p>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors whitespace-nowrap"
                >
                  إرسال طلب الاسترجاع
                </button>
              </div>
            </form>
          </article>
        </section>
      )}
    </PortalShell>
  );
}
