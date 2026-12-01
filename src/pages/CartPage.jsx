import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

export function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartSubtotal,
    user,
    appliedPromo,
    applyPromoCode,
    clearPromoCode,
    updateCartQty,
    removeFromCart,
    goToRoute,
    notify,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    try {
      await applyPromoCode(promoInput.trim(), cartSubtotal);
      setPromoInput('');
    } catch (err) {
      notify(err.message || 'Invalid promo code');
    }
  };

  const handleProceedToCheckout = () => {
    if (!user) {
      notify('Please sign in or create an account to complete checkout.');
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  const discount = appliedPromo?.discountAmount || 0;
  const total = Math.max(0, cartSubtotal - discount);

  return (
    <section className="section-cream-band page-transition">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">
            <ShoppingBag size={14} /> Memory Bag
          </span>
          <h1 className="section-title">My Cart</h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Review your photo gifts, adjust quantities, apply active offers, and proceed to
            checkout.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="empty-page-card light-card">
            <ShoppingBag size={42} />
            <h3>Your Cart Is Empty</h3>
            <p>Add custom frames, hardcover albums, Polaroids, or curated combos to get started.</p>
            <div className="empty-page-actions">
              <button type="button" className="btn btn-dark-caviar" onClick={() => goToRoute('/shop')}>
                <span>Shop Photo Gifts</span>
                <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-beige" onClick={() => goToRoute('/customize')}>
                <span>Customize Your Memory</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="cart-page-grid">
            <div className="cart-items-col">
              {cart.map((item) => (
                <div key={item.cartKey} className="page-cart-card light-card">
                  <img src={item.image} alt={item.name} />
                  <div className="page-cart-info">
                    <div className="page-cart-top">
                      <div>
                        <h3>{item.name}</h3>
                        <p>{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        className="trash-btn"
                        onClick={() => removeFromCart(item.cartKey)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    {item.customization && (
                      <div className="custom-tag-badge">
                        Custom Design: {item.customization.recipientName || 'Personalized'} ·{' '}
                        {item.customization.layout} · {item.customization.finishStyle}
                      </div>
                    )}

                    <div className="page-cart-bottom">
                      <div className="qty-stepper light-stepper">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <strong style={{ fontSize: '1.2rem' }}>
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="cart-summary-card light-card">
              <h3>Cart Summary</h3>

              <form className="promo-apply-row" onSubmit={handleApplyPromo}>
                <Tag size={15} />
                <input
                  type="text"
                  placeholder="Enter Promo Code"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                <button type="submit" className="btn btn-beige btn-sm">
                  Apply
                </button>
              </form>

              {appliedPromo && (
                <div className="applied-promo-chip">
                  <span>
                    Offer <strong>{appliedPromo.code}</strong> (-{formatPrice(discount)})
                  </span>
                  <button type="button" onClick={clearPromoCode}>
                    Remove
                  </button>
                </div>
              )}

              <div className="summary-lines">
                <div>
                  <span>Subtotal</span>
                  <strong>{formatPrice(cartSubtotal)}</strong>
                </div>
                {discount > 0 && (
                  <div>
                    <span>Discount</span>
                    <strong>-{formatPrice(discount)}</strong>
                  </div>
                )}
                <div>
                  <span>Protective Safe Packaging</span>
                  <strong>Included</strong>
                </div>
                <div className="summary-total-row">
                  <span>Estimated Total</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-dark-caviar full-width"
                onClick={handleProceedToCheckout}
              >
                <span>{user ? 'Proceed to Checkout' : 'Sign In & Checkout'}</span>
                <ArrowRight size={16} />
              </button>

              <p className="checkout-guarantee">
                <ShieldCheck size={15} />
                <span>
                  {user
                    ? 'Ready for express 24–72 hr checkout'
                    : 'Your cart is preserved when you sign in to checkout'}
                </span>
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
