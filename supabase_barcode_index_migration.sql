-- ==============================================================================
-- FACTUREFLOW SUPABASE PERFORMANCE & INDEXING MIGRATION (ZERO-LATENCY LOOKUPS)
-- Run this script in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vpsfqktkidgursmnqcep/sql
-- ==============================================================================

-- 1. Product Lookups (Barcode, SKU, Category, and Sorting)
CREATE INDEX IF NOT EXISTS idx_products_barcode 
ON products (barcode) 
WHERE barcode IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_products_sku 
ON products (sku);

CREATE INDEX IF NOT EXISTS idx_products_barcode_lower 
ON products (lower(barcode)) 
WHERE barcode IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_products_sku_lower 
ON products (lower(sku));

CREATE INDEX IF NOT EXISTS idx_products_category_id 
ON products (category_id);

CREATE INDEX IF NOT EXISTS idx_products_created_at 
ON products (created_at DESC);

-- 2. Factures / Invoices Filtering & Pagination
CREATE INDEX IF NOT EXISTS idx_factures_client_id 
ON factures (client_id);

CREATE INDEX IF NOT EXISTS idx_factures_created_at 
ON factures (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_factures_status 
ON factures (status);

CREATE INDEX IF NOT EXISTS idx_factures_invoice_number 
ON factures (invoice_number);

-- 3. Facture Items Join Performance
CREATE INDEX IF NOT EXISTS idx_facture_items_facture_id 
ON facture_items (facture_id);

CREATE INDEX IF NOT EXISTS idx_facture_items_product_id 
ON facture_items (product_id);

-- 4. Credit Notes & Items
CREATE INDEX IF NOT EXISTS idx_credit_notes_facture_id 
ON credit_notes (facture_id);

CREATE INDEX IF NOT EXISTS idx_credit_notes_client_id 
ON credit_notes (client_id);

CREATE INDEX IF NOT EXISTS idx_credit_notes_created_at 
ON credit_notes (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_credit_note_items_note_id 
ON credit_note_items (credit_note_id);

CREATE INDEX IF NOT EXISTS idx_credit_note_items_product_id 
ON credit_note_items (product_id);

-- 5. Damaged Stock & Audit Logs
CREATE INDEX IF NOT EXISTS idx_damaged_logs_product_id 
ON damaged_stock_logs (product_id);

CREATE INDEX IF NOT EXISTS idx_damaged_logs_created_at 
ON damaged_stock_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id 
ON audit_logs (user_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity 
ON audit_logs (entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at 
ON audit_logs (created_at DESC);

-- 6. Suppliers & Purchase Orders
CREATE INDEX IF NOT EXISTS idx_purchase_orders_supplier_id 
ON purchase_orders (supplier_id);

CREATE INDEX IF NOT EXISTS idx_purchase_orders_created_at 
ON purchase_orders (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_purchase_order_items_po_id 
ON purchase_order_items (purchase_order_id);
