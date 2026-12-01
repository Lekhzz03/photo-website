import React from 'react';
import { Heart, ShoppingBag, Trash2, SlidersHorizontal, ArrowRight, Sparkles } from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

export function WishlistPage() {
  const {
    wishlist,
    getAllItemsLookup,
    addToCart,
    toggleWishlist,
    openCustomizerFor,
    goToRoute,
  } = useStore();

  const allItems = getAllItemsLookup();
  const savedItems = allItems.filter((item) => wishlist.includes(item.id));

  return (
    <section className="section-cream-band page-transition">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">
            <Heart size={14} /> Saved Keepsakes
          </span>
          <h1 className="section-title">Wishlist</h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            {savedItems.length > 0
              ? `You have ${savedItems.length} personalized photo gift${savedItems.length > 1 ? 's' : ''} saved for gifting or customization.`
              : 'Your wishlist is empty. Save your favorite frames, albums, or combo packages while browsing.'}
          </p>
        </div>

        {savedItems.length === 0 ? (
          <div className="empty-page-card light-card">
            <Heart size={42} />
            <h3>No Saved Products Yet</h3>
            <p>Explore our Photo Studio catalogue to bookmark albums, walnut frames, Polaroids, and gift combos.</p>
            <div className="empty-page-actions">
              <button type="button" className="btn btn-dark-caviar" onClick={() => goToRoute('/shop')}>
                <span>Browse Shop / Products</span>
                <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-beige" onClick={() => goToRoute('/combos')}>
                <span>View Combo Packages</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="products-grid">
            {savedItems.map((item) => (
              <article key={item.id} className="product-card light-card">
                <div className="product-media">
                  <img src={item.image} alt={item.name} />
                  <span className="product-category-tag">
                    {item.type === 'combo' ? item.collection : item.category}
                  </span>
                  <button
                    type="button"
                    className="wishlist-float-btn wished"
                    onClick={() => toggleWishlist(item.id, item.name)}
                    aria-label={`Remove ${item.name} from wishlist`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="product-body">
                  <h3 className="product-title">{item.name}</h3>
                  <p className="product-desc">{item.shortDesc || item.subtitle}</p>

                  <div className="product-price-row">
                    <span className="product-price-main">
                      {item.displayPrice !== null
                        ? formatPrice(item.displayPrice)
                        : 'Price on Request'}
                    </span>
                  </div>

                  <div className="product-actions">
                    <button
                      type="button"
                      className="btn btn-dark-caviar btn-sm"
                      onClick={() =>
                        addToCart({
                          id: item.id,
                          itemType: item.type,
                          variantId: item.variants?.[0]?.id || '',
                          name: item.name,
                          variantLabel: item.subtitle || 'Standard',
                          price: item.displayPrice,
                          image: item.image,
                          quantity: 1,
                        })
                      }
                    >
                      <ShoppingBag size={14} />
                      <span>Move to Cart</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-beige btn-sm"
                      onClick={() =>
                        openCustomizerFor(item.type === 'product' ? item.id : 'prod-frames')
                      }
                    >
                      <SlidersHorizontal size={14} />
                      <span>Customize</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
