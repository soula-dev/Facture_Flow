-- ==============================================================================
-- FACTUREFLOW PRODUCTION DATABASE INITIAL SEED (ZERO DATA)
-- Retains only essential RBAC users/roles and default POS Walk-in client
-- ==============================================================================

-- 1. SEED ESSENTIAL USERS & RBAC ROLES
INSERT INTO users (id, full_name, email, password_hash, password, pin_code, role, created_at) VALUES
('a0000000-0000-0000-0000-000000000001', 'SouL', 'admin@factureflow.com', '$2a$12$eX8mJ5...dummy_hash', 'admin123', '1111', 'admin', NOW() - INTERVAL '90 days'),
('a0000000-0000-0000-0000-000000000002', 'SouL1', 'manager@factureflow.com', '$2a$12$eX8mJ5...dummy_hash', 'manager123', '2222', 'manager', NOW() - INTERVAL '60 days'),
('a0000000-0000-0000-0000-000000000003', 'SouL2', 'cashier@factureflow.com', '$2a$12$eX8mJ5...dummy_hash', 'cashier123', '3333', 'cashier', NOW() - INTERVAL '30 days'),
('a0000000-0000-0000-0000-000000000004', 'SouL3', 'stocker@factureflow.com', '$2a$12$eX8mJ5...dummy_hash', 'stocker123', '4444', 'stocker', NOW() - INTERVAL '15 days')
ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name, password = EXCLUDED.password, pin_code = EXCLUDED.pin_code;

-- 2. SEED DEFAULT WALK-IN CLIENT (REQUIRED FOR POS CHECKOUT)
INSERT INTO clients (id, name, phone, email, address, tax_number, balance, loyalty_code, total_visits, loyalty_tier, created_at) VALUES
('880ae07c-ebcb-4898-8ae0-31228f0be4e4', 'Comptoir / Walk-in Customer', '0000000000', 'walkin@factureflow.local', 'Direct POS Retail Counter', NULL, 0.00, 'WALK-IN', 0, 'Standard', NOW() - INTERVAL '90 days')
ON CONFLICT (id) DO NOTHING;
