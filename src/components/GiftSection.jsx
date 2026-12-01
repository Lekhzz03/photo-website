import React from 'react';
import { Gift, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function GiftSection() {
  const { scrollToSection, exploreComboCollection } = useStore();

  return (
    <section id="gifts" className="gift-banner-section">
      <div className="container">
        <div className="gift-banner-card reveal">
          <div className="gift-copy">
            <span className="eyebrow">
              <Gift size={14} /> Make Your Loved Ones Feel Special
            </span>
            <h2>Together, Let&apos;s Create Memories That Last Forever.</h2>
            <p>
              Wrap a velvet-lined memory gift box paired with personalized hardcover albums,
              hand-finished walnut frames, and classic Polaroid bundles—ready to unbox and
              treasure.
            </p>

            <div className="gift-mini-tags">
              <span>Photo Gift Boxes</span>
              <span>Personalized Albums</span>
              <span>Walnut Frames</span>
              <span>Polaroid Bundles</span>
            </div>

            <div className="gift-ctas">
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => exploreComboCollection('All Combos')}
              >
                <span>Shop Gift Combos</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-outline-gold"
                onClick={() => scrollToSection('customize')}
              >
                <Sparkles size={16} />
                <span>Personalize a Gift</span>
              </button>
            </div>
          </div>

          <div className="gift-visual-grid">
            <div className="gift-main-img">
              <img
                src="/images/gift-luxury-box.jpg"
                alt="Deep green Mindful Memories luxury gift box with gold ribbon, frame, album and Polaroids"
              />
            </div>
            <div className="gift-sub-imgs">
              <img src="/images/product-suitcase-album.jpg" alt="Suitcase-Type Velvet Album Box" />
              <img src="/images/product-polaroids.jpg" alt="Gift Polaroid Photos Bundle" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
