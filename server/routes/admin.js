import express from 'express';
import { all, get, run, runInTransaction } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { hydrateProduct, hydrateCombo, hydrateCollection } from './storefront.js';

const router = express.Router();
router.use('/admin', requireAuth, requireAdmin);

// ============================================================
// 8. ADMIN DASHBOARD (100% Real SQL Aggregations)
// ============================================================
router.get('/admin/dashboard', (_req, res) => {
  const totalRevenue =
    get("SELECT COALESCE(SUM(total), 0) AS rev FROM orders WHERE status != 'Cancelled'")?.rev || 0;
  const totalOrders = get('SELECT COUNT(*) AS cnt FROM orders')?.cnt || 0;
  const totalProducts = get('SELECT COUNT(*) AS cnt FROM products')?.cnt || 0;
  const totalCustomers =
    get("SELECT COUNT(*) AS cnt FROM users WHERE role = 'customer'")?.cnt || 0;

  const pendingOrders =
    get("SELECT COUNT(*) AS cnt FROM orders WHERE status = 'Pending'")?.cnt || 0;
  const processingOrders =
    get(
      "SELECT COUNT(*) AS cnt FROM orders WHERE status IN ('Confirmed', 'Processing', 'Customization', 'Ready to Ship', 'Shipped')"
    )?.cnt || 0;
  const deliveredOrders =
    get("SELECT COUNT(*) AS cnt FROM orders WHERE status = 'Delivered'")?.cnt || 0;
  const lowStockProducts =
    get('SELECT COUNT(*) AS cnt FROM products WHERE stock <= low_stock_threshold')?.cnt || 0;

  const monthlySales = all(`
    SELECT substr(created_at, 1, 7) AS month,
           COUNT(*) AS orderCount,
           COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS revenue
    FROM orders
    GROUP BY substr(created_at, 1, 7)
    ORDER BY month ASC
    LIMIT 12
  `);

  const dailySales = all(`
    SELECT substr(created_at, 1, 10) AS day,
           COUNT(*) AS orderCount,
           COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS revenue
    FROM orders
    GROUP BY substr(created_at, 1, 10)
    ORDER BY day DESC
    LIMIT 14
  `).reverse();

  const bestSellingProducts = all(`
    SELECT oi.item_id AS itemId,
           oi.name AS name,
           SUM(oi.quantity) AS unitsSold,
           COALESCE(SUM(oi.line_total), 0) AS revenue
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.status != 'Cancelled'
    GROUP BY oi.item_id, oi.name
    ORDER BY unitsSold DESC, revenue DESC
    LIMIT 6
  `);

  const orderStatusOverview = all(`
    SELECT status, COUNT(*) AS count
    FROM orders
    GROUP BY status
  `);

  const lowStockAlerts = all(`
    SELECT id, name, category, stock, low_stock_threshold AS lowStockThreshold, active
    FROM products
    WHERE stock <= low_stock_threshold
    ORDER BY stock ASC
    LIMIT 10
  `);

  const recentOrders = all(`
    SELECT id, order_code AS orderCode, customer_name AS customerName, customer_email AS customerEmail,
           total, status, payment_status AS paymentStatus, created_at AS createdAt
    FROM orders
    ORDER BY created_at DESC, id DESC
    LIMIT 8
  `);

  const recentCustomers = all(`
    SELECT id, name, email, phone, status, created_at AS createdAt
    FROM users
    WHERE role = 'customer'
    ORDER BY created_at DESC, id DESC
    LIMIT 6
  `);

  return res.json({
    metrics: {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      pendingOrders,
      processingOrders,
      deliveredOrders,
      lowStockProducts,
    },
    monthlySales,
    dailySales,
    bestSellingProducts,
    orderStatusOverview,
    lowStockAlerts,
    recentOrders,
    recentCustomers,
  });
});

// ============================================================
// 9. PRODUCT MANAGEMENT
// ============================================================
router.get('/admin/products', (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();
  const statusFilter = String(req.query.status || '').trim();
  const sort = String(req.query.sort || 'order');

  let rows = all('SELECT * FROM products ORDER BY display_order ASC, created_at DESC').map(
    hydrateProduct
  );

  if (search) {
    rows = rows.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search) ||
        p.shortDesc.toLowerCase().includes(search)
    );
  }
  if (category && category !== 'All') {
    rows = rows.filter((p) => p.category === category);
  }
  if (statusFilter === 'active') rows = rows.filter((p) => p.active);
  if (statusFilter === 'inactive') rows = rows.filter((p) => !p.active);
  if (statusFilter === 'low-stock') rows = rows.filter((p) => p.stock <= p.lowStockThreshold);

  if (sort === 'price-asc') rows.sort((a, b) => (a.basePrice || 0) - (b.basePrice || 0));
  if (sort === 'price-desc') rows.sort((a, b) => (b.basePrice || 0) - (a.basePrice || 0));
  if (sort === 'stock-asc') rows.sort((a, b) => a.stock - b.stock);
  if (sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name));

  return res.json({ products: rows });
});

