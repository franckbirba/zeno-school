import React from 'react';
import { Dataset } from '../../../components/dataset';

/**
 * PromotionsDataset - Promotions page using the generic Dataset component
 *
 * This is a simple wrapper that uses the Dataset component with the promotions config.
 * The Dataset handles all the data fetching, filtering, and rendering.
 */
export default function PromotionsDataset() {
  return <Dataset configId="promotions" />;
}
