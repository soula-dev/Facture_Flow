import React from 'react';

export const KeyboardShortcutsFooter = React.memo(function KeyboardShortcutsFooter() {
  return (
    <footer className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800/80 px-4 py-2 hidden md:flex items-center justify-between text-[11px] shadow-lg">
      <div className="flex items-center gap-2 font-medium text-zinc-600 dark:text-zinc-300">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">Keyboard Shortcuts:</span>
      </div>
      <div className="flex items-center gap-3 lg:gap-5">
        <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-200 shadow-xs">+</kbd>
          <span className="text-zinc-400">/</span>
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-200 shadow-xs">↑</kbd>
          <span>Qty Up</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-200 shadow-xs">-</kbd>
          <span className="text-zinc-400">/</span>
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-200 shadow-xs">↓</kbd>
          <span>Qty Down</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-200 shadow-xs">Del</kbd>
          <span>Remove</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
          <kbd className="px-1.5 py-0.5 rounded bg-indigo-500/10 dark:bg-indigo-950/60 border border-indigo-500/40 font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400 shadow-xs">F4</kbd>
          <span>Search Bar</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
          <kbd className="px-1.5 py-0.5 rounded bg-indigo-600 border border-indigo-500 font-mono text-[10px] font-bold text-white shadow-xs">F2</kbd>
          <span className="text-zinc-400 font-mono">/</span>
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-200 shadow-xs">Ctrl+Enter</kbd>
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">Checkout</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-200 shadow-xs">Esc</kbd>
          <span>Close Modal</span>
        </span>
      </div>
    </footer>
  );
});