router.post('/admin/products', (req, res) => {
  const name = String(req.body.name || '').trim();
  const category = String(req.body.category || 'Albums').trim();
  if (!name) return res.status(400).json({ error: 'Product name is required.' });

  const id =
    String(req.body.id || '').trim() ||
    `prod-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

  const basePrice =
    req.body.basePrice === '' || req.body.basePrice === null || req.body.basePrice === undefined
      ? null
      : Number(req.body.basePrice);

  const stock = Math.max(0, Number(req.body.stock ?? 50));
  const lowStockThreshold = Math.max(1, Number(req.body.lowStockThreshold ?? 10));
  const image = String(req.body.image || '/images/product-albums.jpg').trim();
  const variants = Array.isArray(req.body.variants) ? req.body.variants : [];
  const images = Array.isArray(req.body.images) && req.body.images.length > 0 ? req.body.images : [image];

  runInTransaction(() => {
    run(
      `INSERT INTO products (
        id, name, category, short_desc, description, image, base_price, price_note,
        stock, low_stock_threshold, customizable, is_featured, is_best_seller, active, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        name,
        category,
        String(req.body.shortDesc || ''),
        String(req.body.description || req.body.shortDesc || ''),
        image,
        basePrice,
        String(req.body.priceNote || (basePrice !== null ? `₹${basePrice}` : 'Contact for Price')),
        stock,
        lowStockThreshold,
        req.body.customizable ? 1 : 0,
        req.body.isFeatured ? 1 : 0,
        req.body.isBestSeller ? 1 : 0,
        req.body.active !== false ? 1 : 0,
        Number(req.body.displayOrder || 99),
      ]
    );

    images.forEach((url, idx) => {
      run('INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)', [
        id,
        url,
        idx,
      ]);
    });

    if (variants.length > 0) {
      variants.forEach((v, idx) => {
        const vid = v.id || `${id}-v${idx + 1}`;
        const vPrice =
          v.price === '' || v.price === null || v.price === undefined ? null : Number(v.price);
        run(
          'INSERT INTO product_variants (id, product_id, label, price, photos, stock, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [vid, id, String(v.label || 'Standard'), vPrice, Number(v.photos || 1), stock, idx]
        );
      });
    } else {
      run(
        'INSERT INTO product_variants (id, product_id, label, price, photos, stock, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [`${id}-std`, id, 'Standard', basePrice, 1, stock, 0]
      );
    }

    run(
      `INSERT INTO inventory_logs (product_id, product_name, delta, previous_stock, new_stock, reason, actor_email)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, name, stock, 0, stock, 'Initial Product Creation', req.user.email]
    );
  });

  const created = hydrateProduct(get('SELECT * FROM products WHERE id = ?', [id]));
  return res.status(201).json({ product: created });
});

router.put('/admin/products/:id', (req, res) => {
  const existing = get('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const name = String(req.body.name ?? existing.name).trim();
  const basePrice =
    req.body.basePrice === '' || req.body.basePrice === null
      ? null
      : req.body.basePrice !== undefined
      ? Number(req.body.basePrice)
      : existing.base_price;

  const nextStock =
    req.body.stock !== undefined ? Math.max(0, Number(req.body.stock)) : existing.stock;

  const image = String(req.body.image ?? existing.image).trim();
  const variants = Array.isArray(req.body.variants) ? req.body.variants : null;
  const images = Array.isArray(req.body.images) ? req.body.images : null;

  runInTransaction(() => {
    run(
      `UPDATE products SET
        name = ?, category = ?, short_desc = ?, description = ?, image = ?,
        base_price = ?, price_note = ?, stock = ?, low_stock_threshold = ?,
        customizable = ?, is_featured = ?, is_best_seller = ?, active = ?, display_order = ?
       WHERE id = ?`,
      [
        name,
        String(req.body.category ?? existing.category),
        String(req.body.shortDesc ?? existing.short_desc),
        String(req.body.description ?? existing.description),
        image,
        basePrice,
        String(req.body.priceNote ?? existing.price_note),
        nextStock,
        req.body.lowStockThreshold !== undefined
          ? Math.max(1, Number(req.body.lowStockThreshold))
          : existing.low_stock_threshold,
        req.body.customizable !== undefined ? (req.body.customizable ? 1 : 0) : existing.customizable,
        req.body.isFeatured !== undefined ? (req.body.isFeatured ? 1 : 0) : existing.is_featured,
        req.body.isBestSeller !== undefined ? (req.body.isBestSeller ? 1 : 0) : existing.is_best_seller,
        req.body.active !== undefined ? (req.body.active ? 1 : 0) : existing.active,
        req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : existing.display_order,
        existing.id,
      ]
    );

    if (nextStock !== existing.stock) {
      run(
        `INSERT INTO inventory_logs (product_id, product_name, delta, previous_stock, new_stock, reason, actor_email)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          existing.id,
          name,
          nextStock - existing.stock,
          existing.stock,
          nextStock,
          'Admin Product Edit',
          req.user.email,
        ]
      );
    }

    if (images) {
      run('DELETE FROM product_images WHERE product_id = ?', [existing.id]);
      images.forEach((url, idx) => {
        run('INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)', [
          existing.id,
          url,
          idx,
        ]);
      });
    }

    if (variants) {
      run('DELETE FROM product_variants WHERE product_id = ?', [existing.id]);
      variants.forEach((v, idx) => {
        const vid = v.id || `${existing.id}-v${idx + 1}`;
        const vPrice =
          v.price === '' || v.price === null || v.price === undefined ? null : Number(v.price);
        run(
          'INSERT INTO product_variants (id, product_id, label, price, photos, stock, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [vid, existing.id, String(v.label || 'Standard'), vPrice, Number(v.photos || 1), nextStock, idx]
        );
      });
    }
  });

  return res.json({ product: hydrateProduct(get('SELECT * FROM products WHERE id = ?', [existing.id])) });
});

