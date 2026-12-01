import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  SlidersHorizontal,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    openCustomizerFor,
    reviews,
  } = useStore();

  const product = products.find((p) => p.id === id);
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    setVariantIdx(0);
    setQty(1);
    if (product) setActiveImage(product.images?.[0] || product.image);
  }, [product]);

  if (!product) {
    return (
      <section className="section-cream-band page-transition">
        <div className="container">
          <div className="empty-page-card light-card">
            <h3>Product Not Found</h3>
            <p>This item may have been updated or moved in our catalogue.</p>
            <button type="button" className="btn btn-dark-caviar" onClick={() => navigate('/shop')}>
              Back to Shop / Products
            </button>
          </div>
        </div>
      </section>
    );
  }

  const variants = product.variants || [];
  const activeVariant = variants[variantIdx] || null;
  const resolvedPrice = activeVariant ? activeVariant.price : product.basePrice;
  const isWished = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;
  const productReviews = reviews.filter((r) => r.product === product.name);

  return (
    <section className="section-cream-band page-transition">
      <div className="container">
        <button
          type="button"
          className="btn btn-outline-caviar btn-sm"
          style={{ marginBottom: '24px' }}
          onClick={() => navigate('/shop')}
        >
          <ArrowLeft size={15} />
          <span>Back to Shop</span>
        </button>

        <div className="product-detail-grid">
          <div className="product-detail-gallery">
            <div className="product-detail-main-img">
              <img src={activeImage || product.image} alt={product.name} />
            </div>
            {(product.images || []).length > 1 && (
              <div className="thumb-strip">
                {product.images.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`thumb-btn ${activeImage === url ? 'active' : ''}`}
                    onClick={() => setActiveImage(url)}
                  >
                    <img src={url} alt={`${product.name} view ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-detail-info light-card">
            <span className="eyebrow">{product.category}</span>
            <h1>{product.name}</h1>
            <p className="product-detail-desc">{product.description || product.shortDesc}</p>

            <div className="product-detail-stock-row">
              {outOfStock ? (
                <span className="stock-pill out">Out of Stock</span>
              ) : product.stock <= product.lowStockThreshold ? (
                <span className="stock-pill low">Limited Stock ({product.stock} remaining)</span>
              ) : (
                <span className="stock-pill in">
                  <CheckCircle2 size={14} /> In Stock ({product.stock} available)
                </span>
              )}
            </div>

            {variants.length > 0 && (
              <div className="qv-block">
                <label>Select Edition / Size</label>
                <div className="qv-variants">
                  {variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`qv-var-btn light-var-btn ${variantIdx === idx ? 'active' : ''}`}
                      onClick={() => setVariantIdx(idx)}
                    >
                      {v.label} — {v.price !== null ? formatPrice(v.price) : 'Quote'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="product-detail-price-box">
              <div>
                <strong>
                  {resolvedPrice !== null ? formatPrice(resolvedPrice * qty) : 'Contact for Price'}
                </strong>
                {product.priceNote && <small>{product.priceNote}</small>}
              </div>

              <div className="qty-stepper light-stepper">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="product-detail-actions">
              <button
                type="button"
                disabled={outOfStock}
                className="btn btn-dark-caviar"
                onClick={() =>
                  addToCart({
                    id: product.id,
                    itemType: 'product',
                    variantId: activeVariant?.id || '',
                    name: product.name,
                    variantLabel: activeVariant?.label || 'Standard',
                    price: resolvedPrice,
                    image: product.image,
                    quantity: qty,
                  })
                }
              >
                <ShoppingBag size={16} />
                <span>{outOfStock ? 'Out of Stock' : resolvedPrice !== null ? 'Add to Cart' : 'Request Quote'}</span>
              </button>

              {product.customizable && (
                <button
                  type="button"
                  className="btn btn-beige"
                  onClick={() => openCustomizerFor(product.id)}
                >
                  <SlidersHorizontal size={16} />
                  <span>Customize Photos</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline-caviar"
                onClick={() => toggleWishlist(product.id, product.name)}
              >
                <Heart size={16} fill={isWished ? 'currentColor' : 'none'} />
                <span>{isWished ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>

            <div className="product-detail-guarantees">
              <div>
                <Truck size={16} />
                <span>24–72 Hours Express Dispatch</span>
              </div>
              <div>
                <ShieldCheck size={16} />
                <span>Waterproof Archival Printing &amp; Safe Packaging</span>
              </div>
            </div>
          </div>
        </div>

        {productReviews.length > 0 && (
          <div style={{ marginTop: '48px' }}>
            <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: '20px' }}>
              Customer Reviews for {product.name}
            </h2>
            <div className="testimonials-grid">
              {productReviews.map((r) => (
                <article key={r.id} className="testimonial-card light-card">
                  <p className="testimonial-text">&ldquo;{r.quote}&rdquo;</p>
                  <div className="testimonial-meta">
                    <strong>{r.name}</strong>
                    <span>Rating: {r.rating} / 5</span>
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
