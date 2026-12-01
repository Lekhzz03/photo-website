import React from 'react';
import { Layers, UploadCloud, Sliders, CheckCircle2, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const STEPS = [
  {
    num: '01',
    icon: Layers,
    title: 'Choose Product',
    desc: 'Pick a photo album, framed print, wall calendar, Polaroid pack, keychain, or gift combo.',
  },
  {
    num: '02',
    icon: UploadCloud,
    title: 'Upload Photos',
    desc: 'Upload your cherished moments directly from your phone or computer in seconds.',
  },
  {
    num: '03',
    icon: Sliders,
    title: 'Customize & Preview',
    desc: 'Crop, reposition, choose finishes, add names or dates, and inspect the live product preview.',
  },
  {
    num: '04',
    icon: CheckCircle2,
    title: 'Order',
    desc: 'Confirm your personalized keepsake for waterproof printing, safe packaging, and 24–72 hr delivery.',
  },
];

export function HowItWorks() {
  const { scrollToSection } = useStore();

  return (
    <section id="how-it-works" className="section-cream-band">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">Simple Gift Personalization</span>
          <h2 className="section-title">How It Works</h2>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Choose Product → Upload Photos → Customize &amp; Preview → Order.
          </p>
        </div>

        <div className="steps-grid">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="step-card light-card reveal">
                <div className="step-top">
                  <span className="step-number">{step.num}</span>
                  <div className="step-icon-box">
                    <Icon size={22} strokeWidth={1.6} />
                  </div>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="steps-cta-center reveal">
          <button
            type="button"
            className="btn btn-dark-caviar"
            onClick={() => scrollToSection('customize')}
          >
            Customize Your Gift Now
          </button>
        </div>
      </div>
    </section>
  );
}