router.delete('/admin/products/:id', (req, res) => {
  const existing = get('SELECT id FROM products WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });
  run('DELETE FROM products WHERE id = ?', [req.params.id]);
  return res.json({ ok: true });
});

// ============================================================
// 10. COLLECTION MANAGEMENT
// ============================================================
router.get('/admin/collections', (_req, res) => {
  const collections = all('SELECT * FROM collections ORDER BY display_order ASC').map(
    hydrateCollection
  );
  return res.json({ collections });
});

router.post('/admin/collections', (req, res) => {
  const title = String(req.body.title || '').trim();
  if (!title) return res.status(400).json({ error: 'Collection title is required.' });
  const id =
    String(req.body.id || '').trim() ||
    `col-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-3)}`;

  const productIds = Array.isArray(req.body.productIds) ? req.body.productIds : [];

  runInTransaction(() => {
    run(
      `INSERT INTO collections (id, title, short_desc, badge, image, target_combo_filter, active, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        title,
        String(req.body.shortDesc || ''),
        String(req.body.badge || title),
        String(req.body.image || '/images/gift-set-family-memories.jpg'),
        String(req.body.targetComboFilter || 'All Combos'),
        req.body.active !== false ? 1 : 0,
        Number(req.body.displayOrder || 20),
      ]
    );
    productIds.forEach((pid) => {
      run('INSERT OR IGNORE INTO collection_products (collection_id, product_id) VALUES (?, ?)', [
        id,
        pid,
      ]);
    });
  });

  return res.status(201).json({
    collection: hydrateCollection(get('SELECT * FROM collections WHERE id = ?', [id])),
  });
});

router.put('/admin/collections/:id', (req, res) => {
  const existing = get('SELECT * FROM collections WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Collection not found.' });

  const productIds = Array.isArray(req.body.productIds) ? req.body.productIds : null;

  runInTransaction(() => {
    run(
      `UPDATE collections SET
        title = ?, short_desc = ?, badge = ?, image = ?, target_combo_filter = ?, active = ?, display_order = ?
       WHERE id = ?`,
      [
        String(req.body.title ?? existing.title),
        String(req.body.shortDesc ?? existing.short_desc),
        String(req.body.badge ?? existing.badge),
        String(req.body.image ?? existing.image),
        String(req.body.targetComboFilter ?? existing.target_combo_filter),
        req.body.active !== undefined ? (req.body.active ? 1 : 0) : existing.active,
        req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : existing.display_order,
        existing.id,
      ]
    );

    if (productIds) {
      run('DELETE FROM collection_products WHERE collection_id = ?', [existing.id]);
      productIds.forEach((pid) => {
        run('INSERT OR IGNORE INTO collection_products (collection_id, product_id) VALUES (?, ?)', [
          existing.id,
          pid,
        ]);
      });
    }
  });

  return res.json({
    collection: hydrateCollection(get('SELECT * FROM collections WHERE id = ?', [existing.id])),
  });
});

router.delete('/admin/collections/:id', (req, res) => {
  run('DELETE FROM collections WHERE id = ?', [req.params.id]);
  return res.json({ ok: true });
});

// ============================================================
// 11. COMBO PACKAGE MANAGEMENT
// ============================================================
router.get('/admin/combos', (_req, res) => {
  const combos = all('SELECT * FROM combos ORDER BY display_order ASC').map(hydrateCombo);
  return res.json({ combos });
});

router.post('/admin/combos', (req, res) => {
  const collection = String(req.body.collection || '').trim();
  const comboLabel = String(req.body.comboLabel || '').trim();
  if (!collection || !comboLabel) {
    return res.status(400).json({ error: 'Collection name and combo label are required.' });
  }

  const id =
    String(req.body.id || '').trim() ||
    `combo-${collection.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
  const price =
    req.body.price === '' || req.body.price === null || req.body.price === undefined
      ? null
      : Number(req.body.price);

  run(
    `INSERT INTO combos (
      id, collection, combo_label, subtitle, items_json, price, price_note,
      upgrade_label, upgrade_extra_price, image, tags_json, active, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      collection,
      comboLabel,
      String(req.body.subtitle || ''),
      JSON.stringify(Array.isArray(req.body.items) ? req.body.items : []),
      price,
      req.body.priceNote || null,
      req.body.upgradeOption?.label || null,
      req.body.upgradeOption?.extraPrice ? Number(req.body.upgradeOption.extraPrice) : null,
      String(req.body.image || '/images/combo-starter.jpg'),
      JSON.stringify(Array.isArray(req.body.tags) ? req.body.tags : [collection]),
      req.body.active !== false ? 1 : 0,
      Number(req.body.displayOrder || 50),
    ]
  );

  return res.status(201).json({ combo: hydrateCombo(get('SELECT * FROM combos WHERE id = ?', [id])) });
});

router.put('/admin/combos/:id', (req, res) => {
  const existing = get('SELECT * FROM combos WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Combo package not found.' });

  const price =
    req.body.price === '' || req.body.price === null
      ? null
      : req.body.price !== undefined
      ? Number(req.body.price)
      : existing.price;

  run(
    `UPDATE combos SET
      collection = ?, combo_label = ?, subtitle = ?, items_json = ?, price = ?, price_note = ?,
      upgrade_label = ?, upgrade_extra_price = ?, image = ?, tags_json = ?, active = ?, display_order = ?
     WHERE id = ?`,
    [
      String(req.body.collection ?? existing.collection),
      String(req.body.comboLabel ?? existing.combo_label),
      String(req.body.subtitle ?? existing.subtitle),
      req.body.items !== undefined ? JSON.stringify(req.body.items) : existing.items_json,
      price,
      req.body.priceNote !== undefined ? req.body.priceNote : existing.price_note,
      req.body.upgradeOption !== undefined
        ? req.body.upgradeOption?.label || null
        : existing.upgrade_label,
      req.body.upgradeOption !== undefined
        ? req.body.upgradeOption?.extraPrice || null
        : existing.upgrade_extra_price,
      String(req.body.image ?? existing.image),
      req.body.tags !== undefined ? JSON.stringify(req.body.tags) : existing.tags_json,
      req.body.active !== undefined ? (req.body.active ? 1 : 0) : existing.active,
      req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : existing.display_order,
      existing.id,
    ]
  );

  return res.json({
    combo: hydrateCombo(get('SELECT * FROM combos WHERE id = ?', [existing.id])),
  });
});

router.delete('/admin/combos/:id', (req, res) => {
  run('DELETE FROM combos WHERE id = ?', [req.params.id]);
  return res.json({ ok: true });
});

// ============================================================
// 12. ORDER MANAGEMENT
// ============================================================
router.get('/admin/orders', (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const status = String(req.query.status || '').trim();
  const paymentStatus = String(req.query.paymentStatus || '').trim();
  const date = String(req.query.date || '').trim();

  let orderRows = all('SELECT * FROM orders ORDER BY created_at DESC, id DESC');

  if (status && status !== 'All') orderRows = orderRows.filter((o) => o.status === status);
  if (paymentStatus && paymentStatus !== 'All') {
    orderRows = orderRows.filter((o) => o.payment_status === paymentStatus);
  }
  if (date) {
    orderRows = orderRows.filter((o) => o.created_at.startsWith(date));
  }
  if (search) {
    orderRows = orderRows.filter(
      (o) =>
        o.order_code.toLowerCase().includes(search) ||
        o.customer_name.toLowerCase().includes(search) ||
        o.customer_email.toLowerCase().includes(search) ||
        o.customer_phone.toLowerCase().includes(search)
    );
  }

  const orders = orderRows.map((o) => {
    const items = all('SELECT * FROM order_items WHERE order_id = ?', [o.id]);
    const customizations = all('SELECT * FROM customization_requests WHERE order_id = ?', [o.id]);
    return {
      id: o.id,
      orderCode: o.order_code,
      userId: o.user_id,
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone,
      shippingAddress: o.shipping_address,
      notes: o.notes,
      subtotal: o.subtotal,
      discountAmount: o.discount_amount,
      shippingFee: o.shipping_fee,
      total: o.total,
      promotionCode: o.promotion_code,
      status: o.status,
      paymentStatus: o.payment_status,
      refundStatus: o.refund_status,
      trackingCode: o.tracking_code || '',
      trackingCarrier: o.tracking_carrier || '',
      internalNotes: o.internal_notes || '',
      createdAt: o.created_at,
      updatedAt: o.updated_at,
      items: items.map((i) => ({
        id: i.id,
        itemType: i.item_type,
        itemId: i.item_id,
        name: i.name,
        variantLabel: i.variant_label,
        quantity: i.quantity,
        unitPrice: i.unit_price,
        lineTotal: i.line_total,
        image: i.image,
      })),
      customizations: customizations.map((c) => ({
        id: c.id,
        productName: c.product_name,
        layout: c.layout,
        finishStyle: c.finish_style,
        photoCount: c.photo_count,
        recipientName: c.recipient_name,
        caption: c.caption,
        memoryDate: c.memory_date,
        notes: c.notes,
        status: c.status,
        uploadedImages: JSON.parse(c.uploaded_images_json || '[]'),
      })),
    };
  });

  return res.json({ orders });
});

router.put('/admin/orders/:id', (req, res) => {
  const existing = get('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Order not found.' });

  const nextStatus = String(req.body.status ?? existing.status);
  const nextPayment = String(req.body.paymentStatus ?? existing.payment_status);
  const nextRefund = String(req.body.refundStatus ?? existing.refund_status);
  const nextTrackingCode = String(req.body.trackingCode ?? existing.tracking_code ?? '');
  const nextTrackingCarrier = String(req.body.trackingCarrier ?? existing.tracking_carrier ?? '');
  const nextInternalNotes = String(req.body.internalNotes ?? existing.internal_notes ?? '');

  runInTransaction(() => {
    // If transitioning to Cancelled from a non-cancelled status, restore stock!
    if (nextStatus === 'Cancelled' && existing.status !== 'Cancelled') {
      const items = all("SELECT * FROM order_items WHERE order_id = ? AND item_type = 'product'", [
        existing.id,
      ]);
      for (const item of items) {
        const prod = get('SELECT * FROM products WHERE id = ?', [item.item_id]);
        if (prod) {
          const restored = prod.stock + item.quantity;
          run('UPDATE products SET stock = ? WHERE id = ?', [restored, prod.id]);
          run(
            `INSERT INTO inventory_logs (product_id, product_name, delta, previous_stock, new_stock, reason, actor_email)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              prod.id,
              prod.name,
              item.quantity,
              prod.stock,
              restored,
              `Order Cancelled (${existing.order_code})`,
              req.user.email,
            ]
          );
        }
      }
    }

    run(
      `UPDATE orders SET
        status = ?, payment_status = ?, refund_status = ?, tracking_code = ?,
        tracking_carrier = ?, internal_notes = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        nextStatus,
        nextPayment,
        nextRefund,
        nextTrackingCode,
        nextTrackingCarrier,
        nextInternalNotes,
        existing.id,
      ]
    );
  });

  const updated = get('SELECT * FROM orders WHERE id = ?', [existing.id]);
  return res.json({ order: updated });
});

// ============================================================
// 13. CUSTOMER MANAGEMENT (Never returns passwords)
// ============================================================
router.get('/admin/customers', (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  let rows = all(
    `SELECT id, name, email, phone, campus_role AS campusRole, status, created_at AS createdAt
     FROM users
     WHERE role = 'customer'
     ORDER BY created_at DESC`
  );

  if (search) {
    rows = rows.filter(
      (c) =>
        c.name.toLowerCase().includes(search) ||
        c.email.toLowerCase().includes(search) ||
        (c.phone || '').toLowerCase().includes(search)
    );
  }

  const customers = rows.map((c) => {
    const orderStats = get(
      `SELECT COUNT(*) AS orderCount, COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS totalSpent
       FROM orders WHERE user_id = ?`,
      [c.id]
    );
    const addresses = all(
      'SELECT id, label, line, city, is_default AS isDefault FROM addresses WHERE user_id = ?',
      [c.id]
    );
    const customerOrders = all(
      'SELECT id, order_code AS orderCode, total, status, created_at AS createdAt FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [c.id]
    );
    return {
      ...c,
      orderCount: orderStats?.orderCount || 0,
      totalSpent: orderStats?.totalSpent || 0,
      addresses,
      orders: customerOrders,
    };
  });

  return res.json({ customers });
});

router.put('/admin/customers/:id/status', (req, res) => {
  const target = get("SELECT id FROM users WHERE id = ? AND role = 'customer'", [req.params.id]);
  if (!target) return res.status(404).json({ error: 'Customer not found.' });
  const status = req.body.status === 'suspended' ? 'suspended' : 'active';
  run('UPDATE users SET status = ? WHERE id = ?', [status, target.id]);
  return res.json({ ok: true, status });
});

// ============================================================
// 14. CUSTOMIZATION REQUEST MANAGEMENT
// ============================================================
router.get('/admin/customizations', (req, res) => {
  const status = String(req.query.status || '').trim();
  let rows = all(`
    SELECT cr.*, u.name AS customer_name, u.email AS customer_email
    FROM customization_requests cr
    LEFT JOIN users u ON u.id = cr.user_id
    ORDER BY cr.created_at DESC, cr.id DESC
  `);
  if (status && status !== 'All') {
    rows = rows.filter((r) => r.status === status);
  }
  return res.json({
    customizations: rows.map((r) => ({
      id: r.id,
      orderId: r.order_id,
      orderCode: r.order_code,
      customerName: r.customer_name || r.recipient_name || 'Guest',
      customerEmail: r.customer_email || '',
      productId: r.product_id,
      productName: r.product_name,
      layout: r.layout,
      finishStyle: r.finish_style,
      photoCount: r.photo_count,
      recipientName: r.recipient_name,
      caption: r.caption,
      memoryDate: r.memory_date,
      notes: r.notes,
      uploadedImages: JSON.parse(r.uploaded_images_json || '[]'),
      transform: JSON.parse(r.transform_json || '{}'),
      status: r.status,
      adminNotes: r.admin_notes || '',
      createdAt: r.created_at,
    })),
  });
});

router.put('/admin/customizations/:id', (req, res) => {
  const existing = get('SELECT * FROM customization_requests WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Customization request not found.' });

  run(
    `UPDATE customization_requests
     SET status = ?, admin_notes = ?, updated_at = datetime('now')
     WHERE id = ?`,
    [
      String(req.body.status ?? existing.status),
      String(req.body.adminNotes ?? existing.admin_notes ?? ''),
      existing.id,
    ]
  );

  return res.json({ ok: true });
});

// ============================================================
// 15. INVENTORY MANAGEMENT
// ============================================================
router.get('/admin/inventory', (_req, res) => {
  const products = all(
    'SELECT id, name, category, image, stock, low_stock_threshold AS lowStockThreshold, active FROM products ORDER BY stock ASC'
  ).map((p) => ({ ...p, active: Boolean(p.active) }));

  const logs = all(
    'SELECT * FROM inventory_logs ORDER BY created_at DESC, id DESC LIMIT 100'
  );

  return res.json({ products, logs });
});

router.put('/admin/inventory/:productId', (req, res) => {
  const prod = get('SELECT * FROM products WHERE id = ?', [req.params.productId]);
  if (!prod) return res.status(404).json({ error: 'Product not found.' });

  const newStock = Math.max(0, Number(req.body.stock ?? prod.stock));
  const newThreshold = Math.max(1, Number(req.body.lowStockThreshold ?? prod.low_stock_threshold));
  const reason = String(req.body.reason || 'Manual Admin Adjustment').trim();

  runInTransaction(() => {
    run('UPDATE products SET stock = ?, low_stock_threshold = ? WHERE id = ?', [
      newStock,
      newThreshold,
      prod.id,
    ]);
    if (newStock !== prod.stock) {
      run(
        `INSERT INTO inventory_logs (product_id, product_name, delta, previous_stock, new_stock, reason, actor_email)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          prod.id,
          prod.name,
          newStock - prod.stock,
          prod.stock,
          newStock,
          reason,
          req.user.email,
        ]
      );
    }
  });

  return res.json({ ok: true, stock: newStock, lowStockThreshold: newThreshold });
});

