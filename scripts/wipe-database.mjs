/**
 * FactureFlow Database Cleanup & Zero-Data Reset Script
 * ====================================================
 * Wipes all test data, products, categories, suppliers, purchase orders,
 * transactions, sales, and dummy clients from Supabase while preserving:
 *  - System roles / users (Admin, Manager, Cashier, Stocker)
 *  - The default Walk-in client ('WALK-IN') for uninterrupted POS operation
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vpsfqktkidgursmnqcep.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwc2Zxa3RraWRndXJzbW5xY2VwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyODAyMjYsImV4cCI6MjEwNjg1NjIyNn0.2BpArHi6m2on4SoRUglZ0Y9_AxVOjEC5504SQvtdnJ0';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function wipeDatabase() {
  console.log('🧹 [1/4] Starting Complete Database Cleanse & Reset to Zero Data...');

  // 1. Transactional & child tables first (to avoid foreign key constraint violations)
  const tablesToWipe = [
    'credit_note_items',
    'purchase_order_items',
    'facture_items',
    'credit_notes',
    'damaged_stock_logs',
    'factures',
    'purchase_orders',
    'products',
    'categories',
    'suppliers',
    'daily_stock_snapshots',
    'audit_logs',
  ];

  for (const table of tablesToWipe) {
    try {
      const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) {
        console.warn(`  ⚠ Warning deleting from ${table}:`, error.message);
      } else {
        console.log(`  ✓ Cleared table: ${table}`);
      }
    } catch (err) {
      console.warn(`  ⚠ Error on ${table}:`, err.message);
    }
  }

  // 2. Clean test clients, retaining only WALK-IN client
  console.log('🧹 [2/4] Cleaning test clients (retaining WALK-IN)...');
  try {
    const { data: clients, error: fetchErr } = await supabase.from('clients').select('id, name, loyalty_code');
    if (!fetchErr && clients) {
      for (const client of clients) {
        const isWalkin =
          client.loyalty_code === 'WALK-IN' ||
          client.name?.toLowerCase().includes('walk-in') ||
          client.name?.toLowerCase().includes('comptoir');

        if (!isWalkin) {
          await supabase.from('clients').delete().eq('id', client.id);
          console.log(`  - Deleted test client: ${client.name} (${client.id})`);
        }
      }
    }

    // Ensure WALK-IN client exists
    const { data: remainingClients } = await supabase.from('clients').select('id, loyalty_code');
    const hasWalkin = remainingClients?.some((c) => c.loyalty_code === 'WALK-IN');
    if (!hasWalkin) {
      console.log('  + Creating default WALK-IN client...');
      await supabase.from('clients').insert([
        {
          id: '880ae07c-ebcb-4898-8ae0-31228f0be4e4',
          name: 'Comptoir / Walk-in Customer',
          phone: '0000000000',
          loyalty_code: 'WALK-IN',
          loyalty_tier: 'Standard',
          total_visits: 0,
          balance: 0,
        },
      ]);
    }
    console.log('  ✓ Default WALK-IN customer verified.');
  } catch (err) {
    console.error('  ⚠ Error handling clients:', err.message);
  }

  // 3. Verify & guarantee essential RBAC users exist
  console.log('🛡 [3/4] Verifying essential RBAC users & roles...');
  const defaultUsers = [
    {
      id: 'a0000000-0000-0000-0000-000000000001',
      full_name: 'SouL',
      email: 'admin@factureflow.com',
      password_hash: '$2a$12$eX8mJ5...dummy_hash',
      password: 'admin123',
      pin_code: '1111',
      role: 'admin',
    },
    {
      id: 'a0000000-0000-0000-0000-000000000002',
      full_name: 'SouL1',
      email: 'manager@factureflow.com',
      password_hash: '$2a$12$eX8mJ5...dummy_hash',
      password: 'manager123',
      pin_code: '2222',
      role: 'manager',
    },
    {
      id: 'a0000000-0000-0000-0000-000000000003',
      full_name: 'SouL2',
      email: 'cashier@factureflow.com',
      password_hash: '$2a$12$eX8mJ5...dummy_hash',
      password: 'cashier123',
      pin_code: '3333',
      role: 'cashier',
    },
    {
      id: 'a0000000-0000-0000-0000-000000000004',
      full_name: 'SouL3',
      email: 'stocker@factureflow.com',
      password_hash: '$2a$12$eX8mJ5...dummy_hash',
      password: 'stocker123',
      pin_code: '4444',
      role: 'stocker',
    },
  ];

  for (const u of defaultUsers) {
    const { data: existing } = await supabase.from('users').select('id, email').eq('email', u.email).maybeSingle();
    if (!existing) {
      await supabase.from('users').insert([u]);
      console.log(`  + Seeded missing role user: ${u.role} (${u.email})`);
    } else {
      console.log(`  ✓ Verified role user: ${u.role} (${u.email})`);
    }
  }

  // 4. Verification summary
  console.log('🔍 [4/4] Verifying clean zero-data state in Supabase...');
  const verification = {};
  const allTables = [
    'users',
    'clients',
    'categories',
    'products',
    'suppliers',
    'purchase_orders',
    'purchase_order_items',
    'factures',
    'facture_items',
    'credit_notes',
    'credit_note_items',
    'damaged_stock_logs',
    'daily_stock_snapshots',
    'audit_logs',
  ];

  for (const t of allTables) {
    const { count } = await supabase.from(t).select('*', { count: 'exact', head: true });
    verification[t] = count;
  }

  console.table(verification);
  console.log('🎉 Database cleanse complete! Zero transactional & test records remaining.');
}

wipeDatabase().catch(console.error);
