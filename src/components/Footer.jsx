import React, { useState } from 'react';
import {
  Share2,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Check,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { BRAND } from '../data/catalogue';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const {
    goToRoute,
    setInfoModal,
    notify,
  } = useStore();

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      notify('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    setEmail('');
    notify('Welcome to Mindful Memories! Subscribed for Campus Memory Week updates.');
  };

  const openFaqModal = () => {
    setInfoModal({
      title: 'Frequently Asked Questions',
      body: '1. How long does delivery take? — Quick 24 to 72 hours turnaround on prints and combos.\n2. Are the prints waterproof? — Yes, all studio prints include waterproof archival coating.\n3. How are Journey Books & Mixing Sheets priced? — They are custom-quoted based on your photo count and finish preferences; request a quote directly from the product or customizer.',
    });
  };

  const openPolicyModal = (type) => {
    if (type === 'privacy') {
      setInfoModal({
        title: 'Privacy Policy',
        body: 'Uploaded photographs and personal captions are used strictly to preview and fulfill your custom Mindful Memories prints and albums. We never sell or share customer imagery with third parties.',
      });
    } else {
      setInfoModal({
        title: 'Terms & Conditions',
        body: 'All product and combo prices reflect the official Mindful Memories Photo Studio Pricing Catalogue. Custom Journey Books, Mixing Sheets, and Suitcase-Type Album add-ons are confirmed upon design approval.',
      });
    }
  };

  return (
    <footer className="footer-root">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <BrandLogo onClick={() => goToRoute('/')} />
            <p className="footer-desc">
              {BRAND.tagline} Turning phone galleries into luxury albums, walnut frames, wall
              calendars, Polaroid bundles, and heartfelt Campus Memory Week keepsakes.
            </p>

            <div className="footer-socials">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Mindful Memories on Instagram"
                className="btn-icon"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Share Mindful Memories"
                className="btn-icon"
              >
                <Share2 size={17} />
              </a>
              <a
                href="mailto:hello@mindfulmemories.studio"
                aria-label="Email Mindful Memories"
                className="btn-icon"
              >
                <Mail size={17} />
              </a>
            </div>
          </div>

          <div className="footer-links-col">
            <h4>Explore</h4>
            <ul>
              <li>
                <button type="button" onClick={() => goToRoute('/about')}>
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToRoute('/shop')}>
                  Shop / Products
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToRoute('/collections')}>
                  Collections
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToRoute('/customize')}>
                  Customize Your Memory
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToRoute('/campus-memory-week')}>
                  Campus Memory Week
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>Customer Care</h4>
            <ul>
              <li>
                <button type="button" onClick={() => goToRoute('/profile')}>
                  Profile &amp; My Orders
                </button>
              </li>
              <li>
                <button type="button" onClick={openFaqModal}>
                  FAQ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToRoute('/contact')}>
                  Contact / Support
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openPolicyModal('privacy')}>
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openPolicyModal('terms')}>
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-newsletter-col">
            <h4>Memory Letters</h4>
            <p>
              Receive Campus Memory Week announcements, seasonal combo launches, and gifting guides.
            </p>

            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Newsletter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="btn btn-gold btn-sm" aria-label="Subscribe">
                {subscribed ? <Check size={16} /> : <ArrowRight size={16} />}
              </button>
            </form>

            <div className="footer-contact-mini">
              <span>
                <Mail size={13} /> hello@mindfulmemories.studio
              </span>
              <span>
                <Phone size={13} /> Studio &amp; Campus Concierge
              </span>
              <span>
                <MapPin size={13} /> Express 24–72 Hr Delivery
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} <strong>{BRAND.name}</strong>. All rights reserved.{' '}
            {BRAND.tagline}
          </p>
          <div className="footer-bottom-links">
            <button type="button" onClick={() => openPolicyModal('privacy')}>
              Privacy Policy
            </button>
            <span>·</span>
            <button type="button" onClick={() => openPolicyModal('terms')}>
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
