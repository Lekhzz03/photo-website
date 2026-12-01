import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ShoppingBag,
  SlidersHorizontal,
  Heart,
  ShieldCheck,
  Truck,
  Camera,
  Sparkles,
  Plus,
  Minus,
  ArrowUpRight,
  Package,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

const inferCollectionId = (combo, collections) => {
  if (!combo || !collections?.length) return '';
  const colText = `${combo.collection} ${(combo.tags || []).join(' ')}`.toLowerCase();
  if (colText.includes('dad')) return 'col-dad';
  if (colText.includes('mom')) return 'col-mom';
  if (colText.includes('family')) return 'col-family';
  if (colText.includes('teacher')) return 'col-teacher';
  if (colText.includes('friends')) return 'col-friends';
  if (colText.includes('gang')) return 'col-gang';
  if (colText.includes('department') || colText.includes('signature')) return 'col-legacy';
  if (colText.includes('campus') || colText.includes('starter')) return 'col-campus';
  if (colText.includes('timeless')) return 'col-travel';
  const match = collections.find(
    (c) =>
      c.targetComboFilter?.toLowerCase() === combo.collection?.toLowerCase() ||
      c.title.toLowerCase().includes(combo.collection?.toLowerCase())
  );
  return match?.id || '';
};

const inferPhotoRequirement = (items = []) => {
  let photos = 0;
  for (const raw of items) {
    const line = String(raw);
    const albumMatch = line.match(/(\d+)\s*[- ]*photos?/i);
    if (albumMatch) {
      photos += Number(albumMatch[1]);
      continue;
    }
    const polaroidMatch = line.match(/(\d+)\s*[×x]?\s*polaroid/i);
    if (polaroidMatch) {
      photos += Number(polaroidMatch[1]);
      continue;
    }
    const qtyMatch = line.match(/^(\d+)\s*[×x]/i);
    if (/frame/i.test(line)) {
      photos += qtyMatch ? Number(qtyMatch[1]) : 1;
    } else if (/calendar/i.test(line)) {
      const pagesMatch = line.match(/(\d+)\s*[- ]*page/i);
      const count = qtyMatch ? Number(qtyMatch[1]) : 1;
      photos += count * (pagesMatch ? Number(pagesMatch[1]) : 3);
    }
  }
  return photos > 0 ? photos : Math.max(items.length, 1);
};

const inferCustomizerProductId = (items = []) => {
  const joined = items.join(' ').toLowerCase();
  if (joined.includes('album')) return 'prod-albums';
  if (joined.includes('journey book')) return 'prod-journey-books';
  if (joined.includes('calendar')) return 'prod-calendars';
  if (joined.includes('polaroid')) return 'prod-polaroids';
  return 'prod-frames';
};

