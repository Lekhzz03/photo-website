import React from 'react';
import { RelationshipCollections } from '../components/RelationshipCollections';
import { HappyMomentsGallery } from '../components/HappyMomentsGallery';

export function CollectionsPage() {
  return (
    <div className="page-transition">
      <RelationshipCollections />
      <HappyMomentsGallery />
    </div>
  );
}
