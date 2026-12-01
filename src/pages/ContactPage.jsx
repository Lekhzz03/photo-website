import React, { useState } from 'react';
import { Headphones, Mail, Phone, MapPin, Send, Sparkles, ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const FAQS = [
  {
    q: 'How fast is delivery for customized photo gifts and combos?',
    a: 'We offer express studio turnaround and quick delivery within 24 to 72 hours so your gifts arrive right on time for birthdays, farewells, and Campus Memory Week.',
  },
  {
    q: 'How are Journey Books, Mixing Sheets, and Suitcase-Type Albums priced?',
    a: 'These bespoke additions are custom-quoted based on your exact photo count, page layout, and presentation finish. Submit your request on this page or via the Customizer to get a studio quote.',
  },
  {
    q: 'Can we place bulk orders for an entire college department or graduating batch?',
    a: 'Yes! Our Department Chronicles, Teacher’s Memories, and Signature Collection combos are tailored for batch cohorts and faculty appreciation events.',
  },
  {
    q: 'Are Mindful Memories photo prints waterproof and fade-resistant?',
    a: 'Yes, all photo prints, albums, frames, calendars, and Polaroids use waterproof archival printing with protective finishes.',
  },
];

export function ContactPage() {
  const { settings, notify } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Custom Quote (Journey Book / Bulk)',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      notify('Please enter your name and message');
      return;
    }
    setSubmitted(true);
    setForm({ name: '', email: '', topic: 'Custom Quote (Journey Book / Bulk)', message: '' });
    notify('Message sent to Mindful Memories Studio Concierge!');
  };

  return (
    <section className="section-cream-band page-transition">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">
            <Headphones size={14} /> Studio &amp; Campus Concierge
          </span>
          <h1 className="section-title">Contact / Support</h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Need a quote for Journey Books, Suitcase-Type Albums, Mixing Sheets, or Campus Memory
            Week bulk orders? Reach our team directly.
          </p>
        </div>

        <div className="contact-page-grid">
          <div className="contact-left-col">
            <div className="profile-panel light-card">
              <h3>Direct Support Channels</h3>
              <div className="contact-info-list">
                <div className="contact-info-row">
                  <Mail size={18} />
                  <div>
                    <strong>Studio Email</strong>
                    <span>{settings.contactEmail || 'hello@mindfulmemories.studio'}</span>
                  </div>
                </div>
                <div className="contact-info-row">
                  <Phone size={18} />
                  <div>
                    <strong>Campus &amp; Gift Concierge</strong>
                    <span>{settings.contactPhone || 'Mon – Sat · 9:30 AM – 7:30 PM'}</span>
                  </div>
                </div>
                <div className="contact-info-row">
                  <MapPin size={18} />
                  <div>
                    <strong>Quick Dispatch Guarantee</strong>
                    <span>{settings.shippingEta || '24–72 Hours Express Turnaround'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-panel light-card" style={{ marginTop: '22px' }}>
              <h3>Frequently Asked Questions</h3>
              <div className="faq-list">
                {FAQS.map((item, idx) => (
                  <div key={item.q} className="faq-item">
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: openFaq === idx ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.25s ease',
                        }}
                      />
                    </button>
                    {openFaq === idx && <p className="faq-answer">{item.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="profile-panel light-card">
            <h3>Send a Message or Custom Quote Request</h3>
            {submitted && (
              <div className="applied-promo-chip" style={{ marginBottom: '12px' }}>
                Thank you! Our studio specialist will reply with pricing and design details shortly.
              </div>
            )}
            <form className="page-checkout-form light-inputs" onSubmit={handleSubmit}>
              <label className="field-label">Your Name *</label>
              <input
                type="text"
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <label className="field-label">Email or Phone *</label>
              <input
                type="text"
                required
                placeholder="Email or WhatsApp number"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />

              <label className="field-label">Inquiry Topic</label>
              <select
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              >
                <option>Custom Quote (Journey Book / Bulk)</option>
                <option>Campus Memory Week Department Order</option>
                <option>Album Mixing Sheets &amp; Suitcase-Type Add-On</option>
                <option>Order Status / Delivery Support</option>
              </select>

              <label className="field-label">Message &amp; Photo Count *</label>
              <textarea
                rows={5}
                required
                placeholder="Tell us which product or combo you have in mind, photo count, or event date..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />

              <button type="submit" className="btn btn-dark-caviar">
                <Send size={15} />
                <span>Send Request</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
