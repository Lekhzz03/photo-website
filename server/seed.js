import { get, run, runInTransaction } from './db.js';
import {
  BRAND,
  PRODUCTS,
  PERSONALIZED_GIFTS,
  RELATIONSHIP_COLLECTIONS,
  COMBO_COLLECTIONS,
} from '../src/data/catalogue.js';

export function seedInitialData() {
  const existingProducts = get('SELECT COUNT(*) AS cnt FROM products')?.cnt || 0;
  if (existingProducts === 0) {
    runInTransaction(() => {
      // Seed main products + variants + images
      PRODUCTS.forEach((p, idx) => {
        run(
          `INSERT INTO products (
            id, name, category, short_desc, description, image, base_price, price_note,
            stock, low_stock_threshold, customizable, is_featured, is_best_seller, rating, active, display_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id,
            p.name,
            p.category,
            p.shortDesc,
            p.description || p.shortDesc,
            p.image,
            p.basePrice,
            p.priceNote || '',
            60,
            10,
            p.customizable ? 1 : 0,
            idx < 4 ? 1 : 0,
            p.isBestSeller ? 1 : 0,
            p.rating || 4.9,
            1,
            idx + 1,
          ]
        );

        run(
          'INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)',
          [p.id, p.image, 0]
        );

        (p.variants || []).forEach((v, vIdx) => {
          run(
            `INSERT INTO product_variants (id, product_id, label, price, photos, stock, display_order)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [v.id, p.id, v.label, v.price, v.photos || 1, 50, vIdx]
          );
        });
      });

      // Seed Personalized Photo Gifts so Admin can manage them in Products & Inventory too
      PERSONALIZED_GIFTS.forEach((g, idx) => {
        run(
          `INSERT INTO products (
            id, name, category, short_desc, description, image, base_price, price_note,
            stock, low_stock_threshold, customizable, is_featured, is_best_seller, rating, active, display_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            g.id,
            g.name,
            'Personalized Gifts',
            g.desc,
            g.desc,
            g.image,
            g.price,
            g.priceNote || '',
            75,
            12,
            1,
            idx < 2 ? 1 : 0,
            g.price === 99 ? 1 : 0,
            4.9,
            1,
            PRODUCTS.length + idx + 1,
          ]
        );

        run(
          'INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)',
          [g.id, g.image, 0]
        );

        run(
          `INSERT INTO product_variants (id, product_id, label, price, photos, stock, display_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [`${g.id}-std`, g.id, g.priceNote || 'Standard', g.price, 1, 75, 0]
        );
      });
    });
  }

  const existingCollections = get('SELECT COUNT(*) AS cnt FROM collections')?.cnt || 0;
  if (existingCollections === 0) {
    runInTransaction(() => {
      RELATIONSHIP_COLLECTIONS.forEach((col, idx) => {
        run(
          `INSERT INTO collections (id, title, short_desc, badge, image, target_combo_filter, active, display_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            col.id,
            col.title,
            col.shortDesc,
            col.badge,
            col.image,
            col.targetComboFilter,
            1,
            idx + 1,
          ]
        );
      });
    });
  }

  const existingCombos = get('SELECT COUNT(*) AS cnt FROM combos')?.cnt || 0;
  if (existingCombos === 0) {
    runInTransaction(() => {
      COMBO_COLLECTIONS.forEach((c, idx) => {
        run(
          `INSERT INTO combos (
            id, collection, combo_label, subtitle, items_json, price, price_note,
            upgrade_label, upgrade_extra_price, image, tags_json, active, display_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            c.id,
            c.collection,
            c.comboLabel,
            c.subtitle || '',
            JSON.stringify(c.items || []),
            c.price,
            c.priceNote || null,
            c.upgradeOption?.label || null,
            c.upgradeOption?.extraPrice || null,
            c.image,
            JSON.stringify(c.tags || []),
            1,
            idx + 1,
          ]
        );
      });
    });
  }

  const existingCampaign = get('SELECT COUNT(*) AS cnt FROM campaigns')?.cnt || 0;
  if (existingCampaign === 0) {
    run(
      `INSERT INTO campaigns (
        id, name, badge, slogan, headline, description, cta_text, banner_image,
        start_date, end_date, offers_json, featured_combo_ids_json, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'campus-memory-week',
        BRAND.campaign.name,
        BRAND.campaign.badge,
        BRAND.campaign.slogan,
        BRAND.campaign.headline,
        'Turn college friendships, fest nights, and department milestones into tangible keepsakes. Gift matching My Gang frame duos, hanging Polaroid wall sets, Department Chronicles albums, and heartfelt Teacher’s Memories hampers.',
        BRAND.campaign.cta,
        '/images/gift-set-campus-wall.jpg',
        '2026-11-15',
        '2026-12-31',
        JSON.stringify([
          'Matching frame sets, Polaroid strings & photo strips for friends',
          'Faculty appreciation frames, calendars & album tributes',
          'Express 24–72 hour campus delivery for events & farewells',
        ]),
        JSON.stringify([
          'combo-starter-2',
          'combo-friends-2',
          'combo-teacher-1',
          'combo-dept-1',
          'combo-gang-3',
          'combo-gang-4',
        ]),
        1,
      ]
    );
  }

  const existingSettings = get('SELECT COUNT(*) AS cnt FROM settings')?.cnt || 0;
  if (existingSettings === 0) {
    const defaults = {
      brandName: BRAND.name,
      tagline: BRAND.tagline,
      contactEmail: 'hello@mindfulmemories.studio',
      contactPhone: '+91 98765 00000',
      studioAddress: 'Mindful Memories Photo Gift Studio, Campus Campaign Desk',
      shippingEta: '24–72 Hours Express Dispatch',
      shippingFee: '0',
      freeShippingMin: '0',
      defaultLowStockThreshold: '10',
      allowGuestBrowsing: 'true',
      requireLoginAtCheckout: 'true',
    };
    runInTransaction(() => {
      Object.entries(defaults).forEach(([k, v]) => {
        run('INSERT INTO settings (key, value) VALUES (?, ?)', [k, v]);
      });
    });
  }
}
