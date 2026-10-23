'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  FileSpreadsheet,
  RotateCcw,
  AlertTriangle,
  TrendingUp,
  History,
  ShieldCheck,
  Building2,
  ClipboardList,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useI18nStore } from '@/store/i18nStore';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const currentUser = useAuthStore((s) => s.currentUser);
  const t = useI18nStore((s) => s.t);
  const isRTL = useI18nStore((s) => s.isRTL);

  const allNavItems = [
    { labelKey: 'dashboard' as const, href: '/', icon: LayoutDashboard, badge: null, roles: ['admin', 'manager'] },
    { labelKey: 'pos' as const, href: '/pos', icon: ShoppingCart, badge: 'Live', isHot: true, roles: ['admin', 'manager', 'cashier'] },
    { labelKey: 'inventory' as const, href: '/inventory', icon: Boxes, badge: null, roles: ['admin', 'manager', 'cashier', 'stocker'] },
    { labelKey: 'factures' as const, href: '/factures', icon: FileSpreadsheet, badge: null, roles: ['admin', 'manager', 'cashier'] },
    { labelKey: 'creditNotes' as const, href: '/credit-notes', icon: RotateCcw, badge: null, roles: ['admin', 'manager'] },
    { labelKey: 'damaged' as const, href: '/damaged', icon: AlertTriangle, badge: null, roles: ['admin', 'manager', 'stocker'] },
    { labelKey: 'suppliers' as const, href: '/suppliers', icon: Building2, badge: null, roles: ['admin', 'manager'] },
    { labelKey: 'purchaseOrders' as const, href: '/purchase-orders', icon: ClipboardList, badge: 'PO', roles: ['admin', 'manager'] },
    { labelKey: 'analytics' as const, href: '/analytics', icon: TrendingUp, badge: 'YoY', roles: ['admin', 'manager'] },
    { labelKey: 'audit' as const, href: '/audit', icon: History, badge: 'Logs', roles: ['admin', 'manager'] },
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(currentUser.role));

  const rbacDesc =
    currentUser.role === 'admin'
      ? t.common.adminAccess
      : currentUser.role === 'manager'
      ? t.common.managerAccess
      : currentUser.role === 'stocker'
      ? t.common.stockerAccess
      : t.common.cashierAccess;

  const content = (
    <aside className="w-64 border-e border-zinc-200 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/90 backdrop-blur-xl flex flex-col justify-between shrink-0 h-full transition-colors z-40">
      {/* Brand Header */}
      <div>
        <div className="h-16 px-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-600/30">
              F
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                Facture<span className="text-indigo-600 dark:text-indigo-400">Flow</span>
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono block -mt-0.5">
                Enterprise v1.0.0
              </span>
            </div>
          </div>

          {/* Mobile close button */}
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-14rem)]">
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {t.nav.coreModules}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const label = t.nav[item.labelKey];

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onClose && onClose()}
                className={`group flex items-center justify-between px-3 py-3 rounded-xl text-xs font-semibold transition-all min-h-[44px] ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-zinc-500 dark:text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                    }`}
                  />
                  <span>{label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-md font-mono font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : item.isHot
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer Role / System Info */}
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 shrink-0">
        <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              {t.common.rbacGuard}
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 capitalize">
              {t.roles[currentUser.role]}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1">{rbacDesc}</p>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">
        {content}
      </div>

      {/* Mobile Drawer Backdrop and Slide-over */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <div
            className={`relative flex-1 flex flex-col max-w-xs w-full bg-zinc-950 shadow-2xl z-50 transform transition-transform duration-300 ${
              isRTL ? 'animate-in slide-in-from-right' : 'animate-in slide-in-from-left'
            }`}
          >
            {content}
          </div>
        </div>
      )}
    </>
  );
};
