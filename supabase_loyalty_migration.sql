-- ==============================================================================
-- FACTUREFLOW SUPABASE MIGRATION: CLIENT LOYALTY & VISIT TRACKING
-- Run this script in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vpsfqktkidgursmnqcep/sql
-- ==============================================================================

-- 1. Add Loyalty and Visit Tracking columns safely
ALTER TABLE clients 
ADD COLUMN IF NOT EXISTS loyalty_code VARCHAR(50),
ADD COLUMN IF NOT EXISTS total_visits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS loyalty_tier VARCHAR(30) DEFAULT 'Standard';

-- 2. Create indexes for instant cashier lookup
CREATE INDEX IF NOT EXISTS idx_clients_loyalty_code ON clients(loyalty_code);
CREATE INDEX IF NOT EXISTS idx_clients_phone ON clients(phone);

-- 3. Insert or Update Walk-in Client using the correct 'name' column
INSERT INTO clients (name, phone, loyalty_code, total_visits)
VALUES ('Comptoir / Walk-in Customer', '0000000000', 'WALK-IN', 0)
ON CONFLICT DO NOTHING;

-- 4. Ensure existing seeded clients are updated with loyalty codes & milestones
UPDATE clients
SET loyalty_code = 'WALK-IN', loyalty_tier = 'Standard'
WHERE (name ILIKE '%walk-in%' OR name ILIKE '%comptoir%') AND (loyalty_code IS NULL OR loyalty_code = '');

UPDATE clients
SET loyalty_code = 'FID-10029', total_visits = 52, loyalty_tier = 'VIP'
WHERE name ILIKE '%Atlas Digital%' AND (total_visits IS NULL OR total_visits = 0);

