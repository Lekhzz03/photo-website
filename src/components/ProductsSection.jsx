import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Sparkles, SlidersHorizontal } from 'lucide-react';
import { ALBUM_PRICING_MATRIX } from '../data/catalogue';
import { useStore, formatPrice } from '../context/StoreContext';

const CATEGORIES = [
  'All',
  'Albums',
  'Frames',
  'Calendars',
  'Polaroids',
  'Books & Add-Ons',
  'Personalized Gifts',
];

export function ProductsSection() {
  const navigate = useNavigate();
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    setQuickViewItem,
    openCustomizerFor,
  } = useStore();

  const [category, setCategory] = useState('All');

  const mainProducts = products.filter((p) => p.category !== 'Personalized Gifts');
  const displayPool = category === 'All' ? mainProducts : products.filter((p) => p.category === category);

  return (
    <section id="products" className="section-cream-band">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">Signature Gift Craftsmanship</span>
          <h1 className="section-title">Our Premium Products</h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Heirloom photo albums, walnut frames, wall calendars, Polaroids, Journey Books, Mixing
            Sheets, and Suitcase-Type presentation boxes—synced live from our studio catalogue.
          </p>
        </div>

        <div className="filter-pills-row light-surface reveal" role="tablist" aria-label="Product categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`filter-pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="products-grid">
          {displayPool.map((product) => {
            const isWished = wishlist.includes(product.id);
            const firstVariant = product.variants?.[0];
            const outOfStock = product.stock <= 0;

            return (
              <article
                key={product.id}
                className="product-card light-card hero-animate"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <div className="product-media">
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <span className="product-category-tag">{product.category}</span>
                  {outOfStock && <span className="stock-out-tag">Out of Stock</span>}
                  <button
                    type="button"
                    className={`wishlist-float-btn ${isWished ? 'wished' : ''}`}
                    aria-label={`Save ${product.name} to wishlist`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id, product.name);
                    }}
                  >
                    <Heart size={16} fill={isWished ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="product-body">
                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-desc">{product.shortDesc}</p>

                  <div className="product-price-row">
                    <div>
                      <span className="product-price-main">
                        {product.basePrice !== null
                          ? formatPrice(product.basePrice)
                          : 'Contact for Price'}
                      </span>
                      <span className="product-price-note">{product.priceNote}</span>
                    </div>
                  </div>

                  <div className="product-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-outline-caviar btn-sm"
                      onClick={() => setQuickViewItem({ ...product, type: 'product' })}
                    >
                      <Eye size={14} />
                      <span>Quick View</span>
                    </button>

                    {product.basePrice !== null ? (
                      <button
                        type="button"
                        disabled={outOfStock}
                        className="btn btn-dark-caviar btn-sm"
                        onClick={() =>
                          addToCart({
                            id: product.id,
                            itemType: 'product',
                            variantId: firstVariant?.id || '',
                            name: product.name,
                            variantLabel: firstVariant?.label || 'Standard',
                            price: firstVariant?.price ?? product.basePrice,
                            image: product.image,
                            quantity: 1,
                          })
                        }
                      >
                        <ShoppingBag size={14} />
                        <span>{outOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-beige btn-sm"
                        onClick={() => openCustomizerFor(product.id)}
                      >
                        <SlidersHorizontal size={14} />
                        <span>Customize</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Official Catalogue Album Pricing Matrix */}
        <div className="album-matrix-card light-matrix reveal">
          <div className="album-matrix-header">
            <div>
              <span className="eyebrow">Official Album Tier Matrix</span>
              <h3>Album Collections — Photo Count &amp; Edition Pricing</h3>
            </div>
            <button
              type="button"
              className="btn btn-dark-caviar btn-sm"
              onClick={() => openCustomizerFor('prod-premium-album')}
            >
              Customize Album Spread
            </button>
          </div>

          <div className="matrix-table-wrap">
            <table className="matrix-table">
              <thead>
                <tr>
                  <th>Photo Count</th>
                  <th>A4 Edition</th>
                  <th>A3 Premium</th>
                  <th>Signature (Pad with Bag)</th>
                  <th>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {ALBUM_PRICING_MATRIX.map((row) => (
                  <tr key={row.photoCount}>
                    <td>
                      <strong>{row.label}</strong>
                    </td>
                    <td>{formatPrice(row.a4)}</td>
                    <td>{formatPrice(row.a3Premium)}</td>
                    <td>
                      <strong>{formatPrice(row.signature)}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-beige btn-sm"
                        onClick={() =>
                          addToCart({
                            id: 'prod-premium-album',
                            itemType: 'product',
                            variantId: `a4-${row.photoCount}`,
                            name: `Premium Photo Album (${row.label} · A4)`,
                            variantLabel: `A4 — ${row.label}`,
                            price: row.a4,
                            image: '/images/product-albums.jpg',
                            quantity: 1,
                          })
                        }
                      >
                        Add A4 ({formatPrice(row.a4)})
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
