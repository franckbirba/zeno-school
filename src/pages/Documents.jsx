import React, { useState, useEffect } from 'react';
import { useCrmStore } from '../store/crmStore';
import useNavigationStore from '../store/navigationStore';
import {
  FileText, FileSignature, Plus, Settings, RefreshCw, Calendar,
  Tag, Clock, CheckCircle, Send, Users, Filter, Search, Edit,
  Trash2, Copy, History, AlertCircle, Download, Eye, ChevronRight,
  GitBranch, Zap, Mail, MessageSquare, Pencil, FileCheck, X
} from 'lucide-react';
import { SendContractModal, ContractsTracker } from '../components/contracts';
import { StatCard, LoadingSpinner } from '../components/ui';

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-1">Gestion des Documents</h1>
          <p className="text-gray-500 mt-1">
            Templates DocuSeal, versionnement et automatisation des envois
          </p>
        </div>
        <div className="flex items-center gap-3">
          {syncing && (
            <div className="flex items-center gap-2 px-4 py-2 bg-primary-500/10 text-primary-600 rounded-xl">
              <LoadingSpinner size="sm" />
              <span className="text-sm font-medium">Synchronisation...</span>
            </div>
          )}
          <button
            onClick={handleSyncTemplates}
            disabled={syncing}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={14} strokeWidth={1.5} />
            Sync DocuSeal
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
      </div>

      {/* Tabs */}
      <div className="bg-gray-50 rounded-2xl">
        <div className="px-6 pt-4">
          <nav className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
            <TabButton
              active={activeTab === 'templates'}
              onClick={() => setActiveTab('templates')}
              icon={FileSignature}
              label="Templates"
            />
            <TabButton
              active={activeTab === 'contracts'}
              onClick={() => setActiveTab('contracts')}
              icon={FileCheck}
              label="Contrats"
            />
            <TabButton
              active={activeTab === 'automation'}
              onClick={() => setActiveTab('automation')}
              icon={Zap}
              label="Automatisation"
            />
            <TabButton
              active={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              icon={History}
              label="Historique"
            />
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'templates' && (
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
          )}

          {activeTab === 'contracts' && (
            <ContractsTracker />
          )}

          {activeTab === 'automation' && (
            <AutomationTab
              templates={templates}
            />
          )}

          {activeTab === 'history' && (
            <HistoryTab
              documents={documents}
            />
          )}
        </div>
      </div>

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
    </div>
  );
}

// ===== COMPONENTS =====

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        active
          ? 'bg-white text-gray-900 font-medium'
          : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      <Icon size={14} strokeWidth={1.5} />
      <span>{label}</span>
    </button>
  );
}

