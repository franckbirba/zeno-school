import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLTab } from '../../../hooks';
import { Dataset } from '../../../components/dataset';
import { useCrmStore } from '../../../store/crmStore';
import useNavigationStore from '../../../store/navigationStore';
import {
  Page,
  Flex,
  TabList,
  TabItem,
  Heading,
  Muted,
  useToast,
  Button,
} from '../../../components/ui';
import { FileSignature, Send, History, RefreshCw } from 'lucide-react';

/**
 * DocumentsDataset - Documents page with tabs for Templates and Sent Documents
 */
export default function DocumentsDataset() {
  const navigate = useNavigate();
  const { navigateTo: navWithParams } = useNavigationStore();
  const [activeTab, setActiveTab] = useURLTab('templates');
  const { syncTemplates, syncDocumentsFromDocuSeal } = useCrmStore();
  const { showToast } = useToast();
  const [syncing, setSyncing] = React.useState(false);

  const handleSync = useCallback(async () => {
    setSyncing(true);
    try {
      await syncTemplates();
      await syncDocumentsFromDocuSeal();
      showToast?.('Synchronisation réussie', 'success');
    } catch (error) {
      showToast?.('Erreur lors de la synchronisation', 'error');
      console.error('Sync error:', error);
    } finally {
      setSyncing(false);
    }
  }, [syncTemplates, syncDocumentsFromDocuSeal, showToast]);

  // Custom action handler for templates
  const handleTemplateAction = useCallback((action, payload) => {
    if (action === 'syncTemplates') {
      handleSync();
    } else if (action === 'openDetail' && payload) {
      const templateId = payload.docusealId || payload.id;
      navWithParams('template-builder', { templateId, template: payload });
      navigate('/template-builder');
    }
  }, [handleSync, navWithParams, navigate]);

  return (
    <Page fillHeight>
      <div className="flex flex-col h-full gap-4">
        {/* Header with title and tabs */}
        <div className="flex-shrink-0">
          <Flex justify="between" align="center">
            <Flex gap={3} align="baseline">
              <Heading level={1}>
                Gestion des Documents
              </Heading>
              <Muted className="text-sm">
                Templates DocuSeal et documents envoyés
              </Muted>
            </Flex>

            <Flex gap={3} align="center">
              <Button
                variant="outline"
                icon={RefreshCw}
                onClick={handleSync}
                disabled={syncing}
                loading={syncing}
              >
                Sync DocuSeal
              </Button>

              <TabList value={activeTab} onChange={setActiveTab}>
                <TabItem value="templates" icon={FileSignature}>
                  Templates
                </TabItem>
                <TabItem value="sent" icon={Send}>
                  Envoyés
                </TabItem>
              </TabList>
            </Flex>
          </Flex>
        </div>

        {/* Dataset content */}
        <div className="flex-1 min-h-0">
          {activeTab === 'templates' ? (
            <Dataset configId="documentTemplates" embedded onAction={handleTemplateAction} />
          ) : (
            <Dataset configId="sentDocuments" embedded />
          )}
        </div>
      </div>
    </Page>
  );
}
