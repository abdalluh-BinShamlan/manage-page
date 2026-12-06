import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types/store';
import { BrandLogo } from './BrandLogo';

const ROLE_META: Record<
  UserRole,
  {
    title: string;
    icon: string;
    submitLabel: string;
    placeholder: string;
    defaultIdentifier: string;
  }
> = {
  customer: {
    title: 'عميل',
    icon: 'shopping_bag',
    submitLabel: 'دخول إلى حساب العميل',
    placeholder: 'customer@bridgejunction.sa',
    defaultIdentifier: 'customer@bridgejunction.sa',
  },
  seller: {
    title: 'بائع',
    icon: 'storefront',
    submitLabel: 'دخول إلى حساب البائع',
    placeholder: 'seller@bridgejunction.sa',
    defaultIdentifier: 'seller@bridgejunction.sa',
  },
  manager: {
    title: 'مدير',
    icon: 'admin_panel_settings',
    submitLabel: 'دخول إلى حساب المدير',
    placeholder: 'manager@bridgejunction.sa',
    defaultIdentifier: 'manager@bridgejunction.sa',
  },
};

export function LoginView() {
  const { login } = useStore();
  const [selectedRole, setSelectedRole] = useState<UserRole>('manager');
  const [identifier, setIdentifier] = useState('manager@bridgejunction.sa');
  const [password, setPassword] = useState('••••••••');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setIdentifier(ROLE_META[role].defaultIdentifier);
    setForgotNotice(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(selectedRole, identifier);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-12 overflow-x-hidden">
      {/* Right Brand Panel (RTL start) */}
      <aside className="md:col-span-5 bg-brand-charcoal text-light-on-primary-container p-6 sm:p-8 lg:p-12 flex flex-col justify-between gap-6 sm:gap-8">
        <div className="flex items-center gap-4">
          <BrandLogo size="lg" />
          <div className="flex flex-col">
            <span className="font-display text-[18px] leading-[26px] font-semibold text-light-on-primary">
              Bridge Junction
            </span>
            <span className="font-body text-[14px] leading-[22px] text-brand-silver">
              منصة إدارة المبيعات والعمليات
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 max-w-prose">
          <h1 className="font-display text-[28px] sm:text-[36px] leading-[36px] sm:leading-[44px] font-bold text-light-on-primary [text-wrap:balance]">
            بوابة الدخول الموحدة لإدارة متجرك
          </h1>
          <p className="font-body text-[16px] leading-[24px] text-brand-silver">
            اختر نوع حسابك للوصول المباشر إلى صلاحيات المدير أو البائع أو العميل في بيئة عمل متكاملة وسريعة.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-dark-outline-variant">
          <div className="flex flex-col gap-1">
            <span className="font-label text-[12px] leading-[16px] font-semibold text-brand-amber">
              المدير
            </span>
            <span className="font-body text-[12px] leading-[16px] text-brand-silver">
              العملاء والتقارير والمخزون
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-[12px] leading-[16px] font-semibold text-brand-amber">
              البائع
            </span>
            <span className="font-body text-[12px] leading-[16px] text-brand-silver">
              المنتجات والطلبات والأسعار
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-[12px] leading-[16px] font-semibold text-brand-amber">
              العميل
            </span>
            <span className="font-body text-[12px] leading-[16px] text-brand-silver">
              التصفح والسلة والحساب
            </span>
          </div>
        </div>
      </aside>

      {/* Left Auth Form Area */}
      <main className="md:col-span-7 flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-light-surface">
        <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h2 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface">
              تسجيل الدخول
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
              حدد نوع المستخدم ثم أدخل بيانات الدخول للمتابعة
            </p>
          </header>

          {/* Role Selector (3 Roles: عميل - بائع - مدير) */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-[12px] leading-[16px] font-semibold text-light-on-surface">
              نوع المستخدم
            </span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="اختر نوع المستخدم">
              {(['customer', 'seller', 'manager'] as UserRole[]).map((role) => {
                const isSelected = selectedRole === role;
                const meta = ROLE_META[role];
                return (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectRole(role)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-md px-2 py-3 transition-colors duration-120 whitespace-nowrap ${
                      isSelected
                        ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[22px] ${
                        isSelected ? 'filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {meta.icon}
                    </span>
                    <span className="font-label text-[14px] leading-[20px] font-semibold">
                      {meta.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1 w-full">
              <span className="font-label text-[12px] leading-[16px] font-semibold text-light-on-surface">
                البريد الإلكتروني أو اسم المستخدم
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute right-3 text-light-on-surface-variant text-[18px] pointer-events-none"
                >
                  person
                </span>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={ROLE_META[selectedRole].placeholder}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pr-10 pl-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1 w-full">
              <span className="font-label text-[12px] leading-[16px] font-semibold text-light-on-surface">
                كلمة المرور
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute right-3 text-light-on-surface-variant text-[18px] pointer-events-none"
                >
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pr-10 pl-10 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="إظهار أو إخفاء كلمة المرور"
                  className="absolute left-3 text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-[14px] text-light-on-surface-variant">
                  تذكرني
                </span>
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice((prev) => !prev)}
                className="font-label text-[12px] font-semibold text-light-secondary hover:underline whitespace-nowrap"
              >
                نسيت كلمة المرور؟
              </button>
            </div>

            {forgotNotice && (
              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 text-light-on-surface-variant text-[13px] leading-[20px]">
                لإعادة تعيين كلمة المرور، يرجى التواصل مع المدير العام أو استخدام بيانات الدخول الافتراضية المعبأة أعلاه.
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-brand-charcoal transition-colors duration-120 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary w-full whitespace-nowrap"
            >
              <span>{ROLE_META[selectedRole].submitLabel}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