export function ComboDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    combos,
    products,
    collections,
    wishlist,
    toggleWishlist,
    addToCart,
    openCustomizerWithCollection,
    openCustomizerFor,
  } = useStore();

  const combo = combos.find((c) => c.id === id);
  const [isUpgraded, setIsUpgraded] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState('');
  const [finishPref, setFinishPref] = useState('Caviar Black Matte');
  const [giftNote, setGiftNote] = useState('');

  useEffect(() => {
    setIsUpgraded(false);
    setQty(1);
    setGiftNote('');
    if (combo) setActiveImage(combo.image);
  }, [combo]);

  const includedProductThumbs = useMemo(() => {
    if (!combo) return [];
    const thumbs = [combo.image];
    const itemsStr = (combo.items || []).join(' ').toLowerCase();
    for (const p of products) {
      if (thumbs.length >= 4) break;
      const key = p.name.toLowerCase().split(' ')[0];
      if (
        (itemsStr.includes('frame') && p.id === 'prod-frames') ||
        (itemsStr.includes('album') && p.id === 'prod-albums') ||
        (itemsStr.includes('calendar') && p.id === 'prod-calendars') ||
        (itemsStr.includes('polaroid') && p.id === 'prod-polaroids') ||
        (itemsStr.includes('journey') && p.id === 'prod-journey-books') ||
        itemsStr.includes(key)
      ) {
        if (p.image && !thumbs.includes(p.image)) thumbs.push(p.image);
      }
    }
    return thumbs;
  }, [combo, products]);

  const relatedCombos = useMemo(() => {
    if (!combo) return [];
    return combos
      .filter((c) => c.id !== combo.id && c.collection === combo.collection)
      .slice(0, 3);
  }, [combo, combos]);

  if (!combo) {
    return (
      <section className="section-cream-band page-transition">
        <div className="container">
          <div className="empty-page-card light-card">
            <h3>Combo Package Not Found</h3>
            <p>This curated gift bundle may have been moved or updated in our studio catalogue.</p>
            <button type="button" className="btn btn-dark-caviar" onClick={() => navigate('/combos')}>
              Back to Combo Packages
            </button>
          </div>
        </div>
      </section>
    );
  }

  const finalPrice =
    combo.price !== null && combo.upgradeOption && isUpgraded
      ? combo.price + combo.upgradeOption.extraPrice
      : combo.price;

  const isWished = wishlist.includes(combo.id);
  const itemsList = combo.items || [];
  const totalPhotosNeeded = inferPhotoRequirement(itemsList);
  const targetCollectionId = inferCollectionId(combo, collections);
  const targetProductId = inferCustomizerProductId(itemsList);

  const handleAddComboToCart = async () => {
    await addToCart({
      id: combo.id,
      itemType: 'combo',
      name: `${combo.collection} (${combo.comboLabel})`,
      variantLabel: isUpgraded
        ? `${itemsList.join(' + ')} + ${combo.upgradeOption.label} · ${finishPref}`
        : `${itemsList.join(' + ')} · ${finishPref}`,
      price: finalPrice,
      image: combo.image,
      quantity: qty,
      isUpgraded,
      customization: giftNote.trim()
        ? {
            collectionTitle: combo.collection,
            finishStyle: finishPref,
            notes: giftNote.trim(),
            photoCount: totalPhotosNeeded,
          }
        : null,
    });
  };

  const handleCustomizeCombo = () => {
    if (targetCollectionId) {
      openCustomizerWithCollection(targetCollectionId, targetProductId);
    } else {
      openCustomizerFor(targetProductId);
    }
  };

  return (
    <section className="section-cream-band page-transition">
      <div className="container">
        <button
          type="button"
          className="btn btn-outline-caviar btn-sm"
          style={{ marginBottom: '24px' }}
          onClick={() => navigate('/combos')}
        >
          <ArrowLeft size={15} />
          <span>Back to Combo Packages</span>
        </button>

        <div className="product-detail-grid">
          <div className="product-detail-gallery">
            <div className="product-detail-main-img">
              <img
                src={activeImage || combo.image}
                alt={`${combo.collection} ${combo.comboLabel}`}
              />
            </div>

            {includedProductThumbs.length > 1 && (
              <div className="thumb-strip">
                {includedProductThumbs.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`thumb-btn ${activeImage === url ? 'active' : ''}`}
                    onClick={() => setActiveImage(url)}
                  >
                    <img src={url} alt={`Included gift preview ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-detail-info light-card">
            <div className="combo-detail-badges">
              <span className="eyebrow">
                <Sparkles size={13} /> {combo.collection}
              </span>
              <span className="combo-tier-chip">{combo.comboLabel}</span>
            </div>

            <h1>
              {combo.collection} — {combo.comboLabel}
            </h1>
            <p className="product-detail-desc">
              {combo.subtitle}{' '}
              {`This curated ${combo.collection} gift bundle brings together ${itemsList.length} coordinated archival keepsakes crafted to celebrate lasting relationships.`}
            </p>

            <div className="combo-detail-price-box">
              <div>
                <span className="detail-price-label">Bundle Price</span>
                <strong className="detail-price-main">
                  {finalPrice !== null ? formatPrice(finalPrice) : 'Price on Request'}
                </strong>
                {combo.priceNote && <small className="detail-price-note">{combo.priceNote}</small>}
              </div>
              <div className="combo-item-count-pill">
                <Package size={15} />
                <span>
                  {itemsList.length} {itemsList.length === 1 ? 'Item' : 'Items'} Included
                </span>
              </div>
            </div>

            {/* Included Product List */}
            <div className="combo-detail-section">
              <label className="detail-label">What&apos;s Inside This Combo</label>
              <ul className="combo-detail-items">
                {itemsList.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={16} className="combo-check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {combo.upgradeOption && (
              <label className={`combo-upgrade-toggle ${isUpgraded ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={isUpgraded}
                  onChange={() => setIsUpgraded((v) => !v)}
                />
                <span>
                  <ArrowUpRight size={15} />
                  Pay ₹{combo.upgradeOption.extraPrice} extra to{' '}
                  {combo.upgradeOption.label.replace(/^Upgrade to /i, 'upgrade to ')}
                </span>
              </label>
            )}

            {/* Quick Customization Options */}
            <div className="combo-detail-section">
              <label className="detail-label">Preferred Frame &amp; Box Finish</label>
              <div className="variant-pills">
                {['Caviar Black Matte', 'Soft Beige Linen', 'Warm Walnut'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`variant-pill ${finishPref === opt ? 'active' : ''}`}
                    onClick={() => setFinishPref(opt)}
                  >
                    <strong>{opt}</strong>
                  </button>
                ))}
              </div>

              <input
                type="text"
                className="detail-note-input"
                placeholder="Optional gift dedication / engraved name or ribbon message..."
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
              />
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="detail-actions-row">
              <div className="qty-stepper">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={14} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-dark-caviar"
                onClick={handleAddComboToCart}
              >
                <ShoppingBag size={16} />
                <span>{finalPrice !== null ? 'Add Combo to Cart' : 'Request Custom Quote'}</span>
              </button>

              <button type="button" className="btn btn-beige" onClick={handleCustomizeCombo}>
                <SlidersHorizontal size={16} />
                <span>Customize Combo</span>
              </button>

              <button
                type="button"
                className={`icon-action-btn ${isWished ? 'wished' : ''}`}
                aria-label="Toggle wishlist"
                onClick={() =>
                  toggleWishlist(combo.id, `${combo.collection} ${combo.comboLabel}`)
                }
              >
                <Heart size={18} fill={isWished ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Photo Upload Requirements, Studio Features & Delivery Info */}
            <div className="combo-meta-cards">
              <div className="combo-meta-card">
                <Camera size={17} />
                <div>
                  <strong>Photo Upload Requirement</strong>
                  <p>
                    Ideal with approx. <b>{totalPhotosNeeded}</b> high-resolution photos (JPG, PNG,
                    or WebP). Studio print proof reviewed before dispatch.
                  </p>
                </div>
              </div>

              <div className="combo-meta-card">
                <ShieldCheck size={17} />
                <div>
                  <strong>Combo Features &amp; Craft</strong>
                  <p>
                    Archival-grade matte prints, rigid presentation box packaging, and crisp colour
                    calibration backed by 15 years of studio excellence.
                  </p>
                </div>
              </div>

              <div className="combo-meta-card">
                <Truck size={17} />
                <div>
                  <strong>24–72 Hrs Quick Delivery</strong>
                  <p>
                    Fast studio production and cushioned pan-India delivery so your gift arrives on
                    time for milestones and celebrations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {relatedCombos.length > 0 && (
          <div className="related-combos-block">
            <h2 className="section-title" style={{ fontSize: '1.75rem', marginBottom: '20px' }}>
              More in {combo.collection}
            </h2>
            <div className="combos-grid">
              {relatedCombos.map((rel) => (
                <article
                  key={rel.id}
                  className="combo-card light-card"
                  onClick={() => navigate(`/combo/${rel.id}`)}
                >
                  <div className="combo-media">
                    <img src={rel.image} alt={`${rel.collection} ${rel.comboLabel}`} />
                    <div className="combo-badge-stack">
                      <span className="combo-collection-pill">{rel.collection}</span>
                      <span className="combo-tier-pill">{rel.comboLabel}</span>
                    </div>
                  </div>
                  <div className="combo-body">
                    <h3 className="combo-title">
                      {rel.collection} <span className="combo-sub-label">· {rel.comboLabel}</span>
                    </h3>
                    <div className="combo-price-row">
                      <span className="combo-price-main">
                        {rel.price !== null ? formatPrice(rel.price) : 'Price on Request'}
                      </span>
                    </div>
                    <button type="button" className="btn btn-dark-caviar btn-sm">
                      <span>View Combo Details</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
