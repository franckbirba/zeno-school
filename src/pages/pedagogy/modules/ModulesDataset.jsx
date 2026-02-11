import React from 'react';
import { useURLTab } from '../../../hooks';
import { Dataset } from '../../../components/dataset';
import {
  Page,
  Flex,
  TabList,
  TabItem,
} from '../../../components/ui';
import { FolderTree, BookOpen } from 'lucide-react';

/**
 * ModulesDataset - Modules & Cursus page using the generic Dataset component
 *
 * This page shows two datasets in tabs:
 * - Cursus: Program definitions (e.g., Bachelor, Master)
 * - Modules: Individual course modules within cursus
 */
export default function ModulesDataset() {
  const [activeTab, setActiveTab] = useURLTab('cursus');

  return (
    <Page fillHeight>
      <div className="flex flex-col h-full gap-4">
        {/* Header with title and tabs */}
        <div className="flex-shrink-0">
          <Flex justify="between" align="center">
            <Flex gap={3} align="baseline">
              <h1 className="text-xl font-semibold text-gray-900">
                Modules & Cursus
              </h1>
              <span className="text-sm text-gray-500">
                Programmes de formation et modules pedagogiques
              </span>
            </Flex>
            <TabList value={activeTab} onChange={setActiveTab}>
              <TabItem value="cursus" icon={FolderTree}>
                Cursus
              </TabItem>
              <TabItem value="modules" icon={BookOpen}>
                Modules
              </TabItem>
            </TabList>
          </Flex>
        </div>

        {/* Dataset content */}
        <div className="flex-1 min-h-0">
          {activeTab === 'cursus' ? (
            <Dataset configId="cursus" embedded />
          ) : (
            <Dataset configId="modules" embedded />
          )}
        </div>
      </div>
    </Page>
  );
}
