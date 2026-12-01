import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CampusMemoryWeek } from '../components/CampusMemoryWeek';
import { useStore, formatPrice } from '../context/StoreContext';
import { CheckCircle2, ShoppingBag, ArrowRight, Sparkles, Eye } from 'lucide-react';

export function CampusWeekPage() {
  const navigate = useNavigate();
  const { combos, campaign, addToCart, exploreComboCollection } = useStore();

  const featuredIds = campaign?.featuredComboIds || [];
  const campusCombos =
    featuredIds.length > 0
      ? combos.filter((c) => featuredIds.includes(c.id))
      : combos
          .filter(
            (c) =>
              (c.tags || []).includes('Campus') ||
              (c.tags || []).includes('Department Chronicles')
          )
          .slice(0, 6);

  return (
    <div className="page-transition">
      <CampusMemoryWeek />

      <section className="section-cream-band">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">
              <Sparkles size={14} /> Campus Highlights
            </span>
            <h2 className="section-title">Featured Campus &amp; Department Sets</h2>
            <p className="section-subtitle">
              Curated gift combinations for college friends, student clubs, faculty appreciation,
              and graduating department batches.
            </p>
          </div>

          <div className="combos-grid">
            {campusCombos.map((combo) => (
              <article
                key={combo.id}
                className="combo-card light-card"
                onClick={() => navigate(`/combo/${combo.id}`)}
              >
                <div className="combo-media">
                  <img src={combo.image} alt={`${combo.collection} ${combo.comboLabel}`} />
                  <div className="combo-badge-stack">
                    <span className="combo-collection-pill">{combo.collection}</span>
                    <span className="combo-tier-pill">{combo.comboLabel}</span>
                  </div>
                </div>

                <div className="combo-body">
                  <h3 className="combo-title">
                    {combo.collection}{' '}
                    <span className="combo-sub-label">· {combo.comboLabel}</span>
                  </h3>
                  <ul className="combo-items-list">
                    {(combo.items || []).map((item, idx) => (
                      <li key={idx}>
                        <CheckCircle2 size={14} className="combo-check" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="combo-price-row">
                    <span className="combo-price-main">
                      {combo.price !== null ? formatPrice(combo.price) : 'Price on Request'}
                    </span>
                  </div>
                  <div className="combo-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-dark-caviar btn-sm"
                      onClick={() =>
                        addToCart({
                          id: combo.id,
                          itemType: 'combo',
                          name: `${combo.collection} (${combo.comboLabel})`,
                          variantLabel: (combo.items || []).join(' + '),
                          price: combo.price,
                          image: combo.image,
                          quantity: 1,
                        })
                      }
                    >
                      <ShoppingBag size={14} />
                      <span>{combo.price !== null ? 'Add to Cart' : 'Request Quote'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-caviar btn-sm"
                      onClick={() => navigate(`/combo/${combo.id}`)}
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="steps-cta-center">
            <button
              type="button"
              className="btn btn-beige"
              onClick={() => exploreComboCollection('All Combos')}
            >
              <span>View All Combo Packages</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