function TemplatesTab({ templates, searchQuery, setSearchQuery, filterCategory, setFilterCategory, onSelectTemplate, onEditTemplate, onSendContract }) {
  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Rechercher un template..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input w-full pl-11"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="input min-w-[180px]"
        >
          <option value="all">Toutes categories</option>
          <option value="contract">Contrats</option>
          <option value="convention">Conventions</option>
          <option value="invoice">Factures</option>
          <option value="certificate">Certificats</option>
          <option value="other">Autres</option>
        </select>
      </div>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <div className="text-center py-16">
          <FileSignature size={14} strokeWidth={1.5} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-2">Aucun template disponible</p>
          <p className="text-sm text-gray-400">Synchronisez depuis DocuSeal pour commencer</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              onClick={() => onSelectTemplate(template)}
              onEdit={() => onEditTemplate(template)}
              onSend={() => onSendContract(template)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TemplateCard({ template, onClick, onEdit, onSend }) {
  return (
    <div className="py-4 border-b border-gray-100 hover:bg-gray-50/50 transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer" onClick={onClick}>
          <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <FileSignature size={14} strokeWidth={1.5} className="text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-gray-900 truncate group-hover:text-primary-600 transition-colors">
              {template.name}
            </h3>
            <p className="text-xs text-gray-400 font-mono">
              ID: {template.docusealId || template.id}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSend();
            }}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors px-2 py-1"
            title="Envoyer ce contrat"
          >
            <Send size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors px-2 py-1"
            title="Modifier le template"
          >
            <Pencil size={14} strokeWidth={1.5} />
          </button>
          <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400 group-hover:text-primary-600 transition-colors cursor-pointer" onClick={onClick} />
        </div>
      </div>

      {/* Category & Version */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
          template.category === 'contract' ? 'bg-blue-500/10 text-blue-600' :
          template.category === 'convention' ? 'bg-purple-500/10 text-purple-600' :
          template.category === 'invoice' ? 'bg-green-500/10 text-green-600' :
          'bg-gray-100 text-gray-600'
        }`}>
          {template.category || 'Non categorise'}
        </span>
        {template.version && (
          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium flex items-center gap-1">
            <GitBranch size={14} strokeWidth={1.5} />
            v{template.version}
          </span>
        )}
      </div>

      {/* Fields Info */}
      {template.fields && template.fields.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-500 mb-2">Champs personnalisables:</p>
          <div className="flex flex-wrap gap-1">
            {template.fields.map((field, idx) => (
              <span key={idx} className="px-2 py-1 bg-indigo-500/10 text-indigo-600 rounded-lg text-xs">
                {field.name || field.label || `Champ ${idx + 1}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Submitters/Signataires */}
      {template.submitters && template.submitters.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-500 mb-2">Signataires requis:</p>
          <div className="flex flex-wrap gap-1">
            {template.submitters.map((submitter, idx) => (
              <span key={idx} className="px-2 py-1 bg-blue-500/10 text-blue-600 rounded-lg text-xs">
                {submitter.name || submitter.role || 'Signataire'}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Automation Badge */}
      {template.automation && (
        <div className="pt-3 mt-3 border-t border-gray-100">
          <div className="flex items-center gap-2 text-xs text-violet-600">
            <Zap size={14} strokeWidth={1.5} />
            <span className="font-medium">Process automatise</span>
          </div>
        </div>
      )}

      {/* Created Date */}
      <div className="pt-3 mt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-400">
        <Calendar size={14} strokeWidth={1.5} />
        Cree le {new Date(template.createdAt).toLocaleDateString('fr-FR')}
      </div>
    </div>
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

  return (
    <div className="space-y-6">
      {/* Process Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {automationProcesses.map(process => {
          const Icon = process.icon;
          const isActive = selectedProcess === process.id;
          return (
            <button
              key={process.id}
              onClick={() => setSelectedProcess(process.id)}
              className={`p-4 rounded-2xl transition-all text-left ${
                isActive
                  ? 'bg-primary-500/10 ring-2 ring-primary-500'
                  : 'bg-white hover:bg-gray-100/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  process.color === 'blue' ? 'bg-blue-500/10 text-blue-600' :
                  process.color === 'green' ? 'bg-green-500/10 text-green-600' :
                  'bg-amber-500/10 text-amber-600'
                }`}>
                  <Icon size={14} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">{process.name}</h3>
                  <p className="text-xs text-gray-500">{process.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Process Configuration */}
      {currentProcess && (
        <div className="bg-white rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="heading-3 mb-4">
              Configuration : {currentProcess.name}
            </h3>
          </div>

          {/* Triggers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Declencheurs
            </label>
            <div className="space-y-2">
              {currentProcess.triggers.map((trigger, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <CheckCircle size={14} strokeWidth={1.5} className="text-green-600" />
                  <span className="text-sm text-gray-900">{trigger}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Documents a envoyer
            </label>
            <div className="space-y-2">
              {/* Default documents */}
              {currentProcess.documents.map((doc, idx) => {
                const selectedTemplate = processTemplates[selectedProcess]?.[idx];
                return (
                  <div key={`default-${idx}`} className={`flex items-center justify-between p-4 rounded-xl ${
                    selectedTemplate ? 'bg-green-500/10' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText size={14} strokeWidth={1.5} className={selectedTemplate ? 'text-green-600' : 'text-gray-400'} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{doc}</p>
                        {selectedTemplate ? (
                          <div className="space-y-1 mt-1">
                            <div className="flex items-center gap-2">
                              <p className="text-xs text-green-600 truncate">
                                {selectedTemplate.name}
                              </p>
                              {selectedTemplate.version && (
                                <span className="px-1.5 py-0.5 bg-green-500/10 text-green-600 rounded-lg text-xs">
                                  v{selectedTemplate.version}
                                </span>
                              )}
                            </div>
                            {selectedTemplate.submitters && selectedTemplate.submitters.length > 0 && (
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="text-xs text-gray-500">Destinataires:</span>
                                {selectedTemplate.submitters.map((submitter, sIdx) => (
                                  <span key={sIdx} className="px-2 py-0.5 bg-blue-500/10 text-blue-600 rounded-lg text-xs">
                                    {submitter.name || submitter.role || 'Signataire'}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500">Template a configurer</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectingForIndex(idx);
                        setShowTemplateModal(true);
                      }}
                      className={`px-3 py-1.5 text-sm rounded-xl transition-colors ${
                        selectedTemplate
                          ? 'text-green-600 hover:bg-green-500/20'
                          : 'text-primary-600 hover:bg-primary-500/10'
                      }`}
                    >
                      {selectedTemplate ? 'Modifier' : 'Selectionner'}
                    </button>
                  </div>
                );
              })}

              {/* Custom documents */}
              {customDocuments[selectedProcess]?.map((doc, idx) => {
                const templateIndex = currentProcess.documents.length + idx;
                const selectedTemplate = processTemplates[selectedProcess]?.[templateIndex];
                return (
                  <div key={`custom-${idx}`} className={`flex items-center justify-between p-4 rounded-xl ${
                    selectedTemplate ? 'bg-green-500/10' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText size={14} strokeWidth={1.5} className={selectedTemplate ? 'text-green-600' : 'text-gray-400'} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-900">{doc}</p>
                          <span className="px-2 py-0.5 bg-blue-500/10 text-blue-600 rounded-lg text-xs">
                            Personnalise
                          </span>
                        </div>
                        {selectedTemplate ? (
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-green-600 truncate">
                              {selectedTemplate.name}
                            </p>
                            {selectedTemplate.version && (
                              <span className="px-1.5 py-0.5 bg-green-500/10 text-green-600 rounded-lg text-xs">
                                v{selectedTemplate.version}
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500">Template a configurer</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectingForIndex(templateIndex);
                          setShowTemplateModal(true);
                        }}
                        className={`px-3 py-1.5 text-sm rounded-xl transition-colors ${
                          selectedTemplate
                            ? 'text-green-600 hover:bg-green-500/20'
                            : 'text-primary-600 hover:bg-primary-500/10'
                        }`}
                      >
                        {selectedTemplate ? 'Modifier' : 'Selectionner'}
                      </button>
                      <button
                        onClick={() => handleRemoveDocument(idx)}
                        className="p-1.5 text-red-600 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                onClick={() => setShowAddDocModal(true)}
                className="w-full p-4 bg-gray-100 rounded-xl text-sm text-gray-600 hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={14} strokeWidth={1.5} />
                Ajouter un document
              </button>
            </div>
          </div>

          {/* Auto-signature */}
          <div className="p-4 bg-violet-500/10 rounded-2xl">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <input
                  type="checkbox"
                  checked={currentProcess.autoSignSchool}
                  className="w-5 h-5 text-primary-600 rounded-lg bg-gray-100 border-0 focus:ring-2 focus:ring-primary-500"
                  readOnly
                />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Signature automatique de l'ecole</h4>
                <p className="text-sm text-gray-600">
                  Les documents seront automatiquement signes au nom de l'ecole.
                  Seuls l'etudiant et ses parents devront signer.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button className="btn-primary flex-1">
              Activer l'Automatisation
            </button>
            <button className="btn-secondary">
              Test
            </button>
          </div>
        </div>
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
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg max-w-md w-full">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="heading-3">Ajouter un Document</h2>
          <button
            onClick={onClose}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du document
            </label>
            <input
              type="text"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="Ex: Attestation de scolarite, Certificat medical..."
              className="input w-full"
              autoFocus
              required
            />
            <p className="text-xs text-gray-500 mt-2">
              Ce document sera ajoute a ce processus d'automatisation
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
            >
              Ajouter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TemplateSelectionModal({ templates, onSelect, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTemplates = templates.filter(t =>
    searchQuery === '' || t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg max-w-3xl w-full max-h-[80vh] overflow-hidden flex flex-col">
        <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between z-10">
          <h2 className="heading-3">Selectionner un Template</h2>
          <button
            onClick={onClose}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 py-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Rechercher un template..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input w-full pl-11"
            />
          </div>
        </div>

        {/* Templates List */}
        <div className="flex-1 overflow-y-auto px-5 pb-5">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-16">
              <FileSignature size={14} strokeWidth={1.5} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Aucun template trouve</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => onSelect(template)}
                  className="w-full text-left py-4 hover:bg-gray-50/50 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileSignature size={14} strokeWidth={1.5} className="text-primary-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">{template.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-gray-400 font-mono">
                            ID: {template.docusealId || template.id}
                          </p>
                          {template.version && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-lg text-xs flex items-center gap-1">
                              <GitBranch size={14} strokeWidth={1.5} />
                              v{template.version}
                            </span>
                          )}
                          {template.category && (
                            <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${
                              template.category === 'contract' ? 'bg-blue-500/10 text-blue-600' :
                              template.category === 'convention' ? 'bg-purple-500/10 text-purple-600' :
                              template.category === 'invoice' ? 'bg-green-500/10 text-green-600' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {template.category}
                            </span>
                          )}
                        </div>
                        {template.fields && template.fields.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-medium text-gray-500 mb-1">Champs:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.fields.map((field, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-indigo-500/10 text-indigo-600 rounded-lg text-xs">
                                  {field.name || field.label || `Champ ${idx + 1}`}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {template.submitters && template.submitters.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-medium text-gray-500 mb-1">Signataires:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.submitters.map((submitter, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-blue-500/10 text-blue-600 rounded-lg text-xs">
                                  {submitter.name || submitter.role || 'Signataire'}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400 flex-shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="text-sm text-primary-600 hover:text-primary-700 w-full text-center"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

function HistoryTab({ documents }) {
  return (
    <div className="space-y-4">
      {documents.length === 0 ? (
        <div className="text-center py-16">
          <History size={14} strokeWidth={1.5} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun document envoye</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {documents.slice(0, 20).map(doc => (
            <div key={doc.id} className="flex items-center justify-between py-4 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <FileText size={14} strokeWidth={1.5} className="text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{doc.templateName}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(doc.sentAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              <span className={`px-3 py-1.5 rounded-xl text-sm font-medium ${
                doc.status === 'completed' ? 'bg-green-500/10 text-green-600' :
                doc.status === 'signed' ? 'bg-orange-500/10 text-orange-600' :
                doc.status === 'viewed' ? 'bg-purple-500/10 text-purple-600' :
                'bg-blue-500/10 text-blue-600'
              }`}>
                {doc.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between z-10">
          <h2 className="heading-3">Configuration du Template</h2>
          <button
            onClick={onClose}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-4">
          {/* Template Info */}
          <div className="p-4 bg-gray-50 rounded-2xl">
            <h3 className="font-medium text-gray-900 mb-1">{template.name}</h3>
            <p className="text-sm text-gray-500">DocuSeal ID: {template.docusealId || template.id}</p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categorie
            </label>
            <select
              value={config.category}
              onChange={(e) => setConfig({ ...config, category: e.target.value })}
              className="input w-full"
            >
              <option value="contract">Contrat</option>
              <option value="convention">Convention</option>
              <option value="invoice">Facture</option>
              <option value="certificate">Certificat</option>
              <option value="other">Autre</option>
            </select>
          </div>

          {/* Version */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Version
            </label>
            <input
              type="text"
              value={config.version}
              onChange={(e) => setConfig({ ...config, version: e.target.value })}
              className="input w-full"
              placeholder="1.0"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
            <input
              type="checkbox"
              checked={config.isActive}
              onChange={(e) => setConfig({ ...config, isActive: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded-lg bg-gray-100 border-0 focus:ring-2 focus:ring-primary-500"
            />
            <div>
              <p className="font-medium text-gray-900">Template actif</p>
              <p className="text-sm text-gray-500">Ce template peut etre utilise dans les process</p>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes / Avenant
            </label>
            <textarea
              value={config.notes}
              onChange={(e) => setConfig({ ...config, notes: e.target.value })}
              rows={3}
              className="input w-full"
              placeholder="Notes sur cette version, avenants, changements..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                <Users size={14} strokeWidth={1.5} className="text-primary-600" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">Selectionner un contact</h2>
                <p className="text-gray-500 text-sm">
                  Pour pre-remplir les champs du contrat "{templateName}"
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input w-full pl-11"
            />
          </div>
        </div>

        {/* Contacts List */}
        <div className="px-4 pb-4 overflow-y-auto max-h-[40vh]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="md" />
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchQuery ? 'Aucun contact trouve' : 'Aucun contact disponible'}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredContacts.slice(0, 20).map((contact) => (
                <button
                  key={contact._id}
                  onClick={() => onSelect(contact)}
                  className="w-full py-4 hover:bg-gray-50/50 transition-all text-left group flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center text-primary-600 font-semibold">
                    {(contact.firstName?.[0] || '?').toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900">
                      {contact.firstName} {contact.lastName}
                    </div>
                    <div className="text-sm text-gray-500 truncate">{contact.email}</div>
                  </div>
                  {contact.stage && (
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded-lg text-gray-600">
                      {contact.stage}
                    </span>
                  )}
                  <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400 group-hover:text-primary-600" />
                </button>
              ))}
              {filteredContacts.length > 20 && (
                <p className="text-center text-sm text-gray-500 py-2">
                  +{filteredContacts.length - 20} autres contacts (affinez votre recherche)
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 text-sm text-primary-600 hover:text-primary-700 transition-colors"
          >
            Continuer sans pre-remplissage
          </button>
          <button
            onClick={onClose}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}
