import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Tag,
  MapPin,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    user,
    authChecking,
    cart,
    cartSubtotal,
    savedAddresses,
    appliedPromo,
    applyPromoCode,
    clearPromoCode,
    placeOrder,
    settings,
    notify,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: defaultAddr ? `${defaultAddr.line}, ${defaultAddr.city}` : '',
    notes: '',
  });

  // Require login ONLY when checking out — return straight back to /checkout after login!
  useEffect(() => {
    if (!authChecking && !user && !confirmedOrder) {
      navigate('/login?redirect=/checkout', { replace: true });
    }
  }, [authChecking, user, confirmedOrder, navigate]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
        address:
          prev.address || (defaultAddr ? `${defaultAddr.line}, ${defaultAddr.city}` : ''),
      }));
    }
  }, [user, defaultAddr]);

  if (!user && !confirmedOrder) return null;

  const baseShipping = Number(settings.shippingFee || 0);
  const freeMin = Number(settings.freeShippingMin || 0);
  const shippingFee = freeMin > 0 && cartSubtotal >= freeMin ? 0 : baseShipping;
  const discount = appliedPromo?.discountAmount || 0;
  const finalTotal = Math.max(0, cartSubtotal - discount + shippingFee);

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

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      notify('Please enter recipient name, phone number, and delivery address.');
      return;
    }
    setSubmitting(true);
    try {
      const order = await placeOrder(form);
      setConfirmedOrder(order);
    } catch (err) {
      notify(err.message || 'Could not place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="section-cream-band page-transition">
        <div className="container">
          <div className="empty-page-card light-card">
            <CheckCircle2 size={48} />
            <h1>Order {confirmedOrder.orderId} Confirmed</h1>
            <p>
              Thank you, <strong>{confirmedOrder.customerName}</strong>. Your Mindful Memories
              order and customization details have been saved.
            </p>
            <div className="order-receipt light-receipt" style={{ maxWidth: '520px', width: '100%' }}>
              <div>
                <span>Order ID:</span>
                <strong>{confirmedOrder.orderId}</strong>
              </div>
              <div>
                <span>Items:</span>
                <strong>{confirmedOrder.itemsSummary}</strong>
              </div>
              <div>
                <span>Total Paid:</span>
                <strong>{formatPrice(confirmedOrder.total)}</strong>
              </div>
              <div>
                <span>Status:</span>
                <strong>{confirmedOrder.status}</strong>
              </div>
            </div>
            <div className="empty-page-actions">
              <button
                type="button"
                className="btn btn-dark-caviar"
                onClick={() => navigate('/profile?tab=orders')}
              >
                <span>Track Order in Profile</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-outline-caviar"
                onClick={() => navigate('/shop')}
              >
                <span>Continue Shopping</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="section-cream-band page-transition">
        <div className="container">
          <div className="empty-page-card light-card">
            <ShoppingBag size={42} />
            <h2>Your Cart Is Empty</h2>
            <p>Add personalized photo gifts or combos before checking out.</p>
            <button type="button" className="btn btn-dark-caviar" onClick={() => navigate('/shop')}>
              Browse Shop
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-cream-band page-transition">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Secure Order Placement</span>
          <h1 className="section-title">Checkout</h1>
          <p className="section-subtitle">
            Confirm delivery details and review your personalized items before placing your order.
          </p>
        </div>

        <div className="cart-page-grid">
          <div className="profile-panel light-card">
            <h3>
              <MapPin size={18} /> Delivery Information
            </h3>

            {savedAddresses.length > 0 && (
              <div style={{ margin: '14px 0' }}>
                <label className="field-label">Quick Select Saved Address</label>
                <div className="qv-variants">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      className="qv-var-btn light-var-btn"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          address: `${addr.line}, ${addr.city}`,
                        }))
                      }
                    >
                      {addr.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form id="checkout-form" className="page-checkout-form light-inputs" onSubmit={handleConfirmOrder}>
              <label className="field-label">Recipient Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <div className="control-two-col">
                <div>
                  <label className="field-label">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Email Address</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <label className="field-label">Delivery Address *</label>
              <textarea
                rows={3}
                required
                placeholder="Building, street, campus room or landmark, city, PIN"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />

              <label className="field-label">Order / Gift Notes</label>
              <textarea
                rows={2}
                placeholder="Gift wrapping message or print instructions"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </form>
          </div>

          <aside className="cart-summary-card light-card">
            <h3>Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} items)</h3>

            <div className="checkout-items-mini">
              {cart.map((item) => (
                <div key={item.cartKey} className="checkout-mini-row">
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {item.variantLabel} × {item.quantity}
                    </small>
                  </div>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <form className="promo-apply-row" onSubmit={handleApplyPromo}>
              <Tag size={15} />
              <input
                type="text"
                placeholder="Promo / Offer Code"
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
                  <span>Offer Discount</span>
                  <strong>-{formatPrice(discount)}</strong>
                </div>
              )}
              <div>
                <span>Shipping ({settings.shippingEta || '24–72 Hrs'})</span>
                <strong>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</strong>
              </div>
              <div className="summary-total-row">
                <span>Total Payable</span>
                <strong>{formatPrice(finalTotal)}</strong>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="btn btn-dark-caviar full-width"
            >
              <span>{submitting ? 'Confirming Order...' : 'Place Order'}</span>
              <ArrowRight size={16} />
            </button>

            <p className="checkout-guarantee">
              <ShieldCheck size={15} />
              <span>Real-time inventory verification &amp; archival quality check</span>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
