import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Eye,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

const PRIMARY_COMBO_CATEGORIES = [
  'All Combos',
  'Memory Starter',
  'Family',
  'Friends',
  'Campus',
  'Premium',
];

const matchesComboFilter = (combo, filter) => {
  if (!filter || filter === 'All Combos') return true;
  const tags = combo.tags || [];
  const col = (combo.collection || '').toLowerCase();
  const label = (combo.comboLabel || '').toLowerCase();

  if (filter === 'Memory Starter') {
    return col === 'memory starter' || tags.includes('Starter');
  }
  if (filter === 'Family') {
    return (
      tags.includes('Family') ||
      col.includes('family') ||
      col.includes("dad's") ||
      col.includes("mom's") ||
      col.includes('timeless')
    );
  }
  if (filter === 'Friends') {
    return (
      tags.includes('Friends Forever') ||
      tags.includes('My Gang') ||
      col.includes('friends') ||
      col.includes('my gang')
    );
  }
  if (filter === 'Campus' || filter === 'Campus & Department') {
    return (
      tags.includes('Campus') ||
      tags.includes('Department Chronicles') ||
      tags.includes('Campus & Department') ||
      col.includes('department') ||
      col.includes('friends') ||
      col.includes('teacher') ||
      col.includes('my gang') ||
      col.includes('memory starter')
    );
  }
  if (filter === 'Premium') {
    return (
      tags.includes('Premium') ||
      col.includes('signature') ||
      label.includes('premium') ||
      (combo.price !== null && Number(combo.price) >= 2600)
    );
  }
  return combo.collection === filter || tags.includes(filter);
};

export function ExclusiveCombos() {
  const navigate = useNavigate();
  const {
    combos,
    collections,
    activeComboFilter,
    setActiveComboFilter,
    addToCart,
    openCustomizerWithCollection,
  } = useStore();

  const [upgradedMap, setUpgradedMap] = useState({});

  const toggleUpgrade = (comboId) => {
    setUpgradedMap((prev) => ({ ...prev, [comboId]: !prev[comboId] }));
  };

  const tabs = useMemo(() => {
    const collectionNames = Array.from(new Set(combos.map((c) => c.collection))).filter(
      (name) => !PRIMARY_COMBO_CATEGORIES.includes(name)
    );
    return [...PRIMARY_COMBO_CATEGORIES, ...collectionNames];
  }, [combos]);

  const filteredCombos = useMemo(
    () => combos.filter((combo) => matchesComboFilter(combo, activeComboFilter)),
    [combos, activeComboFilter]
  );

  const handleCustomizeCombo = (combo) => {
    const matchedCol = collections.find(
      (c) =>
        c.targetComboFilter?.toLowerCase() === combo.collection?.toLowerCase() ||
        c.title.toLowerCase().includes(combo.collection?.toLowerCase())
    );
    const itemsStr = (combo.items || []).join(' ').toLowerCase();
    const targetProd = itemsStr.includes('album')
      ? 'prod-albums'
      : itemsStr.includes('calendar')
      ? 'prod-calendars'
      : itemsStr.includes('polaroid')
      ? 'prod-polaroids'
      : 'prod-frames';

    if (matchedCol) {
      openCustomizerWithCollection(matchedCol.id, targetProd);
    } else {
      navigate(`/combo/${combo.id}`);
    }
  };

  return (
    <section id="combos" className="section-cream-band">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">Curated Gift Bundles</span>
          <h1 className="section-title">Combo Packages</h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Value-crafted photo gift combos pairing frames, albums, calendars, Polaroids, and
            Journey Books—using exact studio catalogue contents and prices.
          </p>
        </div>

        <div
          className="combo-tabs-wrap light-surface reveal"
          role="tablist"
          aria-label="Combo collection filter"
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeComboFilter === tab}
              className={`filter-pill ${activeComboFilter === tab ? 'active' : ''}`}
              onClick={() => setActiveComboFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="shop-toolbar-meta" style={{ marginBottom: '20px' }}>
          <span>
            Showing <b>{filteredCombos.length}</b>{' '}
            {filteredCombos.length === 1 ? 'combo package' : 'combo packages'}
            {activeComboFilter !== 'All Combos' ? ` in "${activeComboFilter}"` : ''}
          </span>
          {activeComboFilter !== 'All Combos' && (
            <button
              type="button"
              className="text-action-btn"
              onClick={() => setActiveComboFilter('All Combos')}
            >
              Reset Filter
            </button>
          )}
        </div>

        <div className="combos-grid">
          {filteredCombos.map((combo) => {
            const isUpgraded = Boolean(upgradedMap[combo.id]);
            const finalPrice =
              combo.price !== null && combo.upgradeOption && isUpgraded
                ? combo.price + combo.upgradeOption.extraPrice
                : combo.price;

            return (
              <article
                key={combo.id}
                className="combo-card light-card hero-animate"
                onClick={() => navigate(`/combo/${combo.id}`)}
              >
                <div className="combo-media">
                  <img
                    src={combo.image}
                    alt={`${combo.collection} ${combo.comboLabel}`}
                    loading="lazy"
                  />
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
                  <p className="combo-tagline">{combo.subtitle}</p>

                  <ul className="combo-items-list">
                    {(combo.items || []).map((item, idx) => (
                      <li key={idx}>
                        <CheckCircle2 size={14} className="combo-check" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {combo.upgradeOption && (
                    <label
                      className={`combo-upgrade-toggle ${isUpgraded ? 'checked' : ''}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isUpgraded}
                        onChange={() => toggleUpgrade(combo.id)}
                      />
                      <span>
                        <ArrowUpRight size={14} />
                        Pay ₹{combo.upgradeOption.extraPrice} extra to{' '}
                        {combo.upgradeOption.label.replace(/^Upgrade to /i, 'upgrade to ')}
                      </span>
                    </label>
                  )}

                  <div className="combo-price-row">
                    <div>
                      <span className="combo-price-main">
                        {finalPrice !== null ? formatPrice(finalPrice) : 'Price on Request'}
                      </span>
                      {combo.priceNote && (
                        <span className="combo-price-note">{combo.priceNote}</span>
                      )}
                    </div>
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
                          variantLabel: isUpgraded
                            ? `${combo.items.join(' + ')} + ${combo.upgradeOption.label}`
                            : combo.items.join(' + '),
                          price: finalPrice,
                          image: combo.image,
                          quantity: 1,
                          isUpgraded,
                        })
                      }
                    >
                      <ShoppingBag size={14} />
                      <span>{finalPrice !== null ? 'Add to Cart' : 'Request Quote'}</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-beige btn-sm"
                      onClick={() => handleCustomizeCombo(combo)}
                    >
                      <SlidersHorizontal size={14} />
                      <span>Customize</span>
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
