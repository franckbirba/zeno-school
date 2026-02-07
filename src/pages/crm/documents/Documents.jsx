import React, { useState, useEffect } from 'react';
import { useCrmStore } from '../../../store/crmStore';
import useNavigationStore from '../../../store/navigationStore';
import {
  FileText, FileSignature, Plus, RefreshCw, Calendar,
  Clock, CheckCircle, Send, Users, Edit,
  Trash2, History, AlertCircle, Eye, ChevronRight,
  GitBranch, Zap, Pencil, FileCheck, X
} from 'lucide-react';
import { SendContractModal, ContractsTracker } from '../../admissions/pipeline/components';
import {
  Page,
  PageHeader,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  EmptyState,
  LoadingSpinner,
  Tabs,
  Tab,
  TabPanel,
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Card,
  CardContent,
  ContentGrid,
  LabelValue,
  Badge,
  Button,
  IconButton,
  DataList,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Divider,
  Center,
  ActionBar,
  InfoRow,
  Description,
  Title,
  Muted,
} from '../../../components/ui';

export default function Documents() {
  const {
    templates,
    documents,
    syncTemplates,
    syncDocumentsFromDocuSeal,
    sendDocument,
    updateTemplate,
  } = useCrmStore();

  const { navigateTo } = useNavigationStore();

  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState('templates');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showContactSelect, setShowContactSelect] = useState(false);
  const [templateToSend, setTemplateToSend] = useState(null);
  const [prefillCandidate, setPrefillCandidate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    handleSyncTemplates();
  }, []);

  const handleSyncTemplates = async () => {
    setSyncing(true);
    try {
      const count = await syncTemplates();
      console.log(`${count} templates synchronises depuis DocuSeal`);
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
      {/* Header */}
      <PageHeader
        title="Gestion des Documents"
        subtitle="Templates DocuSeal, versionnement et automatisation des envois"
        actions={
          <Inline gap={3}>
            {syncing && (
              <Inline gap={2} className="px-4 py-2 bg-primary-500/10 text-primary-600 rounded-xl">
                <LoadingSpinner size="sm" />
                <span className="text-sm font-medium">Synchronisation...</span>
              </Inline>
            )}
            <Button
              variant="primary"
              icon={RefreshCw}
              onClick={handleSyncTemplates}
              disabled={syncing}
            >
              Sync DocuSeal
            </Button>
          </Inline>
        }
      />

      {/* Stats */}
      <StatsGrid columns={4}>
        <StatCard
          icon={FileSignature}
          label="Templates Totaux"
          value={stats.totalTemplates}
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Templates Actifs"
          value={stats.activeTemplates}
          color="green"
        />
        <StatCard
          icon={Zap}
          label="Process Automatises"
          value={stats.automatedProcesses}
          color="purple"
        />
        <StatCard
          icon={Send}
          label="Documents Envoyes"
          value={stats.documentsSent}
          color="blue"
        />
      </StatsGrid>

      {/* Tabs Section */}
      <Card bordered className="bg-gray-50">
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
                onSelectTemplate={(t) => {
                  setSelectedTemplate(t);
                  setShowConfigModal(true);
                }}
                onEditTemplate={handleEditTemplate}
                onSendContract={(template) => {
                  setTemplateToSend(template);
                  setShowSendModal(true);
                }}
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

      {/* Template Config Modal */}
      {showConfigModal && selectedTemplate && (
        <TemplateConfigModal
          template={selectedTemplate}
          onClose={() => {
            setShowConfigModal(false);
            setSelectedTemplate(null);
          }}
          onSave={(config) => {
            updateTemplate(selectedTemplate.id || selectedTemplate.docusealId, config);
            console.log('[Documents] Template config saved:', config);
            setShowConfigModal(false);
            setSelectedTemplate(null);
          }}
        />
      )}

      {/* Contact Selection Modal */}
      {showContactSelect && templateToSend && (
        <ContactSelectModal
          isOpen={showContactSelect}
          templateName={templateToSend.name}
          onClose={() => {
            setShowContactSelect(false);
            setTemplateToSend(null);
          }}
          onSelect={(contact) => {
            setPrefillCandidate(contact);
            setShowContactSelect(false);
            setShowSendModal(true);
          }}
          onSkip={() => {
            setPrefillCandidate(null);
            setShowContactSelect(false);
            setShowSendModal(true);
          }}
        />
      )}

      {/* Send Contract Modal */}
      {showSendModal && templateToSend && (
        <SendContractModal
          isOpen={showSendModal}
          template={{
            ...templateToSend,
            id: templateToSend.docusealId || templateToSend.id,
          }}
          prefillData={prefillCandidate ? { candidate: prefillCandidate } : undefined}
          onClose={() => {
            setShowSendModal(false);
            setTemplateToSend(null);
            setPrefillCandidate(null);
          }}
          onSuccess={() => {
            setShowSendModal(false);
            setTemplateToSend(null);
            setPrefillCandidate(null);
            setActiveTab('contracts');
          }}
        />
      )}
    </Page>
  );
}

