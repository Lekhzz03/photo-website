import express from 'express';
import { all, get, run } from '../db.js';
import { optionalAuth } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';

const router = express.Router();

export function hydrateProduct(row) {
  const variants = all(
    'SELECT id, label, price, photos, stock FROM product_variants WHERE product_id = ? ORDER BY display_order ASC',
    [row.id]
  );
  const images = all(
    'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order ASC',
    [row.id]
  ).map((i) => i.image_url);

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    shortDesc: row.short_desc,
    description: row.description,
    image: row.image,
    images: images.length > 0 ? images : [row.image],
    basePrice: row.base_price,
    priceNote: row.price_note,
    stock: row.stock,
    lowStockThreshold: row.low_stock_threshold,
    customizable: Boolean(row.customizable),
    isFeatured: Boolean(row.is_featured),
    isBestSeller: Boolean(row.is_best_seller),
    rating: row.rating,
    active: Boolean(row.active),
    displayOrder: row.display_order,
    variants,
  };
}

export function hydrateCombo(row) {
  return {
    id: row.id,
    collection: row.collection,
    comboLabel: row.combo_label,
    subtitle: row.subtitle,
    items: JSON.parse(row.items_json || '[]'),
    price: row.price,
    priceNote: row.price_note,
    upgradeOption: row.upgrade_label
      ? { label: row.upgrade_label, extraPrice: row.upgrade_extra_price || 0 }
      : null,
    image: row.image,
    tags: JSON.parse(row.tags_json || '[]'),
    active: Boolean(row.active),
    displayOrder: row.display_order,
  };
}

export function hydrateCollection(row) {
  const productIds = all(
    'SELECT product_id FROM collection_products WHERE collection_id = ?',
    [row.id]
  ).map((r) => r.product_id);

  return {
    id: row.id,
    title: row.title,
    shortDesc: row.short_desc,
    badge: row.badge,
    image: row.image,
    targetComboFilter: row.target_combo_filter,
    active: Boolean(row.active),
    displayOrder: row.display_order,
    productIds,
  };
}

// Public Storefront payload
router.get('/storefront', (_req, res) => {
  const products = all(
    'SELECT * FROM products WHERE active = 1 ORDER BY display_order ASC, created_at ASC'
  ).map(hydrateProduct);

  const collections = all(
    'SELECT * FROM collections WHERE active = 1 ORDER BY display_order ASC'
  ).map(hydrateCollection);

  const combos = all(
    'SELECT * FROM combos WHERE active = 1 ORDER BY display_order ASC'
  ).map(hydrateCombo);

  const campaignRow = get('SELECT * FROM campaigns WHERE id = ?', ['campus-memory-week']);
  const campaign = campaignRow
    ? {
        id: campaignRow.id,
        name: campaignRow.name,
        badge: campaignRow.badge,
        slogan: campaignRow.slogan,
        headline: campaignRow.headline,
        description: campaignRow.description,
        cta: campaignRow.cta_text,
        bannerImage: campaignRow.banner_image,
        startDate: campaignRow.start_date,
        endDate: campaignRow.end_date,
        offers: JSON.parse(campaignRow.offers_json || '[]'),
        featuredComboIds: JSON.parse(campaignRow.featured_combo_ids_json || '[]'),
        active: Boolean(campaignRow.active),
      }
    : null;

  const today = new Date().toISOString().slice(0, 10);
  const promotions = all(
    `SELECT id, code, title, description, discount_type, discount_value, min_order_amount, start_date, end_date
     FROM promotions
     WHERE active = 1
       AND (start_date = '' OR start_date <= ?)
       AND (end_date = '' OR end_date >= ?)
     ORDER BY created_at DESC`,
    [today, today]
  );

  const reviews = all(
    `SELECT id, author_name, product_name, rating, comment, is_featured, created_at
     FROM reviews
     WHERE status = 'approved'
     ORDER BY is_featured DESC, created_at DESC`
  ).map((r) => ({
    id: r.id,
    name: r.author_name,
    product: r.product_name,
    rating: r.rating,
    quote: r.comment,
    isFeatured: Boolean(r.is_featured),
    createdAt: r.created_at,
  }));

  const settingsRows = all('SELECT key, value FROM settings');
  const settings = Object.fromEntries(settingsRows.map((s) => [s.key, s.value]));

  return res.json({
    products,
    collections,
    combos,
    campaign,
    promotions,
    reviews,
    settings,
  });
});

// Single product lookup
router.get('/products/:id', (req, res) => {
  const row = get('SELECT * FROM products WHERE id = ? AND active = 1', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Product not found' });
  return res.json({ product: hydrateProduct(row) });
});

// Validate Promotion Code on backend
router.post('/promotions/validate', (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const subtotal = Number(req.body.subtotal || 0);
  if (!code) return res.status(400).json({ error: 'Enter a promotion code.' });

  const promo = get('SELECT * FROM promotions WHERE upper(code) = ? AND active = 1', [code]);
  if (!promo) {
    return res.status(404).json({ error: 'Invalid or inactive promotion code.' });
  }

  const today = new Date().toISOString().slice(0, 10);
  if (promo.start_date && promo.start_date > today) {
    return res.status(400).json({ error: 'This promotion is not active yet.' });
  }
  if (promo.end_date && promo.end_date < today) {
    return res.status(400).json({ error: 'This promotion has expired.' });
  }
  if (subtotal < promo.min_order_amount) {
    return res.status(400).json({
      error: `Minimum order of ₹${promo.min_order_amount} required for ${promo.code}.`,
    });
  }

  const discount =
    promo.discount_type === 'percentage'
      ? Math.round((subtotal * promo.discount_value) / 100)
      : Math.min(subtotal, promo.discount_value);

  return res.json({
    promotion: {
      code: promo.code,
      title: promo.title,
      discountType: promo.discount_type,
      discountValue: promo.discount_value,
      discountAmount: discount,
    },
  });
});

// Persistent Image Upload (used by Customer Customizer & Admin Product/Collection/Combo/Campaign forms)
router.post('/uploads', uploadMiddleware.array('photos', 12), (req, res) => {
  const files = (req.files || []).map((f) => ({
    url: `/uploads/${f.filename}`,
    originalName: f.originalname,
    size: f.size,
  }));
  if (files.length === 0) {
    return res.status(400).json({ error: 'No valid image files uploaded.' });
  }
  return res.status(201).json({ files });
});

// Submit Review (moderated by Admin before public display)
router.post('/reviews', optionalAuth, (req, res) => {
  const authorName = String(req.body.authorName || req.user?.name || '').trim();
  const productName = String(req.body.productName || '').trim();
  const rating = Number(req.body.rating || 5);
  const comment = String(req.body.comment || '').trim();

  if (!authorName || !productName || !comment) {
    return res.status(400).json({ error: 'Name, product, and review comment are required.' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }

  const result = run(
    `INSERT INTO reviews (user_id, author_name, product_name, rating, comment, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user?.id || null, authorName, productName, Math.round(rating), comment, 'pending']
  );

  return res.status(201).json({
    id: result.lastInsertRowid,
    message: 'Thank you! Your review has been submitted for approval.',
  });
});

export default router;
