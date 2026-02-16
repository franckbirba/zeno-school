import { Dataset } from '../../../components/dataset';

/**
 * BuildingsDataset - Buildings page using the generic Dataset component
 * Create/Edit is handled by BuildingForm at /buildings/new and /buildings/:id/edit
 */
export default function BuildingsDataset() {
  return <Dataset configId="buildings" />;
}
