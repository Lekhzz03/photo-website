import React from 'react';
import {
  Printer,
  Gem,
  Palette,
  ShieldCheck,
  Truck,
  Award,
  Clock,
  Droplets,
} from 'lucide-react';
import { VERIFIED_TRUST_BADGES } from '../data/catalogue';

const TRUST_PILLARS = [
  {
    icon: Printer,
    title: 'Quality Printing',
    desc: 'Crisp high-resolution color reproduction engineered for lifelike warmth and clarity.',
  },
  {
    icon: Gem,
    title: 'Premium Finish',
    desc: 'Walnut framing, gold-embossed hardcovers, velvet presentation pads, and matte stocks.',
  },
  {
    icon: Palette,
    title: 'Personalized Designs',
    desc: 'Custom layouts, captions, dates, mixing sheets, and bespoke album curation.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe Packaging',
    desc: 'Corner-guarded, moisture-protected shipping boxes so every frame arrives flawless.',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    desc: 'Quick 24 to 72 Hours studio turnaround and priority campus & doorstep dispatch.',
  },
  {
    icon: Droplets,
    title: 'Waterproof Prints',
    desc: 'Protective archival coatings verified to shield memories from spills and fading.',
  },
];

export function TrustHighlights() {
  return (
    <section id="trust-highlights" className="section-emerald">
      <div className="container">
        {/* Verified Company Poster Credentials */}
        <div className="verified-credentials-bar reveal">
          {VERIFIED_TRUST_BADGES.map((badge, idx) => {
            const Icon = idx === 0 ? Award : idx === 1 ? Gem : Clock;
            return (
              <div key={badge.id} className="credential-pill">
                <div className="credential-icon">
                  <Icon size={22} />
                </div>
                <div>
                  <span className="credential-kicker">{badge.highlight}</span>
                  <h4>{badge.title}</h4>
                  <p>{badge.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="section-header reveal" style={{ marginTop: '56px' }}>
          <span className="eyebrow">The Mindful Standard</span>
          <h2 className="section-title">Crafted With Care, Delivered With Pride</h2>
          <p className="section-subtitle">
            Every album, frame, calendar, and Polaroid undergoes careful print inspection before it
            reaches your hands.
          </p>
        </div>

        <div className="trust-grid">
          {TRUST_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="trust-card reveal">
                <div className="trust-icon-box">
                  <Icon size={22} strokeWidth={1.6} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