// ============================================================
// 17. REVIEWS & TESTIMONIALS
// ============================================================
router.get('/admin/reviews', (_req, res) => {
  const reviews = all('SELECT * FROM reviews ORDER BY created_at DESC, id DESC').map((r) => ({
    id: r.id,
    authorName: r.author_name,
    productName: r.product_name,
    rating: r.rating,
    comment: r.comment,
    status: r.status,
    isFeatured: Boolean(r.is_featured),
    createdAt: r.created_at,
  }));
  return res.json({ reviews });
});

router.put('/admin/reviews/:id', (req, res) => {
  const existing = get('SELECT * FROM reviews WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Review not found.' });

  run('UPDATE reviews SET status = ?, is_featured = ? WHERE id = ?', [
    String(req.body.status ?? existing.status),
    req.body.isFeatured !== undefined ? (req.body.isFeatured ? 1 : 0) : existing.is_featured,
    existing.id,
  ]);
  return res.json({ ok: true });
});

router.delete('/admin/reviews/:id', (req, res) => {
  run('DELETE FROM reviews WHERE id = ?', [req.params.id]);
  return res.json({ ok: true });
});

// ============================================================
// 18. CAMPUS MEMORY WEEK CAMPAIGN MANAGEMENT
// ============================================================
router.get('/admin/campaigns', (_req, res) => {
  const row = get('SELECT * FROM campaigns WHERE id = ?', ['campus-memory-week']);
  if (!row) return res.json({ campaign: null });
  return res.json({
    campaign: {
      id: row.id,
      name: row.name,
      badge: row.badge,
      slogan: row.slogan,
      headline: row.headline,
      description: row.description,
      ctaText: row.cta_text,
      bannerImage: row.banner_image,
      startDate: row.start_date,
      endDate: row.end_date,
      offers: JSON.parse(row.offers_json || '[]'),
      featuredComboIds: JSON.parse(row.featured_combo_ids_json || '[]'),
      active: Boolean(row.active),
    },
  });
});

