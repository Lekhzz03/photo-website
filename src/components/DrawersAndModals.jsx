import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Search,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

export function DrawersAndModals() {
  const navigate = useNavigate();
  const {
    searchOpen,
    setSearchOpen,
    quickViewItem,
    setQuickViewItem,
    infoModal,
    setInfoModal,
    toast,
    addToCart,
    getAllItemsLookup,
    openCustomizerFor,
    notify,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [qvVariantIdx, setQvVariantIdx] = useState(0);
  const [qvQty, setQvQty] = useState(1);
  const [qvUpgraded, setQvUpgraded] = useState(false);

  useEffect(() => {
    setQvVariantIdx(0);
    setQvQty(1);
    setQvUpgraded(Boolean(quickViewItem?.isUpgraded));
  }, [quickViewItem]);

  const allItems = getAllItemsLookup();
  const searchResults = searchQuery.trim()
    ? allItems.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.category || item.collection || '')
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
      )
    : allItems.slice(0, 6);

  return (
    <>
      {toast && (
        <div className="toast-pill" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="modal-card modal-search" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>Search Catalogue</h3>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={18} />
              </button>
            </div>

            <div className="search-input-wrap">
              <Search size={18} />
              <input
                type="text"
                autoFocus
                placeholder="Search albums, 12×8 frames, Polaroids, keychains, Dad's Little Princess..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="search-results-list">
              {searchResults.length === 0 ? (
                <p className="search-empty">No matching products or combos found.</p>
              ) : (
                searchResults.map((item) => (
                  <div
                    key={item.id}
                    className="search-result-row"
                    onClick={() => {
                      setSearchOpen(false);
                      if (item.type === 'product') {
                        navigate(`/product/${item.id}`);
                      } else {
                        navigate(`/combo/${item.id}`);
                      }
                    }}
                  >
                    <img src={item.image} alt={item.name} />
                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.subtitle || item.items?.join(' + ')}</small>
                    </div>
                    <span className="accent-text">
                      {item.displayPrice !== null
                        ? formatPrice(item.displayPrice)
                        : 'On Request'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick View / Combo Details Modal */}
      {quickViewItem && (
        <div className="modal-backdrop" onClick={() => setQuickViewItem(null)}>
          <div className="modal-card modal-quickview" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="btn-icon modal-close-top"
              onClick={() => setQuickViewItem(null)}
              aria-label="Close quick view"
            >
              <X size={18} />
            </button>

            <div className="quickview-grid">
              <div className="quickview-img">
                <img src={quickViewItem.image} alt={quickViewItem.name} />
              </div>

              <div className="quickview-info">
                <span className="eyebrow">
                  {quickViewItem.type === 'combo'
                    ? quickViewItem.collection
                    : quickViewItem.category}
                </span>
                <h3>
                  {quickViewItem.type === 'combo'
                    ? `${quickViewItem.collection} — ${quickViewItem.comboLabel}`
                    : quickViewItem.name}
                </h3>
                <p className="quickview-desc">
                  {quickViewItem.description || quickViewItem.subtitle}
                </p>

                {quickViewItem.type === 'product' && quickViewItem.variants?.length > 0 && (
                  <div className="qv-block">
                    <label>Select Size / Photo Tier</label>
                    <div className="qv-variants">
                      {quickViewItem.variants.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          className={`qv-var-btn ${qvVariantIdx === idx ? 'active' : ''}`}
                          onClick={() => setQvVariantIdx(idx)}
                        >
                          {v.label} — {v.price !== null ? formatPrice(v.price) : 'Quote'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {quickViewItem.type === 'combo' && quickViewItem.items && (
                  <div className="qv-block">
                    <label>Included Package Items</label>
                    <ul className="qv-items">
                      {quickViewItem.items.map((it, idx) => (
                        <li key={idx}>
                          <CheckCircle2 size={14} className="accent-text" /> {it}
                        </li>
                      ))}
                    </ul>
                    {quickViewItem.upgradeOption && (
                      <label className="qv-upgrade-box">
                        <input
                          type="checkbox"
                          checked={qvUpgraded}
                          onChange={(e) => setQvUpgraded(e.target.checked)}
                        />
                        <span>
                          Pay ₹{quickViewItem.upgradeOption.extraPrice} extra to{' '}
                          {quickViewItem.upgradeOption.label}
                        </span>
                      </label>
                    )}
                  </div>
                )}

                {(() => {
                  const activeVar = quickViewItem.variants?.[qvVariantIdx];
                  const resolvedPrice =
                    quickViewItem.type === 'product'
                      ? activeVar?.price ?? quickViewItem.basePrice
                      : quickViewItem.price !== null
                      ? quickViewItem.price +
                        (qvUpgraded && quickViewItem.upgradeOption
                          ? quickViewItem.upgradeOption.extraPrice
                          : 0)
                      : null;

                  return (
                    <>
                      <div className="qv-price-bar">
                        <div>
                          <strong className="accent-text">
                            {resolvedPrice !== null
                              ? formatPrice(resolvedPrice * qvQty)
                              : 'Price on Request'}
                          </strong>
                          {quickViewItem.priceNote && (
                            <small className="qv-note">{quickViewItem.priceNote}</small>
                          )}
                        </div>

                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span>{qvQty}</span>
                          <button
                            type="button"
                            onClick={() => setQvQty((q) => q + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="qv-ctas">
                        <button
                          type="button"
                          className="btn btn-cream"
                          onClick={() => {
                            addToCart({
                              id: quickViewItem.id,
                              itemType: quickViewItem.type,
                              variantId: activeVar?.id || '',
                              name:
                                quickViewItem.type === 'combo'
                                  ? `${quickViewItem.collection} (${quickViewItem.comboLabel})`
                                  : quickViewItem.name,
                              variantLabel:
                                quickViewItem.type === 'product'
                                  ? activeVar?.label || 'Standard'
                                  : qvUpgraded && quickViewItem.upgradeOption
                                  ? `${quickViewItem.items.join(' + ')} + ${quickViewItem.upgradeOption.label}`
                                  : quickViewItem.items?.join(' + ') || 'Combo',
                              price: resolvedPrice,
                              image: quickViewItem.image,
                              quantity: qvQty,
                              isUpgraded: qvUpgraded,
                            });
                            setQuickViewItem(null);
                          }}
                        >
                          <ShoppingBag size={15} />
                          <span>{resolvedPrice !== null ? 'Add to Cart' : 'Request Quote'}</span>
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-beige"
                          onClick={() => {
                            const targetId =
                              quickViewItem.type === 'product'
                                ? quickViewItem.id
                                : 'prod-frames';
                            setQuickViewItem(null);
                            openCustomizerFor(targetId);
                          }}
                        >
                          <SlidersHorizontal size={15} />
                          <span>Customize</span>
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info / Custom Quote Modal */}
      {infoModal && (
        <div className="modal-backdrop" onClick={() => setInfoModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>{infoModal.title}</h3>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <p className="info-modal-body">{infoModal.body}</p>
            <button
              type="button"
              className="btn btn-cream full-width"
              onClick={() => {
                setInfoModal(null);
                notify('Request noted — visit Contact / Support anytime for direct pricing.');
              }}
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
