import React, { useState } from 'react';
import { BrandLogo } from './BrandLogo';

export interface NavItemConfig {
  id: string;
  label: string;
  icon: string;
  badgeCount?: number;
}

interface PortalShellProps {
  portalTitle: string;
  navAriaLabel: string;
  navItems: NavItemConfig[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  userName: string;
  userRoleLabel: string;
  pageTitle: string;
  pageSubtitle: string;
  roleTag: string;
  showBackToOverview?: boolean;
  onBackToOverview?: () => void;
  backAriaLabel?: string;
  onLogout: () => void;
  children: React.ReactNode;
}

export function PortalShell({
  portalTitle,
  navAriaLabel,
  navItems,
  activeSection,
  onSelectSection,
  userName,
  userRoleLabel,
  pageTitle,
  pageSubtitle,
  roleTag,
  showBackToOverview = false,
  onBackToOverview,
  backAriaLabel = 'العودة للرئيسية',
  onLogout,
  children,
}: PortalShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (id: string) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr] bg-light-surface text-light-on-surface overflow-x-hidden">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/45 z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Shell */}
      <aside
        className={`bg-brand-charcoal text-light-on-primary-container p-5 lg:p-6 flex-col justify-between gap-8 md:flex md:static md:min-h-screen ${
          mobileMenuOpen
            ? 'fixed inset-y-0 right-0 z-40 w-[260px] flex shadow-xl'
            : 'hidden'
        }`}
      >
        <div className="flex flex-col gap-7">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-dark-outline-variant">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size="md" />
              <div className="flex flex-col min-w-0">
                <span className="font-display text-[16px] leading-[24px] font-semibold text-light-on-primary whitespace-nowrap truncate">
                  Bridge Junction
                </span>
                <span className="font-label text-[12px] leading-[16px] font-semibold text-brand-amber whitespace-nowrap">
                  {portalTitle}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="إغلاق القائمة"
              className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded bg-dark-surface-container-high text-brand-silver hover:text-light-on-primary shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav className="flex flex-col gap-1" aria-label={navAriaLabel}>
            {navItems.map((item) => {
              const active = item.id === activeSection;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded font-label text-[14px] leading-[20px] font-semibold text-right transition-colors duration-120 whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'text-brand-silver hover:bg-dark-surface-container-high hover:text-light-on-primary'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        active ? 'filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span
                      className={`font-mono text-[12px] tabular-nums px-1.5 py-0.5 rounded-sm shrink-0 ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-dark-surface-container-high text-brand-amber'
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-dark-outline-variant flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="font-label text-[14px] leading-[20px] font-semibold text-light-on-primary truncate">
              {userName}
            </span>
            <span className="font-body text-[12px] leading-[16px] font-semibold text-brand-silver truncate">
              {userRoleLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high text-brand-silver hover:text-light-on-primary transition-colors duration-120 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex flex-col min-h-screen min-w-0">
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>

            {showBackToOverview && onBackToOverview && (
              <button
                type="button"
                onClick={onBackToOverview}
                aria-label={backAriaLabel}
                className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors duration-120 shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            )}

            <div className="flex flex-col min-w-0">
              <h1 className="font-headline text-[20px] sm:text-[22px] leading-[30px] font-bold text-light-on-surface truncate">
                {pageTitle}
              </h1>
              <p className="font-body text-[13px] sm:text-[14px] leading-[22px] text-light-on-surface-variant truncate">
                {pageSubtitle}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[12px] leading-[16px] font-semibold whitespace-nowrap shrink-0">
            {roleTag}
          </span>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6 flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
