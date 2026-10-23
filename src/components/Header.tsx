'use client';

import React, { useState } from 'react';
import {
  Search,
  Moon,
  Sun,
  ChevronRight,
  Lock,
  CheckCircle2,
  Menu,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useI18nStore } from '@/store/i18nStore';
import { UserRole } from '@/types';
import { RoleAuthModal } from './RoleAuthModal';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  onOpenCommandPalette: () => void;
  onOpenMobileMenu?: () => void;
  title?: string;
  breadcrumbs?: string[];
}

export const Header: React.FC<HeaderProps> = ({
  onOpenCommandPalette,
  onOpenMobileMenu,
  title,
  breadcrumbs = ['FactureFlow', 'Dashboard'],
}) => {
  const currentUser = useAuthStore((s) => s.currentUser);
  const isDarkMode = useThemeStore((s) => s.isDarkMode);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const t = useI18nStore((s) => s.t);
  const isRTL = useI18nStore((s) => s.isRTL);

  const [authModalTarget, setAuthModalTarget] = useState<UserRole | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const roleColors: Record<UserRole, string> = {
    admin: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    manager: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    cashier: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    stocker: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  };

  const roleLabels: Record<UserRole, string> = {
    admin: t.roles.admin,
    manager: t.roles.manager,
    cashier: t.roles.cashier,
    stocker: t.roles.stocker,
  };

  const handleRoleClick = (role: UserRole) => {
    if (currentUser.role === role) return;
    setAuthModalTarget(role);
  };

  const handleAuthSuccess = (role: UserRole) => {
    setSuccessToast(`${t.header.switchedTo} ${roleLabels[role].toUpperCase()}`);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  return (
    <>
      <header className="h-16 border-b border-zinc-200 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors">
        {/* Left Side: Mobile Hamburger & Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onOpenMobileMenu && (
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs truncate">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb}>
                {idx > 0 && (
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-zinc-400 shrink-0 ${isRTL ? 'rotate-180' : ''}`}
                  />
                )}
                <span
                  className={`truncate ${
                    idx === breadcrumbs.length - 1
                      ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                      : 'hidden sm:inline text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                  }`}
                >
                  {crumb}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Command Palette Trigger */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 min-h-[40px] bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-500 dark:text-zinc-400 transition"
            title="Search (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.header.search}</span>
            <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] font-mono bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded text-zinc-600 dark:text-zinc-300">
              Ctrl+K
            </kbd>
          </button>

          {/* Role Switcher Bar: Responsive on mobile as compact dropdown or icons */}
          <div className="hidden sm:flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
            {(['admin', 'manager', 'cashier', 'stocker'] as UserRole[]).map((role) => {
              const isActive = currentUser.role === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleClick(role)}
                  title={
                    isActive
                      ? `${t.header.currentlyActive} ${roleLabels[role]}`
                      : `${t.header.authenticateTo} ${roleLabels[role]}`
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg capitalize transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-white dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-zinc-200 dark:border-zinc-700/60'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  {!isActive && <Lock className="w-2.5 h-2.5 opacity-50" />}
                  {roleLabels[role]}
                </button>
              );
            })}
          </div>

          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition"
            title={t.header.toggleTheme}
            aria-label="Toggle theme"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {/* User Profile Badge */}
          <div className="flex items-center gap-2 ps-1 sm:ps-2 border-s border-zinc-200 dark:border-zinc-800">
            <div className="w-8 h-8 rounded-full bg-linear-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-indigo-500/20 shrink-0">
              {currentUser.fullName
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div className="hidden xl:block text-start">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-none">
                {currentUser.fullName}
              </p>
              <span
                className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono uppercase font-bold border ${
                  roleColors[currentUser.role]
                }`}
              >
                {roleLabels[currentUser.role]}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Role Authentication Modal */}
      <RoleAuthModal
        isOpen={!!authModalTarget}
        targetRole={authModalTarget}
        onClose={() => setAuthModalTarget(null)}
        onSuccess={handleAuthSuccess}
      />

      {/* Success Toast Notification */}
      {successToast && (
        <div className="fixed bottom-5 end-5 z-50 p-3.5 bg-zinc-950 border border-emerald-500/40 rounded-2xl shadow-2xl text-xs text-emerald-300 flex items-center gap-2.5 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-semibold">{successToast}</span>
        </div>
      )}
    </>
  );
};