router.put('/admin/campaigns', (req, res) => {
  const existing = get('SELECT * FROM campaigns WHERE id = ?', ['campus-memory-week']);
  if (!existing) return res.status(404).json({ error: 'Campaign not found.' });

  run(
    `UPDATE campaigns SET
      name = ?, badge = ?, slogan = ?, headline = ?, description = ?, cta_text = ?,
      banner_image = ?, start_date = ?, end_date = ?, offers_json = ?, featured_combo_ids_json = ?,
      active = ?, updated_at = datetime('now')
     WHERE id = 'campus-memory-week'`,
    [
      String(req.body.name ?? existing.name),
      String(req.body.badge ?? existing.badge),
      String(req.body.slogan ?? existing.slogan),
      String(req.body.headline ?? existing.headline),
      String(req.body.description ?? existing.description),
      String(req.body.ctaText ?? existing.cta_text),
      String(req.body.bannerImage ?? existing.banner_image),
      String(req.body.startDate ?? existing.start_date),
      String(req.body.endDate ?? existing.end_date),
      req.body.offers !== undefined ? JSON.stringify(req.body.offers) : existing.offers_json,
      req.body.featuredComboIds !== undefined
        ? JSON.stringify(req.body.featuredComboIds)
        : existing.featured_combo_ids_json,
      req.body.active !== undefined ? (req.body.active ? 1 : 0) : existing.active,
    ]
  );

  return res.json({ ok: true });
});