// ===== COMPONENTS =====

function TemplatesTab({ templates, searchQuery, setSearchQuery, filterCategory, setFilterCategory, onSelectTemplate, onEditTemplate, onSendContract }) {
  const categoryOptions = [
    { value: 'all', label: 'Toutes categories' },
    { value: 'contract', label: 'Contrats' },
    { value: 'convention', label: 'Conventions' },
    { value: 'invoice', label: 'Factures' },
    { value: 'certificate', label: 'Certificats' },
    { value: 'other', label: 'Autres' },
  ];

  return (
    <Stack gap={4}>
      {/* Search & Filter */}
      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher un template..."
      >
        <FilterSelect
          value={filterCategory}
          onChange={setFilterCategory}
          options={categoryOptions}
          className="min-w-[180px]"
        />
      </FilterBar>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <EmptyState
          icon={FileSignature}
          title="Aucun template disponible"
          description="Synchronisez depuis DocuSeal pour commencer"
        />
      ) : (
        <Grid columns={3} gap={4}>
          {templates.map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              onClick={() => onSelectTemplate(template)}
              onEdit={() => onEditTemplate(template)}
              onSend={() => onSendContract(template)}
            />
          ))}
        </Grid>
      )}
    </Stack>
  );
}

function TemplateCard({ template, onClick, onEdit, onSend }) {
  const getCategoryColor = (category) => {
    switch (category) {
      case 'contract': return 'info';
      case 'convention': return 'purple';
      case 'invoice': return 'success';
      default: return 'default';
    }
  };

  return (
    <Card bordered hover onClick={onClick} className="p-4">
      <Stack gap={3}>
        {/* Header */}
        <Flex justify="between" align="start">
          <Flex gap={3} align="start" className="flex-1 min-w-0">
            <Center className="w-10 h-10 bg-primary-500/10 rounded-xl flex-shrink-0">
              <FileSignature size={14} strokeWidth={1.5} className="text-primary-600" />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Title className="truncate">{template.name}</Title>
              <Muted className="font-mono">ID: {template.docusealId || template.id}</Muted>
            </Stack>
          </Flex>
          <Inline gap={1} className="flex-shrink-0">
            <IconButton
              icon={Send}
              variant="primary"
              size="sm"
              onClick={(e) => { e.stopPropagation(); onSend(); }}
              title="Envoyer ce contrat"
            />
            <IconButton
              icon={Pencil}
              variant="primary"
              size="sm"
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              title="Modifier le template"
            />
            <IconButton
              icon={ChevronRight}
              variant="ghost"
              size="sm"
              onClick={onClick}
            />
          </Inline>
        </Flex>

        {/* Category & Version */}
        <Inline gap={2}>
          <Badge variant={getCategoryColor(template.category)} dot>
            {template.category || 'Non categorise'}
          </Badge>
          {template.version && (
            <Badge variant="default">
              <Inline gap={1}>
                <GitBranch size={12} strokeWidth={1.5} />
                v{template.version}
              </Inline>
            </Badge>
          )}
        </Inline>

        {/* Fields Info */}
        {template.fields && template.fields.length > 0 && (
          <Stack gap={2}>
            <Muted className="font-medium">Champs personnalisables:</Muted>
            <Inline gap={1} wrap>
              {template.fields.map((field, idx) => (
                <Badge key={idx} variant="info" className="bg-indigo-500/10">
                  {field.name || field.label || `Champ ${idx + 1}`}
                </Badge>
              ))}
            </Inline>
          </Stack>
        )}

        {/* Submitters/Signataires */}
        {template.submitters && template.submitters.length > 0 && (
          <Stack gap={2}>
            <Muted className="font-medium">Signataires requis:</Muted>
            <Inline gap={1} wrap>
              {template.submitters.map((submitter, idx) => (
                <Badge key={idx} variant="info" className="bg-blue-500/10">
                  {submitter.name || submitter.role || 'Signataire'}
                </Badge>
              ))}
            </Inline>
          </Stack>
        )}

        {/* Automation Badge */}
        {template.automation && (
          <>
            <Divider />
            <Inline gap={2}>
              <Zap size={14} strokeWidth={1.5} className="text-violet-600" />
              <Badge variant="purple">Process automatise</Badge>
            </Inline>
          </>
        )}

        {/* Created Date */}
        <Divider />
        <InfoRow icon={Calendar}>
          Cree le {new Date(template.createdAt).toLocaleDateString('fr-FR')}
        </InfoRow>
      </Stack>
    </Card>
  );
}

