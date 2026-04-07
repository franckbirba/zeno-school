import { Dataset } from '../../../components/dataset';

/**
 * ModulesDataset — Pure Dataset page for modules
 * Search, filters, views, actions all handled by Dataset + Header via datasetUIStore
 */
export default function ModulesDataset() {
  return <Dataset configId="modules" />;
}
