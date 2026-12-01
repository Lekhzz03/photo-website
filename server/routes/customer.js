import express from 'express';
import { all, get, run, runInTransaction } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

// --- CART ---
router.get('/customer/cart', (req, res) => {
  const rows = all('SELECT * FROM cart_items WHERE user_id = ? ORDER BY created_at ASC', [
    req.user.id,
  ]);
  return res.json({
    cart: rows.map((r) => ({
      cartKey: r.cart_key,
      itemType: r.item_type,
      id: r.item_id,
      variantId: r.variant_id,
      name: r.name,
      variantLabel: r.variant_label,
      price: r.price,
      image: r.image,
      quantity: r.quantity,
      customization: r.customization_json ? JSON.parse(r.customization_json) : null,
    })),
  });
});

router.put('/customer/cart', (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  runInTransaction(() => {
    run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    for (const item of items) {
      run(
        `INSERT INTO cart_items (
          user_id, cart_key, item_type, item_id, variant_id, name, variant_label, price, image, quantity, customization_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          String(item.cartKey || `${item.id}::${Date.now()}`),
          item.itemType || 'product',
          String(item.id),
          String(item.variantId || ''),
          String(item.name || ''),
          String(item.variantLabel || ''),
          Number(item.price || 0),
          String(item.image || ''),
          Math.max(1, Number(item.quantity || 1)),
          item.customization ? JSON.stringify(item.customization) : null,
        ]
      );
    }
  });
  return res.json({ ok: true });
});

// --- WISHLIST ---
router.get('/customer/wishlist', (req, res) => {
  const rows = all('SELECT item_id FROM wishlist_items WHERE user_id = ? ORDER BY created_at DESC', [
    req.user.id,
  ]);
  return res.json({ wishlist: rows.map((r) => r.item_id) });
});

router.post('/customer/wishlist', (req, res) => {
  const itemId = String(req.body.itemId || '').trim();
  if (!itemId) return res.status(400).json({ error: 'itemId required' });
  run('INSERT OR IGNORE INTO wishlist_items (user_id, item_id) VALUES (?, ?)', [
    req.user.id,
    itemId,
  ]);
  return res.json({ ok: true });
});

router.delete('/customer/wishlist/:itemId', (req, res) => {
  run('DELETE FROM wishlist_items WHERE user_id = ? AND item_id = ?', [
    req.user.id,
    req.params.itemId,
  ]);
  return res.json({ ok: true });
});

// --- ADDRESSES ---
router.get('/customer/addresses', (req, res) => {
  const rows = all(
    'SELECT id, label, line, city, is_default FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
    [req.user.id]
  );
  return res.json({
    addresses: rows.map((a) => ({
      id: a.id,
      label: a.label,
      line: a.line,
      city: a.city,
      isDefault: Boolean(a.is_default),
    })),
  });
});

router.post('/customer/addresses', (req, res) => {
  const label = String(req.body.label || '').trim();
  const line = String(req.body.line || '').trim();
  const city = String(req.body.city || '').trim();
  if (!label || !line) {
    return res.status(400).json({ error: 'Address label and street line are required.' });
  }

  const count = get('SELECT COUNT(*) AS cnt FROM addresses WHERE user_id = ?', [req.user.id]).cnt;
  const isDefault = count === 0 ? 1 : 0;

  const result = run(
    'INSERT INTO addresses (user_id, label, line, city, is_default) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, label, line, city, isDefault]
  );
  return res.status(201).json({
    address: {
      id: result.lastInsertRowid,
      label,
      line,
      city,
      isDefault: Boolean(isDefault),
    },
  });
});

router.put('/customer/addresses/:id/default', (req, res) => {
  runInTransaction(() => {
    run('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    run('UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?', [
      req.params.id,
      req.user.id,
    ]);
  });
  return res.json({ ok: true });
});

router.delete('/customer/addresses/:id', (req, res) => {
  run('DELETE FROM addresses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  return res.json({ ok: true });
});

// --- CUSTOMER ORDERS (Inside Profile -> My Orders) ---
router.get('/customer/orders', (req, res) => {
  const orderRows = all(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC',
    [req.user.id]
  );

  const orders = orderRows.map((o) => {
    const items = all('SELECT * FROM order_items WHERE order_id = ?', [o.id]);
    const customizations = all('SELECT * FROM customization_requests WHERE order_id = ?', [o.id]);
    return {
      id: o.id,
      orderId: o.order_code,
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone,
      address: o.shipping_address,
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
      createdAt: o.created_at,
      date: o.created_at.slice(0, 10),
      itemsSummary: items.map((i) => `${i.name} (${i.quantity})`).join(', '),
      items: items.map((i) => ({
        id: i.id,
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
        recipientName: c.recipient_name,
        caption: c.caption,
        memoryDate: c.memory_date,
        status: c.status,
        uploadedImages: JSON.parse(c.uploaded_images_json || '[]'),
      })),
    };
  });

  return res.json({ orders });
});

// --- PLACE ORDER (Transactional Stock Validation + Deduction + Customization Requests) ---
router.post('/orders', (req, res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const customerName = String(req.body.name || req.user.name || '').trim();
    const customerPhone = String(req.body.phone || req.user.phone || '').trim();
    const customerEmail = String(req.body.email || req.user.email || '').trim();
    const shippingAddress = String(req.body.address || '').trim();
    const notes = String(req.body.notes || '').trim();
    const promoCode = String(req.body.promotionCode || '').trim().toUpperCase();

    if (items.length === 0) {
      return res.status(400).json({ error: 'Cannot place an order with an empty cart.' });
    }
    if (!customerName || !customerPhone || !shippingAddress) {
      return res
        .status(400)
        .json({ error: 'Recipient name, phone number, and delivery address are required.' });
    }

    const createdOrder = runInTransaction(() => {
      let subtotal = 0;
      const verifiedLines = [];

      for (const item of items) {
        const qty = Math.max(1, Number(item.quantity || 1));
        const itemId = String(item.id || '');
        const itemType = item.itemType || (itemId.startsWith('combo-') ? 'combo' : 'product');

        if (itemType === 'combo' || itemId.startsWith('combo-')) {
          const combo = get('SELECT * FROM combos WHERE id = ? AND active = 1', [itemId]);
          if (!combo) {
            throw Object.assign(new Error(`Combo "${item.name}" is unavailable.`), { status: 400 });
          }
          if (combo.price === null) {
            throw Object.assign(
              new Error(`Combo "${combo.collection}" requires a custom quote before checkout.`),
              { status: 400 }
            );
          }
          let unitPrice = combo.price;
          if (item.isUpgraded && combo.upgrade_extra_price) {
            unitPrice += combo.upgrade_extra_price;
          }
          subtotal += unitPrice * qty;
          verifiedLines.push({
            itemType: 'combo',
            itemId: combo.id,
            variantId: '',
            name: `${combo.collection} (${combo.combo_label})`,
            variantLabel: item.variantLabel || combo.combo_label,
            quantity: qty,
            unitPrice,
            lineTotal: unitPrice * qty,
            image: combo.image,
            customization: item.customization || null,
          });
        } else {
          const product = get('SELECT * FROM products WHERE id = ? AND active = 1', [itemId]);
          if (!product) {
            throw Object.assign(new Error(`Product "${item.name}" is currently unavailable.`), {
              status: 400,
            });
          }

          if (product.stock < qty) {
            throw Object.assign(
              new Error(`Insufficient stock for "${product.name}". Only ${product.stock} left.`),
              { status: 409 }
            );
          }

          let unitPrice = product.base_price;
          let variantLabel = item.variantLabel || 'Standard';
          let variantId = String(item.variantId || '');

          if (variantId) {
            const variant = get(
              'SELECT * FROM product_variants WHERE id = ? AND product_id = ?',
              [variantId, product.id]
            );
            if (variant) {
              unitPrice = variant.price;
              variantLabel = variant.label;
            }
          }

          if (unitPrice === null || unitPrice === undefined) {
            throw Object.assign(
              new Error(`"${product.name}" is priced on request. Contact support for a quote.`),
              { status: 400 }
            );
          }

          // Deduct stock and record inventory log
          const newStock = product.stock - qty;
          run('UPDATE products SET stock = ? WHERE id = ?', [newStock, product.id]);
          run(
            `INSERT INTO inventory_logs (product_id, product_name, delta, previous_stock, new_stock, reason, actor_email)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              product.id,
              product.name,
              -qty,
              product.stock,
              newStock,
              'Customer Order',
              req.user.email,
            ]
          );

          subtotal += unitPrice * qty;
          verifiedLines.push({
            itemType: 'product',
            itemId: product.id,
            variantId,
            name: product.name,
            variantLabel,
            quantity: qty,
            unitPrice,
            lineTotal: unitPrice * qty,
            image: product.image,
            customization: item.customization || null,
          });
        }
      }

      // Validate promotion on backend
      let discountAmount = 0;
      let appliedPromoCode = null;
      if (promoCode) {
        const promo = get('SELECT * FROM promotions WHERE upper(code) = ? AND active = 1', [
          promoCode,
        ]);
        const today = new Date().toISOString().slice(0, 10);
        if (
          promo &&
          (!promo.start_date || promo.start_date <= today) &&
          (!promo.end_date || promo.end_date >= today) &&
          subtotal >= promo.min_order_amount
        ) {
          discountAmount =
            promo.discount_type === 'percentage'
              ? Math.round((subtotal * promo.discount_value) / 100)
              : Math.min(subtotal, promo.discount_value);
          appliedPromoCode = promo.code;
        }
      }

      const shippingFeeRow = get("SELECT value FROM settings WHERE key = 'shippingFee'");
      const freeMinRow = get("SELECT value FROM settings WHERE key = 'freeShippingMin'");
      const baseShipping = Number(shippingFeeRow?.value || 0);
      const freeMin = Number(freeMinRow?.value || 0);
      const shippingFee = freeMin > 0 && subtotal >= freeMin ? 0 : baseShipping;

      const total = Math.max(0, subtotal - discountAmount + shippingFee);
      const orderCode = `MM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;

      const orderRes = run(
        `INSERT INTO orders (
          order_code, user_id, customer_name, customer_email, customer_phone,
          shipping_address, notes, subtotal, discount_amount, shipping_fee, total,
          promotion_code, status, payment_status, refund_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderCode,
          req.user.id,
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          notes,
          subtotal,
          discountAmount,
          shippingFee,
          total,
          appliedPromoCode,
          'Pending',
          'Paid',
          'None',
        ]
      );

      const orderId = orderRes.lastInsertRowid;

      for (const line of verifiedLines) {
        run(
          `INSERT INTO order_items (
            order_id, item_type, item_id, variant_id, name, variant_label, quantity, unit_price, line_total, image
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            line.itemType,
            line.itemId,
            line.variantId,
            line.name,
            line.variantLabel,
            line.quantity,
            line.unitPrice,
            line.lineTotal,
            line.image,
          ]
        );

        if (line.customization) {
          const c = line.customization;
          const uploadedList = Array.isArray(c.uploadedImages)
            ? c.uploadedImages
            : c.previewPhoto
            ? [c.previewPhoto]
            : [];
          run(
            `INSERT INTO customization_requests (
              order_id, order_code, user_id, product_id, product_name, layout, finish_style,
              photo_count, recipient_name, caption, memory_date, notes, uploaded_images_json, transform_json, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              orderId,
              orderCode,
              req.user.id,
              line.itemId,
              line.name,
              c.layout || '',
              c.finishStyle || '',
              Number(c.photoCount || 1),
              c.recipientName || '',
              c.caption || '',
              c.memoryDate || '',
              c.notes || '',
              JSON.stringify(uploadedList),
              JSON.stringify(c.transform || {}),
              'Pending Review',
            ]
          );
        }
      }

      // Clear saved DB cart after checkout
      run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);

      return {
        id: orderId,
        orderId: orderCode,
        customerName,
        customerEmail,
        customerPhone,
        address: shippingAddress,
        subtotal,
        discountAmount,
        shippingFee,
        total,
        promotionCode: appliedPromoCode,
        status: 'Pending',
        paymentStatus: 'Paid',
        itemsSummary: verifiedLines.map((l) => `${l.name} (${l.quantity})`).join(', '),
        items: verifiedLines,
      };
    });

    return res.status(201).json({ order: createdOrder });
  } catch (err) {
    const status = err.status || 500;
    return res.status(status).json({ error: err.message || 'Order placement failed.' });
  }
});

export default router;
