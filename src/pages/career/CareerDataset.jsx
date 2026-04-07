import React from 'react';
import { Dataset } from '../../components/dataset';

/**
 * CareerDataset - Job offers using the generic Dataset component
 * Standard Dataset layout for consistency with other modules
 */
export default function CareerDataset() {
  return (
    <Dataset
      configId="jobOffers"
    />
  );
}
