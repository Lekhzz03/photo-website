import React from 'react';
import { ArrowRight, Sparkles, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCollectionCustomizationProfile } from '../data/catalogue';

export function RelationshipCollections() {
  const { collections, exploreComboCollection, openCustomizerWithCollection } = useStore();

  return (
    <section id="collections" className="section-cream-band">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">Curated Gift Lines</span>
          <h1 className="section-title">Relationship Collections</h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Choose any relationship story to launch the contextual Customize Studio with tailored
            layouts and captions, or explore matching combo gift bundles.
          </p>
        </div>

        <div className="collections-circular-grid">
          {collections.map((col) => {
            const profile = getCollectionCustomizationProfile(col);
            return (
              <div
                key={col.id}
                className="collection-circle-card light-card reveal"
                onClick={() =>
                  openCustomizerWithCollection(col, profile?.defaultProductId || 'prod-frames')
                }
              >
                <div className="collection-gift-frame">
                  <img src={col.image} alt={col.title} loading="lazy" />
                  {col.badge && <span className="circle-badge">{col.badge}</span>}
                </div>

                <h3>{col.title}</h3>
                <p>{col.shortDesc}</p>

                <div className="collection-card-actions">
                  <button
                    type="button"
                    className="btn btn-dark-caviar btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCustomizerWithCollection(
                        col,
                        profile?.defaultProductId || 'prod-frames'
                      );
                    }}
                  >
                    <SlidersHorizontal size={13} />
                    <span>Customize</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      exploreComboCollection(col.targetComboFilter || 'All Combos');
                    }}
                  >
                    <span>Explore Combos</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
