import React, { useState } from 'react';
import { Search, Sparkles, X, UserPlus, Check } from 'lucide-react';
import { Client } from '@/types';
import { playScanSound } from '@/lib/sound';

interface AttachClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  selectedClientId: string;
  onSelectClient: (client: Client) => void;
  onResetToWalkIn: () => void;
  onClientCreated: (client: Client) => void;
  setSuccessToast: (msg: string | null) => void;
  setErrorMessage: (msg: string | null) => void;
}

export function AttachClientModal({
  isOpen,
  onClose,
  clients,
  selectedClientId,
  onSelectClient,
  onResetToWalkIn,
  onClientCreated,
  setSuccessToast,
  setErrorMessage,
}: AttachClientModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientLoyaltyCode, setNewClientLoyaltyCode] = useState('');
  const [isCreatingClient, setIsCreatingClient] = useState(false);

  const filteredClients = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients.slice(0, 8);
    return clients
      .filter((c) => {
        const nameMatch = c.name?.toLowerCase().includes(q);
        const phoneMatch = c.phone?.toLowerCase().includes(q);
        const codeMatch = c.loyaltyCode?.toLowerCase().includes(q);
        return nameMatch || phoneMatch || codeMatch;
      })
      .slice(0, 10);
  }, [clients, searchQuery]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    // 1. Direct exact fidelity code or phone match
    const exact = clients.find(
      (c) =>
        c.loyaltyCode?.toLowerCase() === q ||
        c.phone?.toLowerCase().replace(/\s+/g, '') === q.replace(/\s+/g, '')
    );
    if (exact) {
      onSelectClient(exact);
      onClose();
      setSearchQuery('');
      playScanSound('success');
      setSuccessToast(`✓ Loyalty Client Attached: ${exact.name}`);
      setTimeout(() => setSuccessToast(null), 2500);
      return;
    }

    // 2. Single match in filtered list
    if (filteredClients.length === 1) {
      onSelectClient(filteredClients[0]);
      onClose();
      setSearchQuery('');
      playScanSound('success');
      setSuccessToast(`✓ Client Attached: ${filteredClients[0].name}`);
      setTimeout(() => setSuccessToast(null), 2500);
      return;
    }

    // 3. No match: Open quick new client inline modal with query prefilled
    if (filteredClients.length === 0) {
      if (q.startsWith('fid-')) {
        setNewClientLoyaltyCode(searchQuery.toUpperCase());
        setNewClientName('');
        setNewClientPhone('');
      } else if (/^\+?[0-9\s-]+$/.test(q)) {
        setNewClientPhone(searchQuery);
        setNewClientName('');
        setNewClientLoyaltyCode(`FID-${Math.floor(10000 + Math.random() * 90000)}`);
      } else {
        setNewClientName(searchQuery);
        setNewClientPhone('');
        setNewClientLoyaltyCode(`FID-${Math.floor(10000 + Math.random() * 90000)}`);
      }
      setIsNewClientModalOpen(true);
    }
  };

  const handleCreateNewClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) return;

    setIsCreatingClient(true);
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newClientName.trim(),
          phone: newClientPhone.trim() || undefined,
          loyaltyCode: newClientLoyaltyCode.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (data.success && data.client) {
        onClientCreated(data.client);
        onSelectClient(data.client);
        setIsNewClientModalOpen(false);
        onClose();
        setSearchQuery('');
        setNewClientName('');
        setNewClientPhone('');
        setNewClientLoyaltyCode('');
        playScanSound('success');
        setSuccessToast(`✓ Client Registered & Attached: ${data.client.name}`);
        setTimeout(() => setSuccessToast(null), 3000);
      } else {
        setErrorMessage(data.message || 'Failed to create client');
        setTimeout(() => setErrorMessage(null), 3500);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create client');
      setTimeout(() => setErrorMessage(null), 3500);
    } finally {
      setIsCreatingClient(false);
    }
  };

  if (!isOpen && !isNewClientModalOpen) return null;

  return (
    <>
      {isOpen && (
        <div className="p-2.5 rounded-2xl bg-white dark:bg-zinc-800/95 border border-indigo-500/50 shadow-lg space-y-2 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Attach Client / Fidelity Code
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-zinc-400 hover:text-zinc-200 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              id="pos-client-quick-input"
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type Name, Phone or scan FID-xxxxx..."
              className="w-full py-2 ps-8 pe-14 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute start-2.5 top-2.5" />
            <button
              type="submit"
              className="absolute end-1.5 top-1.5 px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold transition"
            >
              Search
            </button>
          </form>

          {/* Filtered Results Dropdown */}
          <div className="max-h-48 overflow-y-auto space-y-1 pe-1">
            {filteredClients.map((c) => {
              const cVisits = c.totalVisits || 0;
              const cIsVIP = cVisits >= 50 || c.loyaltyTier === 'VIP';
              const cIsGold = !cIsVIP && (cVisits >= 20 || c.loyaltyTier === 'Gold');
              const cIsSilver = !cIsVIP && !cIsGold && (cVisits >= 5 || c.loyaltyTier === 'Silver');

              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onSelectClient(c);
                    onClose();
                    setSearchQuery('');
                    playScanSound('success');
                  }}
                  className={`w-full p-2 rounded-xl text-start flex items-center justify-between gap-2 transition ${
                    selectedClientId === c.id
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-500/40'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-700/50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {c.name}
                      </p>
                      {cIsVIP && (
                        <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500 text-white shadow-xs">
                          ⭐ VIP (10% Off)
                        </span>
                      )}
                      {cIsGold && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-500 border border-amber-500/30">
                          🥇 Gold (5% Off)
                        </span>
                      )}
                      {cIsSilver && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                          🥈 Silver (3% Off)
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-zinc-400">
                      {c.phone && <span>{c.phone}</span>}
                      {c.loyaltyCode && (
                        <span className="font-mono text-zinc-300 bg-zinc-700/40 px-1 rounded">
                          {c.loyaltyCode}
                        </span>
                      )}
                      <span>• {cVisits} visits</span>
                    </div>
                  </div>
                  {selectedClientId === c.id && (
                    <Check className="w-4 h-4 text-indigo-500 shrink-0" />
                  )}
                </button>
              );
            })}

            {filteredClients.length === 0 && (
              <div className="py-3 px-2 text-center text-zinc-400">
                <p className="text-xs">No client found matching &ldquo;{searchQuery}&rdquo;</p>
              </div>
            )}
          </div>

          {/* Actions: Register New Client or Reset to Walk-in */}
          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setNewClientName(searchQuery);
                setNewClientPhone('');
                setNewClientLoyaltyCode(`FID-${Math.floor(10000 + Math.random() * 90000)}`);
                setIsNewClientModalOpen(true);
              }}
              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              + Register New Client
            </button>
            <button
              type="button"
              onClick={() => {
                onResetToWalkIn();
                onClose();
                setSearchQuery('');
              }}
              className="px-2.5 py-1.5 text-zinc-400 hover:text-zinc-200 text-xs font-semibold"
            >
              Reset Walk-In
            </button>
          </div>
        </div>
      )}

      {/* Quick Inline "Create New Client & Fidelity Code" Modal */}
      {isNewClientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setIsNewClientModalOpen(false)}
          />
          <div className="relative z-50 w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Register New Client
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Instantly create & attach customer to the active cart
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewClientModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewClient} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Client Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="e.g. Karim Benali"
                  className="w-full px-3 py-2.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  placeholder="e.g. 0550 12 34 56"
                  className="w-full px-3 py-2.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center justify-between">
                  <span>Fidelity Card Code / Barcode</span>
                  <span className="text-[10px] text-zinc-400 font-normal">Auto-generated</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newClientLoyaltyCode}
                    onChange={(e) => setNewClientLoyaltyCode(e.target.value)}
                    placeholder="e.g. FID-10029"
                    className="flex-1 px-3 py-2.5 font-mono bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setNewClientLoyaltyCode(`FID-${Math.floor(10000 + Math.random() * 90000)}`)
                    }
                    className="px-3 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-semibold"
                    title="Generate New Code"
                  >
                    Generate
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewClientModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingClient || !newClientName.trim()}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition flex items-center gap-1.5"
                >
                  {isCreatingClient ? (
                    <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Save & Attach to Cart
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
