import React from 'react';
import { ProductsSection } from '../components/ProductsSection';
import { PersonalizedGiftsSection } from '../components/PersonalizedGiftsSection';

export function ShopPage() {
  return (
    <div className="page-transition">
      <ProductsSection />
      <PersonalizedGiftsSection />
    </div>
  );
}
