import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  ShoppingBag,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { HeroSection } from '../components/HeroSection';
import { BrandHighlights } from '../components/BrandHighlights';
import { BestSellersCarousel } from '../components/BestSellersCarousel';
import { TestimonialsCarousel } from '../components/TestimonialsCarousel';
import { HowItWorks } from '../components/HowItWorks';
import { GiftSection } from '../components/GiftSection';
import { useStore, formatPrice } from '../context/StoreContext';
import { getCollectionCustomizationProfile } from '../data/catalogue';

export function HomePage() {
  const navigate = useNavigate();
  const {
    products,
    collections,
    combos,
    addToCart,
    goToRoute,
    openCustomizerFor,
    openCustomizerWithCollection,
    exploreComboCollection,
  } = useStore();

  const featuredCollections = collections.slice(0, 4);
  const signatureShowcase = products.filter((p) => p.isFeatured).slice(0, 4);
  const displayShowcase = signatureShowcase.length > 0 ? signatureShowcase : products.slice(0, 4);
  const featuredCombos = combos.slice(0, 3);

  return (
    <div className="page-transition">
      <HeroSection />
      <BrandHighlights />

      {/* Featured Relationship Collections */}
      <section className="section-beige-tint">
        <div className="container">
          <div className="carousel-header-row reveal">
            <div>
              <span className="eyebrow">
                <Sparkles size={14} /> Curated Story Lines
              </span>
              <h2 className="section-title">Featured Collections</h2>
            </div>
            <button
              type="button"
              className="btn btn-dark-caviar"
              onClick={() => goToRoute('/collections')}
            >
              <span>Explore All Collections</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="home-collections-grid">
            {featuredCollections.map((col) => {
              const profile = getCollectionCustomizationProfile(col);
              return (
                <article
                  key={col.id}
                  className="collection-circle-card light-card reveal"
                  onClick={() =>
                    openCustomizerWithCollection(
                      col,
                      profile?.defaultProductId || 'prod-frames'
                    )
                  }
                >
                  <div className="collection-gift-frame">
                    <img src={col.image} alt={col.title} loading="lazy" />
                    {col.badge && <span className="circle-badge">{col.badge}</span>}
                  </div>
                  <h3>{col.title}</h3>
                  <p>{col.shortDesc}</p>
                  <div className="collection-card-actions">
                    <button
                      type="button"
                      className="btn btn-dark-caviar btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openCustomizerWithCollection(
                          col,
                          profile?.defaultProductId || 'prod-frames'
                        );
                      }}
                    >
                      <SlidersHorizontal size={13} />
                      <span>Customize</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        exploreComboCollection(col.targetComboFilter || 'All Combos');
                      }}
                    >
                      <span>Combos</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Product Showcase on Cream Light Surface */}
      <section className="section-cream-band">
        <div className="container">
          <div className="carousel-header-row reveal">
            <div>
              <span className="eyebrow">
                <Sparkles size={14} /> Handcrafted Gift Collection
              </span>
              <h2 className="section-title">Signature Photo Gifts</h2>
            </div>
            <button
              type="button"
              className="btn btn-dark-caviar"
              onClick={() => goToRoute('/shop')}
            >
              <span>View All Products</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="home-showcase-grid">
            {displayShowcase.map((product) => (
              <article
                key={product.id}
                className="product-card light-card reveal"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <div className="product-media">
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <span className="product-category-tag">{product.category}</span>
                </div>
                <div className="product-body">
                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-desc">{product.shortDesc}</p>
                  <div className="product-price-row">
                    <span className="product-price-main">
                      {product.basePrice !== null ? formatPrice(product.basePrice) : 'Custom Quote'}
                    </span>
                    <span className="product-price-note">{product.priceNote}</span>
                  </div>
                  <div className="product-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-beige btn-sm"
                      onClick={() => openCustomizerFor(product.id)}
                    >
                      <SlidersHorizontal size={14} />
                      <span>Customize</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-dark-caviar btn-sm"
                      onClick={() =>
                        addToCart({
                          id: product.id,
                          itemType: 'product',
                          variantId: product.variants?.[0]?.id || '',
                          name: product.name,
                          variantLabel: product.variants?.[0]?.label || 'Standard',
                          price: product.variants?.[0]?.price ?? product.basePrice,
                          image: product.image,
                          quantity: 1,
                        })
                      }
                    >
                      <ShoppingBag size={14} />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <BestSellersCarousel />

      {/* Featured Combo Packages Band */}
      <section className="section-beige-tint">
        <div className="container">
          <div className="carousel-header-row reveal">
            <div>
              <span className="eyebrow">Curated Gift Sets</span>
              <h2 className="section-title">Featured Combo Packages</h2>
            </div>
            <button
              type="button"
              className="btn btn-dark-caviar"
              onClick={() => goToRoute('/combos')}
            >
              <span>Explore All Combos</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="combos-grid">
            {featuredCombos.map((combo) => (
              <article
                key={combo.id}
                className="combo-card light-card reveal"
                onClick={() => navigate(`/combo/${combo.id}`)}
              >
                <div className="combo-media">
                  <img src={combo.image} alt={`${combo.collection} ${combo.comboLabel}`} />
                  <div className="combo-badge-stack">
                    <span className="combo-collection-pill">{combo.collection}</span>
                    <span className="combo-tier-pill">{combo.comboLabel}</span>
                  </div>
                </div>
                <div className="combo-body">
                  <h3 className="combo-title">
                    {combo.collection} <span className="combo-sub-label">· {combo.comboLabel}</span>
                  </h3>
                  <ul className="combo-items-list">
                    {(combo.items || []).map((it, idx) => (
                      <li key={idx}>
                        <CheckCircle2 size={14} className="combo-check" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="combo-price-row">
                    <span className="combo-price-main">
                      {combo.price !== null ? formatPrice(combo.price) : 'Price on Request'}
                    </span>
                  </div>
                  <div className="combo-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-dark-caviar btn-sm"
                      onClick={() =>
                        addToCart({
                          id: combo.id,
                          itemType: 'combo',
                          name: `${combo.collection} (${combo.comboLabel})`,
                          variantLabel: (combo.items || []).join(' + '),
                          price: combo.price,
                          image: combo.image,
                          quantity: 1,
                        })
                      }
                    >
                      <ShoppingBag size={14} />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-caviar btn-sm"
                      onClick={() => navigate(`/combo/${combo.id}`)}
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsCarousel />
      <HowItWorks />
      <GiftSection />
    </div>
  );
}
