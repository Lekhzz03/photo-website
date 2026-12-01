import React from 'react';
import { CustomizeStudio } from '../components/CustomizeStudio';
import { HowItWorks } from '../components/HowItWorks';

export function CustomizePage() {
  return (
    <div className="page-transition">
      <CustomizeStudio />
      <HowItWorks />
    </div>
  );
}
