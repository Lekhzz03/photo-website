import React, { useState } from 'react';
import { Maximize2, X, Sparkles } from 'lucide-react';
import { HAPPY_MEMORIES_SHOWCASE } from '../data/catalogue';

export function HappyMomentsGallery() {
  const [lightboxItem, setLightboxItem] = useState(null);

  return (
    <section id="happy-memories" className="section-matte">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">Crafted Keepsakes In Real Spaces</span>
          <h2 className="section-title">Happy Memories Gallery</h2>
          <div className="gold-divider">
            <span />
            <Sparkles size={15} color="#DCCFC2" />
            <span />
          </div>
          <p className="section-subtitle">
            Explore our handcrafted photo albums, walnut wall frames, suitcase presentation boxes,
            keychains, Polaroids, and customized gift hampers ready for unboxing.
          </p>
        </div>

        <div className="showcase-grid reveal">
          {HAPPY_MEMORIES_SHOWCASE.map((item) => (
            <figure
              key={item.id}
              className="showcase-product-tile"
              onClick={() => setLightboxItem(item)}
            >
              <img src={item.image} alt={item.title} loading="lazy" />
              <figcaption className="showcase-tile-overlay">
                <span className="showcase-tile-cat">{item.category}</span>
                <h4>{item.title}</h4>
                <small>{item.caption}</small>
                <span className="masonry-zoom">
                  <Maximize2 size={14} /> Inspect
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {lightboxItem && (
        <div
          className="modal-backdrop"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="btn-icon modal-close-top"
              onClick={() => setLightboxItem(null)}
              aria-label="Close product preview"
            >
              <X size={18} />
            </button>
            <img src={lightboxItem.image} alt={lightboxItem.title} />
            <div className="lightbox-caption">
              <span>{lightboxItem.category}</span>
              <h3>{lightboxItem.title}</h3>
              <p>{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
