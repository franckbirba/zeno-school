import React, { useState } from 'react';
import {
  FileText, FileSignature, Plus, Calendar,
  CheckCircle, Send, Users, AlertCircle,
  ChevronRight, GitBranch, Zap, Pencil, Trash2, History,
} from 'lucide-react';
import {
  EmptyState, FilterBar, FilterSelect,
  Modal, Stack, Flex, Inline, Grid, Card, CardContent, Center,
  LabelValue, Badge, Button, IconButton,
  DataList, FormField, Input, Checkbox, Divider, ActionBar,
  InfoRow, Description, Title, Muted, Text,
} from '../../../components/ui';

// --- Templates Tab ---

export function TemplatesTab({ templates, searchQuery, setSearchQuery, filterCategory, setFilterCategory, onSelectTemplate, onEditTemplate, onSendContract }) {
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
      <FilterBar search={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Rechercher un template...">
        <FilterSelect value={filterCategory} onChange={setFilterCategory} options={categoryOptions} className="min-w-[180px]" />
      </FilterBar>

      {templates.length === 0 ? (
        <EmptyState icon={FileSignature} title="Aucun template disponible" description="Synchronisez depuis DocuSeal pour commencer" />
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
    <Card hover onClick={onClick} className="p-4">
      <Stack gap={3}>
        <Flex justify="between" align="start">
          <Flex gap={3} align="start" className="flex-1 min-w-0">
            <Center className="w-10 h-10 bg-primary-500/10 rounded-xl flex-shrink-0">
              <FileSignature size={18} strokeWidth={1.5} className="text-primary-600" />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Title className="truncate">{template.name}</Title>
              <Muted className="font-mono">ID: {template.docusealId || template.id}</Muted>
            </Stack>
          </Flex>
          <Inline gap={1} className="flex-shrink-0">
            <IconButton icon={Send} variant="primary" size="sm" onClick={(e) => { e.stopPropagation(); onSend(); }} title="Envoyer ce contrat" />
            <IconButton icon={Pencil} variant="primary" size="sm" onClick={(e) => { e.stopPropagation(); onEdit(); }} title="Modifier le template" />
            <IconButton icon={ChevronRight} variant="ghost" size="sm" onClick={onClick} />
          </Inline>
        </Flex>

        <Inline gap={2}>
          <Badge variant={getCategoryColor(template.category)} dot>{template.category || 'Non categorise'}</Badge>
          {template.version && (
            <Badge variant="default"><Inline gap={1}><GitBranch size={16} strokeWidth={1.5} />v{template.version}</Inline></Badge>
          )}
        </Inline>

        {template.fields && template.fields.length > 0 && (
          <Stack gap={2}>
            <Muted className="font-medium">Champs personnalisables:</Muted>
            <Inline gap={1} wrap>
              {template.fields.map((field, idx) => (
                <Badge key={idx} variant="info" className="bg-indigo-500/10">{field.name || field.label || `Champ ${idx + 1}`}</Badge>
              ))}
            </Inline>
          </Stack>
        )}

        {template.submitters && template.submitters.length > 0 && (
          <Stack gap={2}>
            <Muted className="font-medium">Signataires requis:</Muted>
            <Inline gap={1} wrap>
              {template.submitters.map((submitter, idx) => (
                <Badge key={idx} variant="info" className="bg-blue-500/10">{submitter.name || submitter.role || 'Signataire'}</Badge>
              ))}
            </Inline>
          </Stack>
        )}

        {template.automation && (
          <>
            <Divider />
            <Inline gap={2}>
              <Zap size={18} strokeWidth={1.5} className="text-violet-600" />
              <Badge variant="purple">Process automatise</Badge>
            </Inline>
          </>
        )}

        <Divider />
        <InfoRow icon={Calendar}>Cree le {new Date(template.createdAt).toLocaleDateString('fr-FR')}</InfoRow>
      </Stack>
    </Card>
  );
}

// --- Automation Tab ---

export function AutomationTab({ templates }) {
  const [selectedProcess, setSelectedProcess] = useState('admission');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [selectingForIndex, setSelectingForIndex] = useState(null);
  const [processTemplates, setProcessTemplates] = useState({ admission: {}, enrollment: {}, payment: {} });
  const [customDocuments, setCustomDocuments] = useState({ admission: [], enrollment: [], payment: [] });

  const automationProcesses = [
    {
      id: 'admission', name: 'Pipeline d\'Admission',
      description: 'Envoi automatique du contrat et infos de paiement apres validation des tests et entretiens',
      icon: Users, color: 'blue',
      triggers: ['Tests valides', 'Entretiens valides'],
      recipients: ['Etudiant', 'Parents'],
      documents: ['Contrat de scolarite', 'Informations de paiement 1ere tranche'],
      autoSignSchool: true,
    },
    {
      id: 'enrollment', name: 'Inscription Confirmee',
      description: 'Documents de bienvenue et reglement interieur',
      icon: CheckCircle, color: 'green',
      triggers: ['Premiere tranche payee', 'Contrat signe'],
      recipients: ['Etudiant'],
      documents: ['Reglement interieur', 'Guide etudiant'],
      autoSignSchool: true,
    },
    {
      id: 'payment', name: 'Relances de Paiement',
      description: 'Rappels automatiques des echeances',
      icon: AlertCircle, color: 'amber',
      triggers: ['7 jours avant echeance', 'Echeance depassee'],
      recipients: ['Etudiant', 'Parents'],
      documents: ['Rappel de paiement'],
      autoSignSchool: false,
    },
  ];

  const currentProcess = automationProcesses.find(p => p.id === selectedProcess);

  const handleSelectTemplate = (template) => {
    setProcessTemplates(prev => ({ ...prev, [selectedProcess]: { ...prev[selectedProcess], [selectingForIndex]: template } }));
    setShowTemplateModal(false);
    setSelectingForIndex(null);
  };

  const handleAddDocument = (documentName) => {
    setCustomDocuments(prev => ({ ...prev, [selectedProcess]: [...prev[selectedProcess], documentName] }));
    setShowAddDocModal(false);
  };

  const handleRemoveDocument = (index) => {
    setCustomDocuments(prev => ({ ...prev, [selectedProcess]: prev[selectedProcess].filter((_, i) => i !== index) }));
    setProcessTemplates(prev => {
      const newTemplates = { ...prev[selectedProcess] };
      delete newTemplates[currentProcess.documents.length + index];
      return { ...prev, [selectedProcess]: newTemplates };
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
      <Grid columns={3} gap={4}>
        {automationProcesses.map(process => {
          const Icon = process.icon;
          const isActive = selectedProcess === process.id;
          return (
            <Card key={process.id} bordered hover onClick={() => setSelectedProcess(process.id)}
              className={`p-4 ${isActive ? 'ring-2 ring-primary-500 bg-primary-500/10' : 'bg-white'}`}>
              <Flex gap={3} align="start">
                <Center className={`w-10 h-10 rounded-xl ${getProcessColor(process.color)}`}><Icon size={18} strokeWidth={1.5} /></Center>
                <Stack gap={1} className="flex-1">
                  <Title>{process.name}</Title>
                  <Description>{process.description}</Description>
                </Stack>
              </Flex>
            </Card>
          );
        })}
      </Grid>

      {currentProcess && (
        <Card className="bg-white p-6">
          <Stack gap={6}>
            <Title className="text-base">{currentProcess.name}</Title>

            <Stack gap={3}>
              <FormField label="Declencheurs">
                <Stack gap={2}>
                  {currentProcess.triggers.map((trigger, idx) => (
                    <Card key={idx} className="bg-gray-50 p-3 rounded-xl">
                      <Inline gap={3}><CheckCircle size={18} strokeWidth={1.5} className="text-green-600" /><Text className="text-sm">{trigger}</Text></Inline>
                    </Card>
                  ))}
                </Stack>
              </FormField>
            </Stack>

            <Stack gap={3}>
              <FormField label="Documents a envoyer">
                <Stack gap={2}>
                  {currentProcess.documents.map((doc, idx) => (
                    <DocumentRow key={`default-${idx}`} doc={doc} selectedTemplate={processTemplates[selectedProcess]?.[idx]}
                      onSelect={() => { setSelectingForIndex(idx); setShowTemplateModal(true); }} />
                  ))}
                  {customDocuments[selectedProcess]?.map((doc, idx) => {
                    const templateIndex = currentProcess.documents.length + idx;
                    return (
                      <DocumentRow key={`custom-${idx}`} doc={doc} custom selectedTemplate={processTemplates[selectedProcess]?.[templateIndex]}
                        onSelect={() => { setSelectingForIndex(templateIndex); setShowTemplateModal(true); }}
                        onRemove={() => handleRemoveDocument(idx)} />
                    );
                  })}
                  <Button variant="secondary" icon={Plus} onClick={() => setShowAddDocModal(true)} className="w-full justify-center bg-gray-100 hover:bg-gray-200">
                    Ajouter un document
                  </Button>
                </Stack>
              </FormField>
            </Stack>

            <Card className="p-4 bg-violet-500/10 rounded-2xl">
              <Flex gap={3} align="start">
                <Checkbox checked={currentProcess.autoSignSchool} readOnly />
                <Stack gap={1} className="flex-1">
                  <Title>Signature automatique de l'ecole</Title>
                  <Description>Les documents seront automatiquement signes au nom de l'ecole. Seuls l'etudiant et ses parents devront signer.</Description>
                </Stack>
              </Flex>
            </Card>

            <ActionBar align="between" className="pt-4">
              <Button variant="secondary">Test</Button>
              <Button variant="primary-solid" className="flex-1 ml-3">Activer l'Automatisation</Button>
            </ActionBar>
          </Stack>
        </Card>
      )}

      {showTemplateModal && (
        <TemplateSelectionModal templates={templates} onSelect={handleSelectTemplate} onClose={() => { setShowTemplateModal(false); setSelectingForIndex(null); }} />
      )}
      {showAddDocModal && (
        <AddDocumentModal onAdd={handleAddDocument} onClose={() => setShowAddDocModal(false)} />
      )}
    </Stack>
  );
}

function DocumentRow({ doc, custom, selectedTemplate, onSelect, onRemove }) {
  return (
    <Card className={`p-4 rounded-xl ${selectedTemplate ? 'bg-green-500/10' : 'bg-gray-50'}`}>
      <Flex justify="between" align="center">
        <Flex gap={3} align="start" className="flex-1 min-w-0">
          <FileText size={18} strokeWidth={1.5} className={selectedTemplate ? 'text-green-600' : 'text-gray-400'} />
          <Stack gap={1} className="flex-1 min-w-0">
            <Inline gap={2}>
              <Title>{doc}</Title>
              {custom && <Badge variant="info">Personnalise</Badge>}
            </Inline>
            {selectedTemplate ? (
              <Stack gap={1}>
                <Inline gap={2}>
                  <Badge variant="success" className="truncate">{selectedTemplate.name}</Badge>
                  {selectedTemplate.version && <Badge variant="success">v{selectedTemplate.version}</Badge>}
                </Inline>
                {selectedTemplate.submitters && selectedTemplate.submitters.length > 0 && (
                  <Inline gap={1} wrap>
                    <Muted>Destinataires:</Muted>
                    {selectedTemplate.submitters.map((submitter, sIdx) => (
                      <Badge key={sIdx} variant="info" className="bg-blue-500/10">{submitter.name || submitter.role || 'Signataire'}</Badge>
                    ))}
                  </Inline>
                )}
              </Stack>
            ) : (
              <Muted>Template a configurer</Muted>
            )}
          </Stack>
        </Flex>
        <Inline gap={2}>
          <Button variant={selectedTemplate ? 'secondary' : 'primary'} size="sm" onClick={onSelect}>
            {selectedTemplate ? 'Modifier' : 'Selectionner'}
          </Button>
          {onRemove && <IconButton icon={Trash2} variant="danger" size="sm" onClick={onRemove} title="Supprimer" />}
        </Inline>
      </Flex>
    </Card>
  );
}

function AddDocumentModal({ onAdd, onClose }) {
  const [documentName, setDocumentName] = useState('');
  const handleSubmit = (e) => { e.preventDefault(); if (documentName.trim()) { onAdd(documentName.trim()); setDocumentName(''); } };

  return (
    <Modal isOpen={true} onClose={onClose} title="Ajouter un Document" size="sm"
      footer={<ActionBar><Button variant="secondary" onClick={onClose}>Annuler</Button><Button variant="primary-solid" onClick={handleSubmit}>Ajouter</Button></ActionBar>}>
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Nom du document">
            <Input type="text" value={documentName} onChange={(e) => setDocumentName(e.target.value)} placeholder="Ex: Attestation de scolarite, Certificat medical..." autoFocus required />
            <Muted className="mt-2 block">Ce document sera ajoute a ce processus d'automatisation</Muted>
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

function TemplateSelectionModal({ templates, onSelect, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const filteredTemplates = templates.filter(t => searchQuery === '' || t.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const getCategoryColor = (category) => {
    switch (category) { case 'contract': return 'info'; case 'convention': return 'purple'; case 'invoice': return 'success'; default: return 'default'; }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Selectionner un Template" size="lg"
      footer={<Button variant="primary" onClick={onClose}>Annuler</Button>}>
      <Stack gap={4}>
        <FilterBar search={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Rechercher un template..." />
        {filteredTemplates.length === 0 ? (
          <EmptyState icon={FileSignature} title="Aucun template trouve" />
        ) : (
          <DataList
            data={filteredTemplates}
            renderItem={(template) => (
              <Card key={template.id} hover onClick={() => onSelect(template)} className="p-4">
                <Flex justify="between" align="start">
                  <Flex gap={3} align="start" className="flex-1 min-w-0">
                    <Center className="w-10 h-10 bg-primary-500/10 rounded-xl flex-shrink-0">
                      <FileSignature size={18} strokeWidth={1.5} className="text-primary-600" />
                    </Center>
                    <Stack gap={2} className="flex-1 min-w-0">
                      <Title className="truncate">{template.name}</Title>
                      <Inline gap={2}>
                        <Muted className="font-mono">ID: {template.docusealId || template.id}</Muted>
                        {template.version && <Badge variant="default"><Inline gap={1}><GitBranch size={16} strokeWidth={1.5} />v{template.version}</Inline></Badge>}
                        {template.category && <Badge variant={getCategoryColor(template.category)} dot>{template.category}</Badge>}
                      </Inline>
                      {template.fields && template.fields.length > 0 && (
                        <Stack gap={1}>
                          <Muted className="font-medium">Champs:</Muted>
                          <Inline gap={1} wrap>{template.fields.map((field, idx) => (<Badge key={idx} variant="info" className="bg-indigo-500/10">{field.name || field.label || `Champ ${idx + 1}`}</Badge>))}</Inline>
                        </Stack>
                      )}
                      {template.submitters && template.submitters.length > 0 && (
                        <Stack gap={1}>
                          <Muted className="font-medium">Signataires:</Muted>
                          <Inline gap={1} wrap>{template.submitters.map((submitter, idx) => (<Badge key={idx} variant="info" className="bg-blue-500/10">{submitter.name || submitter.role || 'Signataire'}</Badge>))}</Inline>
                        </Stack>
                      )}
                    </Stack>
                  </Flex>
                  <ChevronRight size={18} strokeWidth={1.5} className="text-gray-400 flex-shrink-0" />
                </Flex>
              </Card>
            )}
            pageSize={10} emptyMessage="Aucun template trouve" emptyIcon={FileSignature}
          />
        )}
      </Stack>
    </Modal>
  );
}

// --- History Tab ---

export function HistoryTab({ documents }) {
  const getStatusVariant = (status) => {
    switch (status) { case 'completed': return 'success'; case 'signed': return 'warning'; case 'viewed': return 'purple'; default: return 'info'; }
  };

  return (
    <Stack gap={4}>
      {documents.length === 0 ? (
        <EmptyState icon={History} title="Aucun document envoye" />
      ) : (
        <DataList
          data={documents.slice(0, 20)}
          renderItem={(doc) => (
            <Card key={doc.id} hover className="p-4">
              <Flex justify="between" align="center">
                <Flex gap={4} align="center">
                  <Center className="w-10 h-10 bg-blue-500/10 rounded-xl"><FileText size={18} strokeWidth={1.5} className="text-blue-600" /></Center>
                  <Stack gap={1}>
                    <Title>{doc.templateName}</Title>
                    <Muted>{new Date(doc.sentAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</Muted>
                  </Stack>
                </Flex>
                <Badge variant={getStatusVariant(doc.status)} dot>{doc.status}</Badge>
              </Flex>
            </Card>
          )}
          pageSize={20} emptyMessage="Aucun document envoye" emptyIcon={History}
        />
      )}
    </Stack>
  );
}
