import React from 'react';
import { Camera, Heart } from 'lucide-react';

export function BrandLogo({ compact = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="brand-logo-btn"
      aria-label="Mindful Memories Home"
    >
      <span className="brand-icon-wrap" aria-hidden="true">
        <Camera size={22} strokeWidth={1.7} className="brand-camera-icon" />
        <Heart size={10} fill="currentColor" className="brand-heart-icon" />
      </span>
      <span className="brand-text-wrap">
        <span className="brand-name-main">MINDFUL</span>
        <span className="brand-name-sub">MEMORIES</span>
        {!compact && (
          <span className="brand-tagline-micro">Creating Smiles. Preserving Relationships.</span>
        )}
      </span>
    </button>
  );
}
