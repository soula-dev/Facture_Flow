import { User, Category, Product, Client, Facture, CreditNote, DamagedStockLog, AuditLog, DailyStockSnapshot } from '@/types';

export const initialUsers: (User & { password?: string })[] = [
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    fullName: 'SouL',
    email: 'admin@factureflow.com',
    role: 'admin',
    pinCode: '1111',
    password: 'admin123',
    createdAt: new Date(Date.now() - 90 * 86400000).toISOString(),
  },
  {
    id: 'a0000000-0000-0000-0000-000000000002',
    fullName: 'SouL1',
    email: 'manager@factureflow.com',
    role: 'manager',
    pinCode: '2222',
    password: 'manager123',
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
  {
    id: 'a0000000-0000-0000-0000-000000000003',
    fullName: 'SouL2',
    email: 'cashier@factureflow.com',
    role: 'cashier',
    pinCode: '3333',
    password: 'cashier123',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'a0000000-0000-0000-0000-000000000004',
    fullName: 'SouL3',
    email: 'stocker@factureflow.com',
    role: 'stocker',
    pinCode: '4444',
    password: 'stocker123',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
];

export const initialCategories: Category[] = [];

export const initialProducts: Product[] = [];

export const initialClients: Client[] = [
  {
    id: '880ae07c-ebcb-4898-8ae0-31228f0be4e4',
    name: 'Comptoir / Walk-in Customer',
    phone: '0000000000',
    email: 'walkin@factureflow.local',
    address: 'Direct POS Retail Counter',
    taxNumber: '',
    balance: 0.00,
    loyaltyCode: 'WALK-IN',
    totalVisits: 0,
    loyaltyTier: 'Standard',
    createdAt: new Date().toISOString(),
  },
];

export const initialFactures: Facture[] = [];

export const initialCreditNotes: CreditNote[] = [];

export const initialDamagedLogs: DamagedStockLog[] = [];

export const initialAuditLogs: AuditLog[] = [];

export const initialDailySnapshots: DailyStockSnapshot[] = [];
