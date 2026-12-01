import React from 'react';
import { TrustHighlights } from '../components/TrustHighlights';
import { TestimonialsCarousel } from '../components/TestimonialsCarousel';

export function AboutPage() {
  return (
    <div className="page-transition">
      <TrustHighlights />
      <TestimonialsCarousel />
    </div>
  );
}
