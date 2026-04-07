import { Dataset } from '../../../components/dataset';

/**
 * InventoryDataset - Inventory page using the generic Dataset component
 * Create/Edit is handled by InventoryForm at /inventory/new and /inventory/:id/edit
 * Detail view navigates to /inventory/:id
 */
export default function InventoryDataset() {
  return <Dataset configId="inventory" />;
}
