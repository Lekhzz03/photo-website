import React from 'react';
import { Sparkles, ArrowRight, SlidersHorizontal, Award } from 'lucide-react';
import { BRAND } from '../data/catalogue';
import { useStore } from '../context/StoreContext';

export function HeroSection() {
  const { scrollToSection } = useStore();

  return (
    <section id="home" className="hero-section">
      <div
        className="hero-bg"
        style={{ backgroundImage: `url('/images/hero-luxury.jpg')` }}
        aria-hidden="true"
      />
      <div className="hero-overlay" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-content hero-animate">
          <div className="hero-campaign-pill">
            <Sparkles size={14} />
            <span>{BRAND.name} · Customized Photo Gift Store</span>
          </div>

          <p className="hero-brand-kicker">
            <em>{BRAND.tagline}</em>
          </p>

          <h1 className="hero-title">{BRAND.heroHeading}</h1>

          <p className="hero-campaign-desc">
            Discover bespoke photo albums, walnut framed prints, mini Polaroids, personalized wall
            calendars, photo keychains, and curated memory gift boxes—handcrafted for every
            relationship and campus milestone.
          </p>

          <div className="hero-ctas">
            <button
              type="button"
              className="btn btn-gold"
              onClick={() => scrollToSection('collections')}
            >
              <span>Explore Collections</span>
              <ArrowRight size={17} />
            </button>
            <button
              type="button"
              className="btn btn-outline-gold"
              onClick={() => scrollToSection('customize')}
            >
              <SlidersHorizontal size={17} />
              <span>Customize Your Memory</span>
            </button>
          </div>

          <div className="hero-verified-strip">
            <div className="hero-stat-pill">
              <Award size={15} className="gold-text" />
              <span>15 Years of Legacy</span>
            </div>
            <div className="hero-stat-pill">
              <span>24–72 Hrs Quick Delivery</span>
            </div>
            <div className="hero-stat-pill">
              <span>Waterproof Archival Prints</span>
            </div>
          </div>
        </div>

        <div className="hero-showcase hero-animate">
          <div className="showcase-main-card">
            <img
              src="/images/hero-luxury.jpg"
              alt="Mindful Memories customized photo albums, framed prints, Polaroids, and wall calendars"
            />
            <div className="showcase-caption-bar">
              <span>Photo Albums · Framed Prints · Calendars · Polaroids &amp; Gifts</span>
              <span className="gold-text">From ₹99</span>
            </div>
          </div>

          <div className="showcase-float-card showcase-float-top">
            <img src="/images/product-frames.jpg" alt="Walnut photo frames 12x8 and 12x18" />
            <div>
              <small>Walnut Photo Frames</small>
              <strong>₹399 – ₹599</strong>
            </div>
          </div>

          <div className="showcase-float-card showcase-float-bottom">
            <img src="/images/gift-keychains.jpg" alt="Custom walnut photo keychains" />
            <div>
              <small>Custom Photo Gifts</small>
              <strong>Polaroids · Keychains · Magnets</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