// ============================================================
// 19. PROMOTIONS & OFFERS
// ============================================================
router.get('/admin/promotions', (_req, res) => {
  const promotions = all('SELECT * FROM promotions ORDER BY created_at DESC').map((p) => ({
    ...p,
    active: Boolean(p.active),
  }));
  return res.json({ promotions });
});

router.post('/admin/promotions', (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const title = String(req.body.title || '').trim();
  const discountType = req.body.discount_type === 'fixed' ? 'fixed' : 'percentage';
  const discountValue = Number(req.body.discount_value || 0);

  if (!code || !title || discountValue <= 0) {
    return res.status(400).json({ error: 'Code, title, and positive discount value are required.' });
  }

  const clash = get('SELECT id FROM promotions WHERE upper(code) = ?', [code]);
  if (clash) return res.status(409).json({ error: 'Promotion code already exists.' });

  const resInsert = run(
    `INSERT INTO promotions (code, title, description, discount_type, discount_value, min_order_amount, start_date, end_date, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      title,
      String(req.body.description || ''),
      discountType,
      discountValue,
      Math.max(0, Number(req.body.min_order_amount || 0)),
      String(req.body.start_date || ''),
      String(req.body.end_date || ''),
      req.body.active !== false ? 1 : 0,
    ]
  );

  return res.status(201).json({ id: resInsert.lastInsertRowid });
});

router.put('/admin/promotions/:id', (req, res) => {
  const existing = get('SELECT * FROM promotions WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Promotion not found.' });

  run(
    `UPDATE promotions SET
      code = ?, title = ?, description = ?, discount_type = ?, discount_value = ?,
      min_order_amount = ?, start_date = ?, end_date = ?, active = ?
     WHERE id = ?`,
    [
      String(req.body.code ?? existing.code).toUpperCase(),
      String(req.body.title ?? existing.title),
      String(req.body.description ?? existing.description),
      req.body.discount_type ?? existing.discount_type,
      Number(req.body.discount_value ?? existing.discount_value),
      Number(req.body.min_order_amount ?? existing.min_order_amount),
      String(req.body.start_date ?? existing.start_date),
      String(req.body.end_date ?? existing.end_date),
      req.body.active !== undefined ? (req.body.active ? 1 : 0) : existing.active,
      existing.id,
    ]
  );

  return res.json({ ok: true });
});

router.delete('/admin/promotions/:id', (req, res) => {
  run('DELETE FROM promotions WHERE id = ?', [req.params.id]);
  return res.json({ ok: true });
});

// ============================================================
// 20. REPORTS & ANALYTICS (Actual DB Data)
// ============================================================
router.get('/admin/reports', (req, res) => {
  const from = String(req.query.from || '').trim();
  const to = String(req.query.to || '').trim();

  const clauses = [];
  const params = [];
  if (from) {
    clauses.push('substr(created_at, 1, 10) >= ?');
    params.push(from);
  }
  if (to) {
    clauses.push('substr(created_at, 1, 10) <= ?');
    params.push(to);
  }
  const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

  const summary = get(
    `SELECT COUNT(*) AS totalOrders,
            COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS totalRevenue,
            COALESCE(AVG(CASE WHEN status != 'Cancelled' THEN total ELSE NULL END), 0) AS avgOrderValue
     FROM orders ${whereSql}`,
    params
  );

  const dailySales = all(
    `SELECT substr(created_at, 1, 10) AS period,
            COUNT(*) AS orders,
            COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS revenue
     FROM orders ${whereSql}
     GROUP BY substr(created_at, 1, 10)
     ORDER BY period DESC`,
    params
  );

  const weeklySales = all(
    `SELECT strftime('%Y-W%W', created_at) AS period,
            COUNT(*) AS orders,
            COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS revenue
     FROM orders ${whereSql}
     GROUP BY strftime('%Y-W%W', created_at)
     ORDER BY period DESC`,
    params
  );

  const monthlySales = all(
    `SELECT substr(created_at, 1, 7) AS period,
            COUNT(*) AS orders,
            COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS revenue
     FROM orders ${whereSql}
     GROUP BY substr(created_at, 1, 7)
     ORDER BY period DESC`,
    params
  );

  const productSales = all(
    `SELECT oi.name AS productName,
            oi.item_type AS itemType,
            SUM(oi.quantity) AS unitsSold,
            COALESCE(SUM(oi.line_total), 0) AS revenue
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     ${whereSql ? `${whereSql.replaceAll('created_at', 'o.created_at')} AND o.status != 'Cancelled'` : "WHERE o.status != 'Cancelled'"}
     GROUP BY oi.name, oi.item_type
     ORDER BY revenue DESC`,
    params
  );

  const customerGrowth = all(`
    SELECT substr(created_at, 1, 7) AS month, COUNT(*) AS newCustomers
    FROM users
    WHERE role = 'customer'
    GROUP BY substr(created_at, 1, 7)
    ORDER BY month DESC
  `);

  const orderStatusBreakdown = all(
    `SELECT status, COUNT(*) AS count FROM orders ${whereSql} GROUP BY status`,
    params
  );

  const inventoryStatus = {
    totalSkus: get('SELECT COUNT(*) AS cnt FROM products')?.cnt || 0,
    lowStockCount:
      get('SELECT COUNT(*) AS cnt FROM products WHERE stock > 0 AND stock <= low_stock_threshold')?.cnt || 0,
    outOfStockCount: get('SELECT COUNT(*) AS cnt FROM products WHERE stock = 0')?.cnt || 0,
    totalUnitsInStock: get('SELECT COALESCE(SUM(stock), 0) AS cnt FROM products')?.cnt || 0,
  };

  return res.json({
    summary,
    dailySales,
    weeklySales,
    monthlySales,
    productSales,
    customerGrowth,
    orderStatusBreakdown,
    inventoryStatus,
  });
});

// ============================================================
// 21. ADMIN SETTINGS
// ============================================================
router.get('/admin/settings', (_req, res) => {
  const rows = all('SELECT key, value FROM settings');
  return res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

router.put('/admin/settings', (req, res) => {
  const entries = Object.entries(req.body || {});
  runInTransaction(() => {
    for (const [key, value] of entries) {
      run(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        [String(key), String(value)]
      );
    }
  });
  return res.json({ ok: true });
});

export default router;
