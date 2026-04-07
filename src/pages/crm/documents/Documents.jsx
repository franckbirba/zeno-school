import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCrmStore } from '../../../store/crmStore';
import useNavigationStore from '../../../store/navigationStore';
import {
  FileSignature, RefreshCw, CheckCircle, Send,
  Users, Zap, FileCheck, History, ChevronRight,
} from 'lucide-react';
import { useURLTab, useURLSearch, useURLFilter } from '../../../hooks/useURLState';
import { SendContractModal, ContractsTracker } from '../../admissions/pipeline/components';
import {
  Page, PageHeader, StatCard, StatsGrid,
  LoadingSpinner, Tabs, Tab, TabPanel,
  Modal, Stack, Flex, Inline,
  Card, CardContent, Center,
  Badge, Button, DataList, ActionBar,
  FilterBar, EmptyState,
  Title, Muted, Strong,
} from '../../../components/ui';
import { TemplatesTab, AutomationTab, HistoryTab } from './DocumentsTabs';

export default function Documents() {
  const {
    templates, documents,
    syncTemplates, syncDocumentsFromDocuSeal,
    sendDocument,
  } = useCrmStore();

  const { navigateTo } = useNavigationStore();
  const navigate = useNavigate();

  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useURLTab('templates');
  const [showSendModal, setShowSendModal] = useState(false);
  const [showContactSelect, setShowContactSelect] = useState(false);
  const [templateToSend, setTemplateToSend] = useState(null);
  const [prefillCandidate, setPrefillCandidate] = useState(null);
  const [searchQuery, setSearchQuery] = useURLSearch();
  const [filterCategory, setFilterCategory] = useURLFilter('category', 'all');

  useEffect(() => {
    handleSyncTemplates();
  }, []);

  const handleSyncTemplates = async () => {
    setSyncing(true);
    try {
      await syncTemplates();
    } catch (error) {
      console.error('Erreur de synchronisation:', error);
    } finally {
      setSyncing(false);
    }
  };

  const handleEditTemplate = (template) => {
    const templateId = template.docusealId || template.id;
    navigateTo('template-builder', { templateId, template });
  };

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = searchQuery === '' ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    totalTemplates: templates.length,
    activeTemplates: templates.filter(t => t.isActive !== false).length,
    automatedProcesses: templates.filter(t => t.automation).length,
    documentsSent: documents.length,
  };

  return (
    <Page>
      <PageHeader
        title="Gestion des Documents"
        subtitle="Templates DocuSeal, versionnement et automatisation des envois"
        actions={
          <Inline gap={3}>
            {syncing && (
              <Inline gap={2} className="px-4 py-2 bg-primary-500/10 text-primary-600 rounded-xl">
                <LoadingSpinner size="sm" />
                <Strong className="text-sm">Synchronisation...</Strong>
              </Inline>
            )}
            <Button variant="primary" icon={RefreshCw} onClick={handleSyncTemplates} disabled={syncing}>
              Sync DocuSeal
            </Button>
          </Inline>
        }
      />

      <StatsGrid columns={4}>
        <StatCard icon={FileSignature} label="Templates Totaux" value={stats.totalTemplates} color="blue" />
        <StatCard icon={CheckCircle} label="Templates Actifs" value={stats.activeTemplates} color="green" />
        <StatCard icon={Zap} label="Process Automatises" value={stats.automatedProcesses} color="purple" />
        <StatCard icon={Send} label="Documents Envoyes" value={stats.documentsSent} color="blue" />
      </StatsGrid>

      <Card className="bg-gray-50">
        <CardContent className="p-6">
          <Stack gap={4}>
            <Tabs value={activeTab} onChange={setActiveTab}>
              <Tab value="templates" icon={FileSignature}>Templates</Tab>
              <Tab value="contracts" icon={FileCheck}>Contrats</Tab>
              <Tab value="automation" icon={Zap}>Automatisation</Tab>
              <Tab value="history" icon={History}>Historique</Tab>
            </Tabs>

            <TabPanel value="templates" activeValue={activeTab}>
              <TemplatesTab
                templates={filteredTemplates}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                onSelectTemplate={(t) => navigate(`/documents/templates/${t.docusealId || t.id}/config`)}
                onEditTemplate={handleEditTemplate}
                onSendContract={(template) => { setTemplateToSend(template); setShowSendModal(true); }}
              />
            </TabPanel>

            <TabPanel value="contracts" activeValue={activeTab}>
              <ContractsTracker />
            </TabPanel>

            <TabPanel value="automation" activeValue={activeTab}>
              <AutomationTab templates={templates} />
            </TabPanel>

            <TabPanel value="history" activeValue={activeTab}>
              <HistoryTab documents={documents} />
            </TabPanel>
          </Stack>
        </CardContent>
      </Card>

      {showContactSelect && templateToSend && (
        <ContactSelectModal
          isOpen={showContactSelect}
          templateName={templateToSend.name}
          onClose={() => { setShowContactSelect(false); setTemplateToSend(null); }}
          onSelect={(contact) => { setPrefillCandidate(contact); setShowContactSelect(false); setShowSendModal(true); }}
          onSkip={() => { setPrefillCandidate(null); setShowContactSelect(false); setShowSendModal(true); }}
        />
      )}

      {showSendModal && templateToSend && (
        <SendContractModal
          isOpen={showSendModal}
          template={{ ...templateToSend, id: templateToSend.docusealId || templateToSend.id }}
          prefillData={prefillCandidate ? { candidate: prefillCandidate } : undefined}
          onClose={() => { setShowSendModal(false); setTemplateToSend(null); setPrefillCandidate(null); }}
          onSuccess={() => { setShowSendModal(false); setTemplateToSend(null); setPrefillCandidate(null); setActiveTab('contracts'); }}
        />
      )}
    </Page>
  );
}