function AutomationTab({ templates }) {
  const [selectedProcess, setSelectedProcess] = useState('admission');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [selectingForIndex, setSelectingForIndex] = useState(null);
  const [processTemplates, setProcessTemplates] = useState({
    admission: {},
    enrollment: {},
    payment: {},
  });
  const [customDocuments, setCustomDocuments] = useState({
    admission: [],
    enrollment: [],
    payment: [],
  });

  const automationProcesses = [
    {
      id: 'admission',
      name: 'Pipeline d\'Admission',
      description: 'Envoi automatique du contrat et infos de paiement apres validation des tests et entretiens',
      icon: Users,
      color: 'blue',
      triggers: ['Tests valides', 'Entretiens valides'],
      recipients: ['Etudiant', 'Parents'],
      documents: ['Contrat de scolarite', 'Informations de paiement 1ere tranche'],
      autoSignSchool: true,
    },
    {
      id: 'enrollment',
      name: 'Inscription Confirmee',
      description: 'Documents de bienvenue et reglement interieur',
      icon: CheckCircle,
      color: 'green',
      triggers: ['Premiere tranche payee', 'Contrat signe'],
      recipients: ['Etudiant'],
      documents: ['Reglement interieur', 'Guide etudiant'],
      autoSignSchool: true,
    },
    {
      id: 'payment',
      name: 'Relances de Paiement',
      description: 'Rappels automatiques des echeances',
      icon: AlertCircle,
      color: 'amber',
      triggers: ['7 jours avant echeance', 'Echeance depassee'],
      recipients: ['Etudiant', 'Parents'],
      documents: ['Rappel de paiement'],
      autoSignSchool: false,
    },
  ];

  const currentProcess = automationProcesses.find(p => p.id === selectedProcess);

  const handleSelectTemplate = (template) => {
    setProcessTemplates(prev => ({
      ...prev,
      [selectedProcess]: {
        ...prev[selectedProcess],
        [selectingForIndex]: template
      }
    }));
    setShowTemplateModal(false);
    setSelectingForIndex(null);
  };

  const handleAddDocument = (documentName) => {
    setCustomDocuments(prev => ({
      ...prev,
      [selectedProcess]: [...prev[selectedProcess], documentName]
    }));
    setShowAddDocModal(false);
  };

  const handleRemoveDocument = (index) => {
    setCustomDocuments(prev => ({
      ...prev,
      [selectedProcess]: prev[selectedProcess].filter((_, i) => i !== index)
    }));
    setProcessTemplates(prev => {
      const newTemplates = { ...prev[selectedProcess] };
      delete newTemplates[currentProcess.documents.length + index];
      return {
        ...prev,
        [selectedProcess]: newTemplates
      };
    });
  };

  const getProcessColor = (color) => {
    switch (color) {
      case 'blue': return 'bg-blue-500/10 text-blue-600';
      case 'green': return 'bg-green-500/10 text-green-600';
      case 'amber': return 'bg-amber-500/10 text-amber-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <Stack gap={6}>
      {/* Process Selection */}
      <Grid columns={3} gap={4}>
        {automationProcesses.map(process => {
          const Icon = process.icon;
          const isActive = selectedProcess === process.id;
          return (
            <Card
              key={process.id}
              bordered
              hover
              onClick={() => setSelectedProcess(process.id)}
              className={`p-4 ${isActive ? 'ring-2 ring-primary-500 bg-primary-500/10' : 'bg-white'}`}
            >
              <Flex gap={3} align="start">
                <Center className={`w-10 h-10 rounded-xl ${getProcessColor(process.color)}`}>
                  <Icon size={14} strokeWidth={1.5} />
                </Center>
                <Stack gap={1} className="flex-1">
                  <Title>{process.name}</Title>
                  <Description>{process.description}</Description>
                </Stack>
              </Flex>
            </Card>
          );
        })}
      </Grid>

      {/* Process Configuration */}
      {currentProcess && (
        <Card bordered className="bg-white p-6">
          <Stack gap={6}>
            <Title className="text-base">{currentProcess.name}</Title>

            {/* Triggers */}
            <Stack gap={3}>
              <FormField label="Declencheurs">
                <Stack gap={2}>
                  {currentProcess.triggers.map((trigger, idx) => (
                    <Card key={idx} className="bg-gray-50 p-3 rounded-xl">
                      <Inline gap={3}>
                        <CheckCircle size={14} strokeWidth={1.5} className="text-green-600" />
                        <span className="text-sm text-gray-900">{trigger}</span>
                      </Inline>
                    </Card>
                  ))}
                </Stack>
              </FormField>
            </Stack>

            {/* Documents */}
            <Stack gap={3}>
              <FormField label="Documents a envoyer">
                <Stack gap={2}>
                  {/* Default documents */}
                  {currentProcess.documents.map((doc, idx) => {
                    const selectedTemplate = processTemplates[selectedProcess]?.[idx];
                    return (
                      <Card
                        key={`default-${idx}`}
                        className={`p-4 rounded-xl ${selectedTemplate ? 'bg-green-500/10' : 'bg-gray-50'}`}
                      >
                        <Flex justify="between" align="center">
                          <Flex gap={3} align="start" className="flex-1 min-w-0">
                            <FileText size={14} strokeWidth={1.5} className={selectedTemplate ? 'text-green-600' : 'text-gray-400'} />
                            <Stack gap={1} className="flex-1 min-w-0">
                              <Title>{doc}</Title>
                              {selectedTemplate ? (
                                <Stack gap={1}>
                                  <Inline gap={2}>
                                    <Badge variant="success" className="truncate">
                                      {selectedTemplate.name}
                                    </Badge>
                                    {selectedTemplate.version && (
                                      <Badge variant="success">v{selectedTemplate.version}</Badge>
                                    )}
                                  </Inline>
                                  {selectedTemplate.submitters && selectedTemplate.submitters.length > 0 && (
                                    <Inline gap={1} wrap>
                                      <Muted>Destinataires:</Muted>
                                      {selectedTemplate.submitters.map((submitter, sIdx) => (
                                        <Badge key={sIdx} variant="info" className="bg-blue-500/10">
                                          {submitter.name || submitter.role || 'Signataire'}
                                        </Badge>
                                      ))}
                                    </Inline>
                                  )}
                                </Stack>
                              ) : (
                                <Muted>Template a configurer</Muted>
                              )}
                            </Stack>
                          </Flex>
                          <Button
                            variant={selectedTemplate ? 'secondary' : 'primary'}
                            size="sm"
                            onClick={() => {
                              setSelectingForIndex(idx);
                              setShowTemplateModal(true);
                            }}
                          >
                            {selectedTemplate ? 'Modifier' : 'Selectionner'}
                          </Button>
                        </Flex>
                      </Card>
                    );
                  })}

                  {/* Custom documents */}
                  {customDocuments[selectedProcess]?.map((doc, idx) => {
                    const templateIndex = currentProcess.documents.length + idx;
                    const selectedTemplate = processTemplates[selectedProcess]?.[templateIndex];
                    return (
                      <Card
                        key={`custom-${idx}`}
                        className={`p-4 rounded-xl ${selectedTemplate ? 'bg-green-500/10' : 'bg-gray-50'}`}
                      >
                        <Flex justify="between" align="center">
                          <Flex gap={3} align="start" className="flex-1 min-w-0">
                            <FileText size={14} strokeWidth={1.5} className={selectedTemplate ? 'text-green-600' : 'text-gray-400'} />
                            <Stack gap={1} className="flex-1 min-w-0">
                              <Inline gap={2}>
                                <Title>{doc}</Title>
                                <Badge variant="info">Personnalise</Badge>
                              </Inline>
                              {selectedTemplate ? (
                                <Inline gap={2}>
                                  <Badge variant="success" className="truncate">
                                    {selectedTemplate.name}
                                  </Badge>
                                  {selectedTemplate.version && (
                                    <Badge variant="success">v{selectedTemplate.version}</Badge>
                                  )}
                                </Inline>
                              ) : (
                                <Muted>Template a configurer</Muted>
                              )}
                            </Stack>
                          </Flex>
                          <Inline gap={2}>
                            <Button
                              variant={selectedTemplate ? 'secondary' : 'primary'}
                              size="sm"
                              onClick={() => {
                                setSelectingForIndex(templateIndex);
                                setShowTemplateModal(true);
                              }}
                            >
                              {selectedTemplate ? 'Modifier' : 'Selectionner'}
                            </Button>
                            <IconButton
                              icon={Trash2}
                              variant="danger"
                              size="sm"
                              onClick={() => handleRemoveDocument(idx)}
                              title="Supprimer"
                            />
                          </Inline>
                        </Flex>
                      </Card>
                    );
                  })}

                  <Button
                    variant="secondary"
                    icon={Plus}
                    onClick={() => setShowAddDocModal(true)}
                    className="w-full justify-center bg-gray-100 hover:bg-gray-200"
                  >
                    Ajouter un document
                  </Button>
                </Stack>
              </FormField>
            </Stack>

            {/* Auto-signature */}
            <Card className="p-4 bg-violet-500/10 rounded-2xl">
              <Flex gap={3} align="start">
                <Checkbox checked={currentProcess.autoSignSchool} readOnly />
                <Stack gap={1} className="flex-1">
                  <Title>Signature automatique de l'ecole</Title>
                  <Description>
                    Les documents seront automatiquement signes au nom de l'ecole.
                    Seuls l'etudiant et ses parents devront signer.
                  </Description>
                </Stack>
              </Flex>
            </Card>

            {/* Actions */}
            <ActionBar align="between" className="pt-4">
              <Button variant="secondary">Test</Button>
              <Button variant="primary-solid" className="flex-1 ml-3">
                Activer l'Automatisation
              </Button>
            </ActionBar>
          </Stack>
        </Card>
      )}

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <TemplateSelectionModal
          templates={templates}
          onSelect={handleSelectTemplate}
          onClose={() => {
            setShowTemplateModal(false);
            setSelectingForIndex(null);
          }}
        />
      )}

      {/* Add Document Modal */}
      {showAddDocModal && (
        <AddDocumentModal
          onAdd={handleAddDocument}
          onClose={() => setShowAddDocModal(false)}
        />
      )}
    </Stack>
  );
}

