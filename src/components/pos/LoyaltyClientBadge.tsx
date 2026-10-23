import React from 'react';
import { User, Sparkles, X } from 'lucide-react';
import { Client } from '@/types';
import { isWalkInClient, getLoyaltyTier, getLoyaltyTierKey } from '@/lib/loyalty';

interface LoyaltyClientBadgeProps {
  selectedClient: Client;
  onOpenSearch: () => void;
  onResetToWalkIn: () => void;
}

export const LoyaltyClientBadge = React.memo(function LoyaltyClientBadge({
  selectedClient,
  onOpenSearch,
  onResetToWalkIn,
}: LoyaltyClientBadgeProps) {
  const isWalkIn = isWalkInClient(selectedClient);
  const tierKey = getLoyaltyTierKey(selectedClient);
  const tier = getLoyaltyTier(selectedClient);
  const visits = selectedClient.totalVisits || 0;

  if (isWalkIn) {
    return (
      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-100/90 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-300 font-bold shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                Comptoir / Walk-in Customer
              </p>
              <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 shrink-0">
                Default
              </span>
            </div>
            <p className="text-[10px] text-zinc-400">
              Standard POS Cash Sale • No Fidelity
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSearch}
          className="px-2.5 py-1.5 min-h-[32px] bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 transition shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Attach Client / Fidelity
        </button>
      </div>
    );
  }

  if (tierKey === 'VIP') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-amber-500/50 bg-gradient-to-r from-amber-500/20 via-yellow-400/20 to-amber-500/20 p-2.5 shadow-sm shadow-amber-500/10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl animate-pulse">⭐</span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-xs font-black text-amber-900 dark:text-amber-200 truncate">
                  {selectedClient.name}
                </p>
                <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500 text-white shadow-xs">
                  VIP {tier.minVisits}+ VISITS
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                <span>{visits} Completed Visits</span>
                <span>•</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-black">
                  {tier.discount} Auto-Loyalty Discount
                </span>
                {selectedClient.loyaltyCode && (
                  <span className="font-mono opacity-80 bg-amber-500/20 px-1 rounded">
                    {selectedClient.loyaltyCode}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="px-2 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 rounded-lg transition"
            >
              Change
            </button>
            <button
              type="button"
              onClick={onResetToWalkIn}
              title="Reset to Walk-in"
              className="p-1.5 text-amber-700 dark:text-amber-300 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tierKey === 'Gold') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-amber-400/40 bg-amber-500/10 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">🥇</span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                  {selectedClient.name}
                </p>
                <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  Gold Member
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                {visits} Visits • <span className="text-emerald-500 font-bold">{tier.discount} Auto Discount</span>
                {selectedClient.loyaltyCode && ` • ${selectedClient.loyaltyCode}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="px-2 py-1 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg"
            >
              Change
            </button>
            <button
              type="button"
              onClick={onResetToWalkIn}
              title="Reset to Walk-in"
              className="p-1.5 text-zinc-400 hover:text-rose-500 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tierKey === 'Silver') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-indigo-300/40 dark:border-indigo-700/40 bg-indigo-50/50 dark:bg-indigo-950/30 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">🥈</span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                  {selectedClient.name}
                </p>
                <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  Silver Member
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                {visits} Visits • <span className="text-emerald-500 font-bold">{tier.discount} Auto Discount</span>
                {selectedClient.loyaltyCode && ` • ${selectedClient.loyaltyCode}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="px-2 py-1 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg"
            >
              Change
            </button>
            <button
              type="button"
              onClick={onResetToWalkIn}
              title="Reset to Walk-in"
              className="p-1.5 text-zinc-400 hover:text-rose-500 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Standard Registered Client (Member)
  return (
    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-100/90 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold shrink-0">
          <User className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
            {selectedClient.name}
          </p>
          <p className="text-[10px] text-zinc-400">
            {selectedClient.phone || 'No phone'} {selectedClient.loyaltyCode ? `• ${selectedClient.loyaltyCode}` : ''} • {visits} Visits
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="px-2 py-1 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg"
        >
          Change
        </button>
        <button
          type="button"
          onClick={onResetToWalkIn}
          title="Reset to Walk-in"
          className="p-1.5 text-zinc-400 hover:text-rose-500 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
});