function ContactSelectModal({ isOpen, templateName, onClose, onSelect, onSkip }) {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { contacts: crmContacts } = useCrmStore();

  useEffect(() => {
    if (crmContacts && crmContacts.length > 0) {
      setContacts(crmContacts);
      setLoading(false);
    } else {
      const loadContacts = async () => {
        try {
          const response = await fetch('/api/contacts?limit=100', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
          });
          const data = await response.json();
          if (data.contacts) setContacts(data.contacts);
        } catch (error) {
          console.error('Error loading contacts:', error);
        } finally {
          setLoading(false);
        }
      };
      loadContacts();
    }
  }, [crmContacts]);

  const filteredContacts = contacts.filter(c => {
    const fullName = `${c.firstName || ''} ${c.lastName || ''}`.toLowerCase();
    const email = (c.email || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return fullName.includes(query) || email.includes(query);
  });

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Selectionner un contact"
      subtitle={`Pour pre-remplir les champs du contrat "${templateName}"`} size="lg"
      footer={
        <ActionBar align="between" className="w-full">
          <Button variant="primary" onClick={onSkip}>Continuer sans pre-remplissage</Button>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
        </ActionBar>
      }
    >
      <Stack gap={4}>
        <FilterBar search={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Rechercher par nom ou email..." />

        {loading ? (
          <Center className="py-8"><LoadingSpinner size="md" /></Center>
        ) : filteredContacts.length === 0 ? (
          <EmptyState icon={Users} title={searchQuery ? 'Aucun contact trouve' : 'Aucun contact disponible'} className="py-8" />
        ) : (
          <DataList
            data={filteredContacts.slice(0, 20)}
            renderItem={(contact) => (
              <Card key={contact._id} hover onClick={() => onSelect(contact)} className="p-4">
                <Flex gap={3} align="center">
                  <Center className="w-10 h-10 bg-primary-500/10 rounded-xl text-primary-600 font-semibold">
                    {(contact.firstName?.[0] || '?').toUpperCase()}
                  </Center>
                  <Stack gap={1} className="flex-1 min-w-0">
                    <Title>{contact.firstName} {contact.lastName}</Title>
                    <Muted className="truncate">{contact.email}</Muted>
                  </Stack>
                  {contact.stage && <Badge variant="default">{contact.stage}</Badge>}
                  <ChevronRight size={18} strokeWidth={1.5} className="text-gray-400" />
                </Flex>
              </Card>
            )}
            pageSize={20} emptyMessage="Aucun contact disponible" emptyIcon={Users}
          />
        )}
        {filteredContacts.length > 20 && (
          <Center><Muted>+{filteredContacts.length - 20} autres contacts (affinez votre recherche)</Muted></Center>
        )}
      </Stack>
    </Modal>
  );
}
