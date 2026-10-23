async function verifyAll() {
  const [products, categories, factures, clients, creditNotes, damaged, suppliers, purchaseOrders, analytics] = await Promise.all([
    fetch('http://localhost:3000/api/products').then(r => r.json()),
    fetch('http://localhost:3000/api/categories').then(r => r.json()),
    fetch('http://localhost:3000/api/factures').then(r => r.json()),
    fetch('http://localhost:3000/api/clients').then(r => r.json()),
    fetch('http://localhost:3000/api/credit-notes').then(r => r.json()),
    fetch('http://localhost:3000/api/damaged-stock').then(r => r.json()),
    fetch('http://localhost:3000/api/suppliers').then(r => r.json()),
    fetch('http://localhost:3000/api/purchase-orders').then(r => r.json()),
    fetch('http://localhost:3000/api/analytics').then(r => r.json()),
  ]);

  console.log('=== ZERO DATA AUDIT ===');
  console.log('Products count:            ', products.products?.length);
  console.log('Categories count:          ', categories.categories?.length);
  console.log('Factures / Transactions:   ', factures.factures?.length);
  console.log('Clients count:             ', clients.clients?.length);
  console.log('Retained Client(s):        ', clients.clients?.map(c => `${c.name} [Code: ${c.loyaltyCode}]`).join(', '));
  console.log('Credit Notes count:        ', creditNotes.creditNotes?.length);
  console.log('Damaged Stock Logs:        ', damaged.logs?.length);
  console.log('Suppliers count:           ', Array.isArray(suppliers) ? suppliers.length : suppliers.suppliers?.length);
  console.log('Purchase Orders count:     ', Array.isArray(purchaseOrders) ? purchaseOrders.length : purchaseOrders.orders?.length);
  console.log('Analytics Revenue:         ', analytics.analytics?.revenue);
  console.log('Analytics Orders:          ', analytics.analytics?.transactionsCount);
  console.log('Analytics Total Products:  ', analytics.analytics?.totalProductsCount);

  console.log('\n=== RBAC AUTHENTICATION AUDIT ===');
  const roles = [
    { role: 'admin', pin: '1111', pwd: 'admin123' },
    { role: 'manager', pin: '2222', pwd: 'manager123' },
    { role: 'cashier', pin: '3333', pwd: 'cashier123' },
    { role: 'stocker', pin: '4444', pwd: 'stocker123' },
  ];

  for (const r of roles) {
    const pinRes = await fetch('http://localhost:3000/api/auth/verify-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetRole: r.role, credential: r.pin })
    }).then(res => res.json());

    const pwdRes = await fetch('http://localhost:3000/api/auth/verify-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetRole: r.role, credential: r.pwd })
    }).then(res => res.json());

    const pinStatus = pinRes.success ? `PASS (${pinRes.user?.role} - ${pinRes.user?.fullName})` : `FAIL (${pinRes.message})`;
    const pwdStatus = pwdRes.success ? `PASS (${pwdRes.user?.role})` : `FAIL (${pwdRes.message})`;

    console.log(`Role [${r.role.toUpperCase()}] -> PIN ${r.pin}: ${pinStatus} | PWD ${r.pwd}: ${pwdStatus}`);
  }
}

verifyAll().catch(console.error);
