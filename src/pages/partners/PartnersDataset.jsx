import React from 'react';
import { Dataset } from '../../components/dataset';

/**
 * PartnersDataset - Partner management using the generic Dataset component
 * Data is fetched from API via apiStore (configured in partners.config.js)
 */
export default function PartnersDataset() {
  return (
    <Dataset configId="partners" />
  );
}
