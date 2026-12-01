import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, SlidersHorizontal, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

export function PersonalizedGiftsSection() {
  const navigate = useNavigate();
  const { products, addToCart, openCustomizerFor, exploreComboCollection } = useStore();

  const gifts = products.filter((p) => p.category === 'Personalized Gifts');

  return (
    <section id="personalized-gifts" className="section-beige-tint">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">
            <Gift size={14} /> Custom Photo Gift Studio
          </span>
          <h2 className="section-title">Personalized Photo Gifts</h2>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Everyday keepsakes crafted with your favorite snapshots—from custom photo keychains,
            mini prints, Polaroids, and photo strips to magnets, albums, and gift combos.
          </p>
        </div>

        <div className="personalized-gifts-grid">
          {gifts.map((gift) => (
            <article
              key={gift.id}
              className="gift-item-card light-card reveal"
              onClick={() => navigate(`/product/${gift.id}`)}
            >
              <div className="gift-item-media">
                <img src={gift.image} alt={gift.name} loading="lazy" />
                <span className="product-category-tag">Personalized</span>
              </div>

              <div className="gift-item-body">
                <h3>{gift.name}</h3>
                <p>{gift.shortDesc}</p>

                <div className="gift-item-footer" onClick={(e) => e.stopPropagation()}>
                  <span className="gift-item-price">
                    {gift.basePrice !== null ? formatPrice(gift.basePrice) : gift.priceNote}
                  </span>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-outline-caviar btn-sm"
                      onClick={() => {
                        if (gift.id === 'gift-combos-box') {
                          exploreComboCollection('All Combos');
                        } else {
                          openCustomizerFor(gift.id);
                        }
                      }}
                    >
                      <SlidersHorizontal size={13} />
                      <span>Customize</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-dark-caviar btn-sm"
                      onClick={() =>
                        addToCart({
                          id: gift.id,
                          itemType: 'product',
                          variantId: gift.variants?.[0]?.id || '',
                          name: gift.name,
                          variantLabel: gift.priceNote || 'Standard',
                          price: gift.basePrice,
                          image: gift.image,
                          quantity: 1,
                        })
                      }
                    >
                      <ShoppingBag size={13} />
                      <span>{gift.basePrice !== null ? 'Add' : 'Quote'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
