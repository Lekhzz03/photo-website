import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Eye,
  ShoppingBag,
  Star,
  Sparkles,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

export function BestSellersCarousel() {
  const navigate = useNavigate();
  const { products, combos, wishlist, toggleWishlist, addToCart, setQuickViewItem } = useStore();
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const bestSellers = [
    ...products
      .filter((p) => p.isBestSeller)
      .map((p) => ({
        ...p,
        type: 'product',
        displayPrice: p.basePrice,
        subtitle: p.priceNote,
        variantLabel: p.variants?.[0]?.label || 'Standard',
        variantId: p.variants?.[0]?.id || '',
      })),
    ...combos.slice(0, 2).map((c) => ({
      ...c,
      type: 'combo',
      name: `${c.collection} — ${c.comboLabel}`,
      displayPrice: c.price,
      subtitle: (c.items || []).join(' + '),
      variantLabel: (c.items || []).join(' + '),
      rating: 4.9,
    })),
  ];

  const scrollTrack = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 330, behavior: 'smooth' });
    setActiveIndex((prev) =>
      Math.max(0, Math.min(bestSellers.length - 1, prev + direction))
    );
  };

  return (
    <section id="best-sellers" className="section-cream-band">
      <div className="container">
        <div className="carousel-header-row reveal">
          <div>
            <span className="eyebrow">Most Loved Keepsakes</span>
            <h2 className="section-title">Best Sellers</h2>
          </div>

          <div className="carousel-controls">
            <button
              type="button"
              className="btn-icon-dark"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous best sellers"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="btn-icon-dark"
              onClick={() => scrollTrack(1)}
              aria-label="Next best sellers"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div ref={trackRef} className="best-sellers-track">
          {bestSellers.map((item) => {
            const isWished = wishlist.includes(item.id);
            return (
              <article
                key={item.id}
                className="bestseller-card light-card"
                onClick={() =>
                  item.type === 'product'
                    ? navigate(`/product/${item.id}`)
                    : setQuickViewItem(item)
                }
              >
                <div className="bestseller-media">
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <button
                    type="button"
                    className={`wishlist-float-btn ${isWished ? 'wished' : ''}`}
                    aria-label={`Toggle wishlist for ${item.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(item.id, item.name);
                    }}
                  >
                    <Heart size={16} fill={isWished ? 'currentColor' : 'none'} />
                  </button>
                  <span className="bestseller-type-pill">
                    <Sparkles size={11} />
                    {item.type === 'combo' ? 'Memory Combo' : item.category}
                  </span>
                </div>

                <div className="bestseller-body">
                  <div className="rating-row">
                    <Star size={14} fill="#333333" color="#333333" />
                    <span>{item.rating?.toFixed(1) || '4.9'}</span>
                  </div>

                  <h3>{item.name}</h3>
                  <p className="bestseller-sub">{item.subtitle}</p>

                  <div className="bestseller-footer">
                    <strong>
                      {item.displayPrice !== null
                        ? formatPrice(item.displayPrice)
                        : 'Contact for Price'}
                    </strong>

                    <div className="bestseller-btns" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn-icon-dark"
                        title="Quick View"
                        aria-label={`Quick view ${item.name}`}
                        onClick={() => setQuickViewItem(item)}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-dark-caviar btn-sm"
                        onClick={() =>
                          addToCart({
                            id: item.id,
                            itemType: item.type,
                            variantId: item.variantId || '',
                            name: item.name,
                            variantLabel: item.variantLabel,
                            price: item.displayPrice,
                            image: item.image,
                            quantity: 1,
                          })
                        }
                      >
                        <ShoppingBag size={14} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="carousel-dots" aria-hidden="true">
          {bestSellers.slice(0, 5).map((_, idx) => (
            <span
              key={idx}
              className={`carousel-dot ${activeIndex === idx ? 'active' : ''}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
