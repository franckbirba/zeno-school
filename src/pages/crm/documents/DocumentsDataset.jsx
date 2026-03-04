import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLTab } from '../../../hooks';
import { Dataset } from '../../../components/dataset';
import { useCrmStore } from '../../../store/crmStore';
import useNavigationStore from '../../../store/navigationStore';
import {
  Page,
  PageHeader,
  TabList,
  TabItem,
  Button,
  Inline,
  Toast,
  useToast,
} from '../../../components/ui';
import { FileSignature, Send, RefreshCw } from 'lucide-react';

export default function DocumentsDataset() {
  const navigate = useNavigate();
  const { navigateTo: navWithParams } = useNavigationStore();
  const [activeTab, setActiveTab] = useURLTab('templates');
  const syncTemplates = useCrmStore(s => s.syncTemplates);
  const syncDocumentsFromDocuSeal = useCrmStore(s => s.syncDocumentsFromDocuSeal);
  const { showToast, toastProps } = useToast();
  const [syncing, setSyncing] = useState(false);

  const handleSync = useCallback(async () => {
    setSyncing(true);
    try {
      await syncTemplates();
      await syncDocumentsFromDocuSeal();
      showToast('Synchronisation reussie', 'success');
    } catch {
      showToast('Erreur lors de la synchronisation', 'error');
    } finally {
      setSyncing(false);
    }
  }, [syncTemplates, syncDocumentsFromDocuSeal, showToast]);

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
    <Page>
      <PageHeader
        title="Gestion des Documents"
        subtitle="Templates DocuSeal et documents envoyes"
        actions={
          <Inline gap={3}>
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
              <TabItem value="templates" icon={FileSignature}>Templates</TabItem>
              <TabItem value="sent" icon={Send}>Envoyes</TabItem>
            </TabList>
          </Inline>
        }
      />

      {activeTab === 'templates' ? (
        <Dataset configId="documentTemplates" embedded onAction={handleTemplateAction} />
      ) : (
        <Dataset configId="sentDocuments" embedded />
      )}

      <Toast {...toastProps} />
    </Page>
  );
}
