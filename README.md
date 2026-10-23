<div align="center">

# ⚡ FactureFlow

### Enterprise-Grade Inventory, POS, Facture (Invoice), Loyalty & Purchase Order Management Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Zustand](https://img.shields.io/badge/Zustand-State-orange?style=for-the-badge)](https://github.com/pmndrs/zustand)
[![License](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

<p align="center">
  A high-performance retail & warehouse SaaS platform inspired by Linear, Stripe, and Vercel for real-time inventory tracking, zero-latency barcode POS, automatic tiered loyalty rewards, default walk-in customer workflows, dynamic 19% TVA toggle controls, supplier purchase orders (Factures d'Achat), weighted average cost revaluation, dual A4 & thermal print outputs, and role-based access control (RBAC).
</p>

[Key Features](#-key-features) • [POS Keyboard Shortcuts](#-pos-keyboard-shortcuts) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [RBAC & Demo Credentials](#-rbac--demo-credentials) • [Database Schema](#-database-schema) • [API Reference](#-api-reference)

</div>

---

## 🌟 Key Features

### 🛒 1. Rocket-Fast POS & Automated Loyalty Engine
* **Default Walk-In Customer:** Every new cart initializes with **"Comptoir / Walk-In Customer"** pre-selected, allowing instant checkout on standard cash sales with zero friction.
* **Rapid Client & Fidelity Lookup:** Pre-checkout search input to attach customers by:
  - Client **Name** or **Phone Number**
  - Unique **Fidelity Barcode / Card Code** (e.g., `FID-10029`) scanned via hardware barcode gun or camera.
* **Automated Tiered Loyalty Discounts:** Instant automatic rewards based on completed visit milestones:
  - ⭐ **VIP Member (50+ visits):** **10%** automatic cart discount with prominent golden glowing badge.
  - 🥇 **Gold Member (20+ visits):** **5%** automatic cart discount.
  - 🥈 **Silver Member (5+ visits):** **3%** automatic cart discount.
  - Automated dynamic discount line item with clear percentage badges and one-click reset to Walk-In.
* **Inline Customer Registration:** Quickly register new customers and generate fidelity cards directly from the checkout screen without leaving the active cart.
* **Split-View Responsive Layout:** Catalog grid with category chips on the left; reactive order cart with quantity steppers on the right (and sliding drawer on mobile).
* **Hardware Barcode Gun & Camera Scanner:** Sub-70ms rapid keyboard burst listener for USB/Bluetooth barcode guns plus HTML5 camera scanner with auto-focus.
* **Stock Safety Guard:** Real-time inventory validation preventing cart quantities from exceeding sellable stock (`quantity_sellable`).
* **Fixed 19% TVA with Interactive Toggle:** Dynamic switch to apply or exempt 19% Algerian TVA with real-time recalculation of subtotals and totals.
* **Dual Output Print Engine:** One-click clean **A4 Printable Invoices** (official B2B with tax ID/ICE/NIF/NIS) and **80mm Thermal Receipts** (retail counters) via `@media print`.

---

### 📦 2. Product & Inventory Management
* **Smart Stock Badges:** Dynamic visual indicators (🟢 In Stock, 🟠 Low Stock, 🔴 Out of Stock).
* **Custom Number Input Stock Adjuster:** Sleek numeric input supporting free additions/subtractions, live stock preview, Enter-to-apply, and actor audit logging.
* **Dynamic Category Selector:** Instant category creation on the fly with real-time synchronization.
* **Client-Side WebP Image Compressor:** HTML5 `<canvas>` compressor reducing product images below $< 200\text{ KB}$ with live compression statistics.
* **Stock Alert Center:** Highlights items requiring immediate supplier reorders.

---

### 🏭 3. Supplier Directory & Purchase Orders (Factures d'Achat)
* **Supplier Directory (`/suppliers`):**
  * Complete vendor directory tracking company name, contact person, phone, email, address, tax identifiers (**NIF**, **NIS**), and payment terms (Immediate, Net 30, Net 60, Cash on Delivery).
  * Quick-search, modal vendor registration, and integrated contact actions.
* **Purchase Orders Module (`/purchase-orders`):**
  * Create incoming purchase orders / vendor invoices with custom invoice references (`INV-ACHAT-XXXX`), vendor selection, and dynamic line items.
  * Direct product picker with editable purchase cost and quantity inputs.
* **Automated Stock Revaluation & Receiving Workflow:**
  * One-click **Receive Order** action transitions status from `draft` to `received`.
  * Automatically increments sellable stock quantities (`quantity_sellable + ordered_qty`).
  * Dynamically updates product cost price using weighted average cost recalculation:
    $$\text{New Cost} = \frac{(\text{Current Qty} \times \text{Current Cost}) + (\text{Received Qty} \times \text{Purchase Cost})}{\text{Current Qty} + \text{Received Qty}}$$
  * Records detailed entries in the immutable audit trail with before/after cost and quantity differentials.

---

### 📊 4. Enterprise Dashboard & Financial Intelligence
* **Aggregated Single-Roundtrip API (`/api/dashboard`):** Unified server-side endpoint that delivers metrics, recent invoices, low-stock alerts, and audit logs without client over-fetching.
* **Timeframe View Selector (Daily | Monthly | Yearly):**
  * **Daily View:** Gross revenue, orders count, average basket size, payment method breakdown, and **Hourly Sales Velocity Chart** displaying peak store traffic hours.
  * **Monthly View:** Turnover, 19% TVA collected for tax reporting, total discounts applied, net profit margin, and **Month-over-Month (MoM) growth indicator** (+% vs last month).
  * **Yearly View:** Annual turnover, cumulative inventory cost vs. retail valuation, and historical Year-over-Year (YoY) charts.
* **Inventory Valuation & Unrealized Profit Widget:** Displays total capital tied up in stock ($\sum \text{Qty} \times \text{Cost}$) vs. potential retail valuation ($\sum \text{Qty} \times \text{Price}$).
* **Staff & Cashier Sales Leaderboard:** Performance tracking (orders processed, total revenue, average basket) strictly restricted to Managers and Admins.

---

### 🔄 5. Returns, Credit Notes (*Avoir*) & Damaged Goods
* **Credit Notes (*Avoir*):** Process returns tied directly to original invoice IDs (`AVR-2024-XXXX`).
* **Smart Stock Routing:** Route returned goods to **Sellable Stock** (`quantity_sellable + N`) or **Damaged Pool** (`quantity_damaged + N`).
* **Damaged Goods Write-Off Engine:** Deduct broken or expired inventory and compute net financial losses isolated from standard sales P&L.

---

### 🛡️ 6. Role-Based Access Control (RBAC) & Audit Trail
* **4 Distinct Role Tiers:**
  * **Admin:** Full unrestricted access to all modules, financial metrics, settings, user management, and system overrides.
  * **Manager:** Identical administrative capabilities for stock, sales, reports, supplier orders, and price overrides.
  * **Cashier:** Sales and POS worker. Can create and process invoices; blocked from modifying stock quantities, viewing the Financial Dashboard, purchase orders, and audit logs.
  * **Stocker (Warehouse Worker):** Can add/subtract stock, manage inventory quantities, receive purchase orders, and manage categories; blocked from POS sales, invoice creation, Financial Dashboard, and audit logs.
* **Immutable Audit Trail:** Real-time tracking of `CUSTOM_STOCK_ADJUST`, `PRICE_OVERRIDE`, `RECEIVE_PURCHASE_ORDER`, `APPROVE_RETURN`, `EDIT_PRODUCT_COST`, `WRITE_OFF_DAMAGED`, `CREATE_FACTURE`, capturing actor ID, timestamp, IP address, and JSON diffs of `old_values` vs `new_values`.

---

## ⌨️ POS Keyboard Shortcuts

The POS terminal is built for complete keyboard-only cashier operation:

| Shortcut | Action | Description |
|---|---|---|
| <kbd>F4</kbd> | **Focus Search / Barcode** | Immediately focuses and highlights the barcode scan input |
| <kbd>+</kbd> or <kbd>↑</kbd> | **Quantity Up** | Increases quantity of the active/selected cart item |
| <kbd>-</kbd> or <kbd>↓</kbd> | **Quantity Down** | Decreases quantity of the active/selected cart item |
| <kbd>Del</kbd> or <kbd>Backspace</kbd> | **Remove Item** | Removes active item from cart (when not typing in form fields) |
| <kbd>F2</kbd> or <kbd>Ctrl+Enter</kbd> | **Instant Checkout** | Immediately triggers invoice creation and thermal receipt print |
| <kbd>Esc</kbd> | **Close / Dismiss** | Closes any open modal (scanner, client search, print preview) |
| <kbd>Ctrl+K</kbd> / <kbd>Cmd+K</kbd> | **Command Palette** | Global navigation across all application modules |

---

## 🛠️ Tech Stack

| Domain | Technology |
|---|---|
| **Framework** | [Next.js 14 (App Router)](https://nextjs.org/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (Strict mode, zero errors) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) with Dark/Light mode |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) |
| **Icons & UI** | [Lucide React](https://lucide.dev/), [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti) |
| **State Management** | [Zustand](https://github.com/pmndrs/zustand) (Immutable atomic state) |
| **Charts & Analytics** | [Recharts](https://recharts.org/) |
| **Database** | [Supabase](https://supabase.com/) (PostgreSQL) with live synchronization |
| **Image Processing** | HTML5 `<canvas>` WebP client-side compressor |
| **Document Output** | Custom CSS `@media print` engine for A4 & 80mm thermal printers |
| **Internationalization** | Trilingual engine (English, French, Arabic with RTL support) |

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- `npm`, `yarn`, or `pnpm`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/SouL-Dev-exe/Facture_Flow.git
cd Facture_Flow

# 2. Install dependencies
npm install

# 3. Setup environment variables
cp .env.example .env.local

# 4. Run database migrations (Supabase SQL Editor)
# Execute supabase_schema.sql, supabase_loyalty_migration.sql, and supabase_barcode_index_migration.sql

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛡️ RBAC & Demo Credentials

Switch roles directly via the top header switcher bar or test security verification modals:

| Role | Primary Responsibility | Default User | Email | Password | PIN Code |
|---|---|---|---|---|---|
| **Admin** | System Overrides & Full Administration | SouL | `admin@factureflow.com` | `admin123` | `1111` |
| **Manager** | Store Management & Overrides | SouL1 | `manager@factureflow.com` | `manager123` | `2222` |
| **Cashier** | POS Sales & Customer Checkout | SouL2 | `cashier@factureflow.com` | `cashier123` | `3333` |
| **Stocker** | Warehouse & Inventory Stocking | SouL3 | `stocker@factureflow.com` | `stocker123` | `4444` |

---

## 🗄️ Database Schema

The application connects to Supabase PostgreSQL with real-time sync and O(1) in-memory caching:

```mermaid
erDiagram
    USERS ||--o{ FACTURES : creates
    USERS ||--o{ CREDIT_NOTES : approves
    USERS ||--o{ DAMAGED_STOCK_LOGS : authorizes
    USERS ||--o{ PURCHASE_ORDERS : receives
    USERS ||--o{ AUDIT_LOGS : performs
    CATEGORIES ||--o{ PRODUCTS : categorizes
    SUPPLIERS ||--o{ PURCHASE_ORDERS : supplies
    PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_ITEMS : contains
    PRODUCTS ||--o{ PURCHASE_ORDER_ITEMS : purchased_in
    PRODUCTS ||--o{ FACTURE_ITEMS : itemized_in
    PRODUCTS ||--o{ CREDIT_NOTE_ITEMS : returned_in
    PRODUCTS ||--o{ DAMAGED_STOCK_LOGS : scrapped_in
    CLIENTS ||--o{ FACTURES : billed_to
    CLIENTS ||--o{ CREDIT_NOTES : credited_to
    FACTURES ||--o{ FACTURE_ITEMS : contains
    FACTURES ||--o{ CREDIT_NOTES : refunded_by
    CREDIT_NOTES ||--o{ CREDIT_NOTE_ITEMS : contains
```

---

## 📡 API Reference

| Method | Endpoint | Description | Allowed Roles |
|---|---|---|---|
| `GET` | `/api/dashboard` | Aggregated dashboard metrics, factures, and low-stock alerts | `admin`, `manager` |
| `GET` / `POST` | `/api/products` | Catalog items and stock registration | `admin`, `manager`, `stocker` (POST blocked for `cashier`) |
| `PATCH` | `/api/products` | Custom quantity stock update or price edits | `admin`, `manager`, `stocker` (Blocked for `cashier`) |
| `GET` / `POST` | `/api/categories` | Fetch and create dynamic categories | `admin`, `manager`, `stocker` |
| `GET` / `POST` | `/api/clients` | List clients and register new loyalty customers | `admin`, `manager`, `cashier` |
| `GET` / `POST` | `/api/suppliers` | List vendors and register new suppliers | `admin`, `manager`, `stocker` (POST blocked for `cashier`) |
| `GET` / `POST` | `/api/purchase-orders` | List purchase orders or create draft orders | `admin`, `manager`, `stocker` (POST blocked for `cashier`) |
| `PATCH` | `/api/purchase-orders/[id]` | Receive purchase order & revalue inventory cost | `admin`, `manager` |
| `DELETE` | `/api/purchase-orders/[id]` | Delete draft purchase order | `admin`, `manager` |
| `GET` / `POST` | `/api/factures` | List factures or execute checkout | `admin`, `manager`, `cashier` (POST blocked for `stocker`) |
| `PUT` | `/api/factures/[id]` | Full invoice item edit & 19% TVA recalculation | `admin`, `manager`, `cashier` (Blocked for `stocker`) |
| `GET` / `POST` | `/api/credit-notes` | Issue an official Credit Note (*Avoir*) | `admin`, `manager` |
| `GET` / `POST` | `/api/damaged-stock` | Retrieve write-off logs or scrap damaged stock | `admin`, `manager`, `stocker` |
| `GET` | `/api/analytics` | Timeframe analytics (`daily`, `monthly`, `yearly`) | `admin`, `manager` |
| `GET` | `/api/audit-logs` | Immutable audit trail with before/after snapshots | `admin`, `manager` |
| `POST` | `/api/auth/verify-pin` | Verify Role credentials and 4-digit PIN codes | All roles |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Built with ❤️ by the FactureFlow Engineering Team.</sub>
</div>