function AddDocumentModal({ onAdd, onClose }) {
  const [documentName, setDocumentName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (documentName.trim()) {
      onAdd(documentName.trim());
      setDocumentName('');
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Ajouter un Document"
      size="sm"
      footer={
        <ActionBar>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>Ajouter</Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Nom du document">
            <Input
              type="text"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="Ex: Attestation de scolarite, Certificat medical..."
              autoFocus
              required
            />
            <Muted className="mt-2 block">
              Ce document sera ajoute a ce processus d'automatisation
            </Muted>
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

function TemplateSelectionModal({ templates, onSelect, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTemplates = templates.filter(t =>
    searchQuery === '' || t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryColor = (category) => {
    switch (category) {
      case 'contract': return 'info';
      case 'convention': return 'purple';
      case 'invoice': return 'success';
      default: return 'default';
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Selectionner un Template"
      size="lg"
      footer={
        <Button variant="primary" onClick={onClose}>Annuler</Button>
      }
    >
      <Stack gap={4}>
        {/* Search */}
        <FilterBar
          search={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Rechercher un template..."
        />

        {/* Templates List */}
        {filteredTemplates.length === 0 ? (
          <EmptyState
            icon={FileSignature}
            title="Aucun template trouve"
          />
        ) : (
          <DataList
            data={filteredTemplates}
            renderItem={(template) => (
              <Card
                key={template.id}
                hover
                onClick={() => onSelect(template)}
                className="p-4"
              >
                <Flex justify="between" align="start">
                  <Flex gap={3} align="start" className="flex-1 min-w-0">
                    <Center className="w-10 h-10 bg-primary-500/10 rounded-xl flex-shrink-0">
                      <FileSignature size={14} strokeWidth={1.5} className="text-primary-600" />
                    </Center>
                    <Stack gap={2} className="flex-1 min-w-0">
                      <Title className="truncate">{template.name}</Title>
                      <Inline gap={2}>
                        <Muted className="font-mono">ID: {template.docusealId || template.id}</Muted>
                        {template.version && (
                          <Badge variant="default">
                            <Inline gap={1}>
                              <GitBranch size={12} strokeWidth={1.5} />
                              v{template.version}
                            </Inline>
                          </Badge>
                        )}
                        {template.category && (
                          <Badge variant={getCategoryColor(template.category)} dot>
                            {template.category}
                          </Badge>
                        )}
                      </Inline>
                      {template.fields && template.fields.length > 0 && (
                        <Stack gap={1}>
                          <Muted className="font-medium">Champs:</Muted>
                          <Inline gap={1} wrap>
                            {template.fields.map((field, idx) => (
                              <Badge key={idx} variant="info" className="bg-indigo-500/10">
                                {field.name || field.label || `Champ ${idx + 1}`}
                              </Badge>
                            ))}
                          </Inline>
                        </Stack>
                      )}
                      {template.submitters && template.submitters.length > 0 && (
                        <Stack gap={1}>
                          <Muted className="font-medium">Signataires:</Muted>
                          <Inline gap={1} wrap>
                            {template.submitters.map((submitter, idx) => (
                              <Badge key={idx} variant="info" className="bg-blue-500/10">
                                {submitter.name || submitter.role || 'Signataire'}
                              </Badge>
                            ))}
                          </Inline>
                        </Stack>
                      )}
                    </Stack>
                  </Flex>
                  <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400 flex-shrink-0" />
                </Flex>
              </Card>
            )}
            pageSize={10}
            emptyMessage="Aucun template trouve"
            emptyIcon={FileSignature}
          />
        )}
      </Stack>
    </Modal>
  );
}

function HistoryTab({ documents }) {
  const getStatusVariant = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'signed': return 'warning';
      case 'viewed': return 'purple';
      default: return 'info';
    }
  };

  return (
    <Stack gap={4}>
      {documents.length === 0 ? (
        <EmptyState
          icon={History}
          title="Aucun document envoye"
        />
      ) : (
        <DataList
          data={documents.slice(0, 20)}
          renderItem={(doc) => (
            <Card key={doc.id} hover className="p-4">
              <Flex justify="between" align="center">
                <Flex gap={4} align="center">
                  <Center className="w-10 h-10 bg-blue-500/10 rounded-xl">
                    <FileText size={14} strokeWidth={1.5} className="text-blue-600" />
                  </Center>
                  <Stack gap={1}>
                    <Title>{doc.templateName}</Title>
                    <Muted>
                      {new Date(doc.sentAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Muted>
                  </Stack>
                </Flex>
                <Badge variant={getStatusVariant(doc.status)} dot>
                  {doc.status}
                </Badge>
              </Flex>
            </Card>
          )}
          pageSize={20}
          emptyMessage="Aucun document envoye"
          emptyIcon={History}
        />
      )}
    </Stack>
  );
}

function TemplateConfigModal({ template, onClose, onSave }) {
  const [config, setConfig] = useState({
    category: template.category || 'other',
    version: template.version || '1.0',
    isActive: template.isActive !== false,
    notes: template.notes || '',
    automation: template.automation || null,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(config);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Configuration du Template"
      size="lg"
      footer={
        <ActionBar>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>Enregistrer</Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {/* Template Info */}
          <Card className="bg-gray-50 p-4 rounded-2xl">
            <Stack gap={1}>
              <Title>{template.name}</Title>
              <Muted>DocuSeal ID: {template.docusealId || template.id}</Muted>
            </Stack>
          </Card>

          {/* Category */}
          <FormField label="Categorie">
            <Select
              value={config.category}
              onChange={(e) => setConfig({ ...config, category: e.target.value })}
              fullWidth
            >
              <option value="contract">Contrat</option>
              <option value="convention">Convention</option>
              <option value="invoice">Facture</option>
              <option value="certificate">Certificat</option>
              <option value="other">Autre</option>
            </Select>
          </FormField>

          {/* Version */}
          <FormField label="Version">
            <Input
              type="text"
              value={config.version}
              onChange={(e) => setConfig({ ...config, version: e.target.value })}
              placeholder="1.0"
            />
          </FormField>

          {/* Active Status */}
          <Card className="bg-gray-50 p-4 rounded-2xl">
            <Flex gap={3} align="center">
              <Checkbox
                checked={config.isActive}
                onChange={(e) => setConfig({ ...config, isActive: e.target.checked })}
              />
              <Stack gap={1}>
                <Title>Template actif</Title>
                <Muted>Ce template peut etre utilise dans les process</Muted>
              </Stack>
            </Flex>
          </Card>

          {/* Notes */}
          <FormField label="Notes / Avenant">
            <Textarea
              value={config.notes}
              onChange={(e) => setConfig({ ...config, notes: e.target.value })}
              rows={3}
              placeholder="Notes sur cette version, avenants, changements..."
            />
          </FormField>
        </Stack>
      </form>
    </Modal>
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
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
          });
          const data = await response.json();
          if (data.contacts) {
            setContacts(data.contacts);
          }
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Selectionner un contact"
      subtitle={`Pour pre-remplir les champs du contrat "${templateName}"`}
      size="lg"
      footer={
        <ActionBar align="between" className="w-full">
          <Button variant="primary" onClick={onSkip}>
            Continuer sans pre-remplissage
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
        </ActionBar>
      }
    >
      <Stack gap={4}>
        {/* Search */}
        <FilterBar
          search={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Rechercher par nom ou email..."
        />

        {/* Contacts List */}
        {loading ? (
          <Center className="py-8">
            <LoadingSpinner size="md" />
          </Center>
        ) : filteredContacts.length === 0 ? (
          <EmptyState
            icon={Users}
            title={searchQuery ? 'Aucun contact trouve' : 'Aucun contact disponible'}
            className="py-8"
          />
        ) : (
          <DataList
            data={filteredContacts.slice(0, 20)}
            renderItem={(contact) => (
              <Card
                key={contact._id}
                hover
                onClick={() => onSelect(contact)}
                className="p-4"
              >
                <Flex gap={3} align="center">
                  <Center className="w-10 h-10 bg-primary-500/10 rounded-xl text-primary-600 font-semibold">
                    {(contact.firstName?.[0] || '?').toUpperCase()}
                  </Center>
                  <Stack gap={1} className="flex-1 min-w-0">
                    <Title>{contact.firstName} {contact.lastName}</Title>
                    <Muted className="truncate">{contact.email}</Muted>
                  </Stack>
                  {contact.stage && (
                    <Badge variant="default">{contact.stage}</Badge>
                  )}
                  <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                </Flex>
              </Card>
            )}
            pageSize={20}
            emptyMessage="Aucun contact disponible"
            emptyIcon={Users}
          />
        )}
        {filteredContacts.length > 20 && (
          <Center>
            <Muted>
              +{filteredContacts.length - 20} autres contacts (affinez votre recherche)
            </Muted>
          </Center>
        )}
      </Stack>
    </Modal>
  );
}
