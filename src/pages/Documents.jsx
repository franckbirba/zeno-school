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
  const [activeTab, setActiveTab] = useState('templates'); // templates, contracts, automation, history
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showContactSelect, setShowContactSelect] = useState(false); // Sélection de contact avant envoi
  const [templateToSend, setTemplateToSend] = useState(null);
  const [prefillCandidate, setPrefillCandidate] = useState(null); // Candidat à pré-remplir
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Charger les templates au montage
  useEffect(() => {
    handleSyncTemplates();
  }, []);

  const handleSyncTemplates = async () => {
    setSyncing(true);
    try {
      const count = await syncTemplates();
      console.log(`${count} templates synchronisés depuis DocuSeal`);
    } catch (error) {
      console.error('Erreur de synchronisation:', error);
    } finally {
      setSyncing(false);
    }
  };

  // Navigate to PDF Template Builder with template ID for editing
  const handleEditTemplate = (template) => {
    const templateId = template.docusealId || template.id;
    navigateTo('template-builder', { templateId, template });
  };

  // Filtrage des templates
  const filteredTemplates = templates.filter(t => {
    const matchesSearch = searchQuery === '' ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Stats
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
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Documents</h1>
          <p className="text-gray-500 mt-1">
            Templates DocuSeal, versionnement et automatisation des envois
          </p>
        </div>
        <div className="flex items-center gap-3">
          {syncing && (
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <RefreshCw size={18} className="animate-spin" />
              <span className="text-sm font-medium">Synchronisation...</span>
            </div>
          )}
          <button
            onClick={handleSyncTemplates}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} />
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
          label="Process Automatisés"
          value={stats.automatedProcesses}
          color="violet"
        />
        <StatCard
          icon={Send}
          label="Documents Envoyés"
          value={stats.documentsSent}
          color="indigo"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-200">
          <nav className="flex gap-4 px-6">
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
                // Aller directement au SendContractModal - la recherche de contacts se fait par signataire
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
            // Mettre à jour le template avec la nouvelle configuration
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
            // Envoyer sans pré-remplissage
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
            // Switch to contracts tab to see the new contract
            setActiveTab('contracts');
          }}
        />
      )}
    </div>
  );
}

// ===== COMPONENTS =====

function StatCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    violet: 'bg-violet-500',
    indigo: 'bg-indigo-500',
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 ${colorClasses[color]} rounded-xl flex items-center justify-center`}>
          <Icon size={24} className="text-white" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
        active
          ? 'border-primary-600 text-primary-600'
          : 'border-transparent text-gray-500 hover:text-gray-700'
      }`}
    >
      <Icon size={18} />
      <span className="font-medium">{label}</span>
    </button>
  );
}

function TemplatesTab({ templates, searchQuery, setSearchQuery, filterCategory, setFilterCategory, onSelectTemplate, onEditTemplate, onSendContract }) {
  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher un template..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[180px]"
        >
          <option value="all">Toutes catégories</option>
          <option value="contract">Contrats</option>
          <option value="convention">Conventions</option>
          <option value="invoice">Factures</option>
          <option value="certificate">Certificats</option>
          <option value="other">Autres</option>
        </select>
      </div>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <div className="text-center py-12">
          <FileSignature size={48} className="mx-auto text-gray-300 mb-4" />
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
    <div
      className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer" onClick={onClick}>
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileSignature size={20} className="text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate group-hover:text-primary-600 transition-colors">
              {template.name}
            </h3>
            <p className="text-xs text-gray-500 font-mono">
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
            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
            title="Envoyer ce contrat"
          >
            <Send size={16} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title="Modifier le template"
          >
            <Pencil size={16} />
          </button>
          <ChevronRight size={18} className="text-gray-400 group-hover:text-primary-600 transition-colors cursor-pointer" onClick={onClick} />
        </div>
      </div>

      {/* Category & Version */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
          template.category === 'contract' ? 'bg-blue-100 text-blue-700' :
          template.category === 'convention' ? 'bg-purple-100 text-purple-700' :
          template.category === 'invoice' ? 'bg-green-100 text-green-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {template.category || 'Non catégorisé'}
        </span>
        {template.version && (
          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium flex items-center gap-1">
            <GitBranch size={12} />
            v{template.version}
          </span>
        )}
      </div>

      {/* Fields Info */}
      {template.fields && template.fields.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-600 mb-1">Champs personnalisables:</p>
          <div className="flex flex-wrap gap-1">
            {template.fields.map((field, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs">
                {field.name || field.label || `Champ ${idx + 1}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Submitters/Signataires */}
      {template.submitters && template.submitters.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-600 mb-1">Signataires requis:</p>
          <div className="flex flex-wrap gap-1">
            {template.submitters.map((submitter, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">
                {submitter.name || submitter.role || 'Signataire'}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Automation Badge */}
      {template.automation && (
        <div className="pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2 text-xs text-violet-600">
            <Zap size={14} />
            <span className="font-medium">Process automatisé</span>
          </div>
        </div>
      )}

      {/* Created Date */}
      <div className="pt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
        <Calendar size={12} />
        Créé le {new Date(template.createdAt).toLocaleDateString('fr-FR')}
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
      description: 'Envoi automatique du contrat et infos de paiement après validation des tests et entretiens',
      icon: Users,
      color: 'blue',
      triggers: ['Tests validés', 'Entretiens validés'],
      recipients: ['Étudiant', 'Parents'],
      documents: ['Contrat de scolarité', 'Informations de paiement 1ère tranche'],
      autoSignSchool: true,
    },
    {
      id: 'enrollment',
      name: 'Inscription Confirmée',
      description: 'Documents de bienvenue et règlement intérieur',
      icon: CheckCircle,
      color: 'green',
      triggers: ['Première tranche payée', 'Contrat signé'],
      recipients: ['Étudiant'],
      documents: ['Règlement intérieur', 'Guide étudiant'],
      autoSignSchool: true,
    },
    {
      id: 'payment',
      name: 'Relances de Paiement',
      description: 'Rappels automatiques des échéances',
      icon: AlertCircle,
      color: 'amber',
      triggers: ['7 jours avant échéance', 'Échéance dépassée'],
      recipients: ['Étudiant', 'Parents'],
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
    // Also remove the template if it was assigned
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
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                isActive
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  process.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                  process.color === 'green' ? 'bg-green-100 text-green-600' :
                  'bg-amber-100 text-amber-600'
                }`}>
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{process.name}</h3>
                  <p className="text-xs text-gray-600">{process.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Process Configuration */}
      {currentProcess && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Configuration : {currentProcess.name}
            </h3>
          </div>

          {/* Triggers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Déclencheurs
            </label>
            <div className="space-y-2">
              {currentProcess.triggers.map((trigger, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle size={18} className="text-green-600" />
                  <span className="text-sm text-gray-900">{trigger}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Documents à envoyer
            </label>
            <div className="space-y-2">
              {/* Default documents */}
              {currentProcess.documents.map((doc, idx) => {
                const selectedTemplate = processTemplates[selectedProcess]?.[idx];
                return (
                  <div key={`default-${idx}`} className={`flex items-center justify-between p-3 border rounded-lg ${
                    selectedTemplate ? 'border-green-200 bg-green-50' : 'border-gray-200'
                  }`}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText size={18} className={selectedTemplate ? 'text-green-600' : 'text-gray-400'} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{doc}</p>
                        {selectedTemplate ? (
                          <div className="space-y-1 mt-1">
                            <div className="flex items-center gap-2">
                              <p className="text-xs text-green-700 truncate">
                                ✓ {selectedTemplate.name}
                              </p>
                              {selectedTemplate.version && (
                                <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                                  v{selectedTemplate.version}
                                </span>
                              )}
                            </div>
                            {selectedTemplate.submitters && selectedTemplate.submitters.length > 0 && (
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="text-xs text-gray-500">Destinataires:</span>
                                {selectedTemplate.submitters.map((submitter, sIdx) => (
                                  <span key={sIdx} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">
                                    {submitter.name || submitter.role || 'Signataire'}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500">Template à configurer</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectingForIndex(idx);
                        setShowTemplateModal(true);
                      }}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        selectedTemplate
                          ? 'text-green-600 hover:bg-green-100'
                          : 'text-primary-600 hover:bg-primary-50'
                      }`}
                    >
                      {selectedTemplate ? 'Modifier' : 'Sélectionner'}
                    </button>
                  </div>
                );
              })}

              {/* Custom documents */}
              {customDocuments[selectedProcess]?.map((doc, idx) => {
                const templateIndex = currentProcess.documents.length + idx;
                const selectedTemplate = processTemplates[selectedProcess]?.[templateIndex];
                return (
                  <div key={`custom-${idx}`} className={`flex items-center justify-between p-3 border rounded-lg ${
                    selectedTemplate ? 'border-green-200 bg-green-50' : 'border-gray-200'
                  }`}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText size={18} className={selectedTemplate ? 'text-green-600' : 'text-gray-400'} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-900">{doc}</p>
                          <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                            Personnalisé
                          </span>
                        </div>
                        {selectedTemplate ? (
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-green-700 truncate">
                              ✓ {selectedTemplate.name}
                            </p>
                            {selectedTemplate.version && (
                              <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                                v{selectedTemplate.version}
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500">Template à configurer</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectingForIndex(templateIndex);
                          setShowTemplateModal(true);
                        }}
                        className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                          selectedTemplate
                            ? 'text-green-600 hover:bg-green-100'
                            : 'text-primary-600 hover:bg-primary-50'
                        }`}
                      >
                        {selectedTemplate ? 'Modifier' : 'Sélectionner'}
                      </button>
                      <button
                        onClick={() => handleRemoveDocument(idx)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                onClick={() => setShowAddDocModal(true)}
                className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                Ajouter un document
              </button>
            </div>
          </div>

          {/* Auto-signature */}
          <div className="p-4 bg-violet-50 border border-violet-200 rounded-xl">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <input
                  type="checkbox"
                  checked={currentProcess.autoSignSchool}
                  className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
                  readOnly
                />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">Signature automatique de l'école</h4>
                <p className="text-sm text-gray-600">
                  Les documents seront automatiquement signés au nom de l'école.
                  Seuls l'étudiant et ses parents devront signer.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors">
              Activer l'Automatisation
            </button>
            <button className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Ajouter un Document</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du document
            </label>
            <input
              type="text"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="Ex: Attestation de scolarité, Certificat médical..."
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              autoFocus
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Ce document sera ajouté à ce processus d'automatisation
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden flex flex-col">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900">Sélectionner un Template</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        {/* Search */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher un template..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Templates List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-12">
              <FileSignature size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Aucun template trouvé</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => onSelect(template)}
                  className="w-full text-left p-4 border border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileSignature size={20} className="text-primary-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{template.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-gray-500 font-mono">
                            ID: {template.docusealId || template.id}
                          </p>
                          {template.version && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs flex items-center gap-1">
                              <GitBranch size={10} />
                              v{template.version}
                            </span>
                          )}
                          {template.category && (
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                              template.category === 'contract' ? 'bg-blue-100 text-blue-700' :
                              template.category === 'convention' ? 'bg-purple-100 text-purple-700' :
                              template.category === 'invoice' ? 'bg-green-100 text-green-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {template.category}
                            </span>
                          )}
                        </div>
                        {template.fields && template.fields.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-medium text-gray-600 mb-1">Champs:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.fields.map((field, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs">
                                  {field.name || field.label || `Champ ${idx + 1}`}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {template.submitters && template.submitters.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-medium text-gray-600 mb-1">Signataires:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.submitters.map((submitter, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">
                                  {submitter.name || submitter.role || 'Signataire'}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-gray-400 flex-shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 border border-gray-200 rounded-xl hover:bg-white transition-colors"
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
        <div className="text-center py-12">
          <History size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun document envoyé</p>
        </div>
      ) : (
        <div className="space-y-2">
          {documents.slice(0, 20).map(doc => (
            <div key={doc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText size={18} className="text-blue-600" />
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
              <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                doc.status === 'completed' ? 'bg-green-100 text-green-700' :
                doc.status === 'signed' ? 'bg-orange-100 text-orange-700' :
                doc.status === 'viewed' ? 'bg-purple-100 text-purple-700' :
                'bg-blue-100 text-blue-700'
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900">Configuration du Template</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Template Info */}
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-900 mb-1">{template.name}</h3>
            <p className="text-sm text-gray-600">DocuSeal ID: {template.docusealId || template.id}</p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catégorie
            </label>
            <select
              value={config.category}
              onChange={(e) => setConfig({ ...config, category: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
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
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="1.0"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <input
              type="checkbox"
              checked={config.isActive}
              onChange={(e) => setConfig({ ...config, isActive: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
            />
            <div>
              <p className="font-medium text-gray-900">Template actif</p>
              <p className="text-sm text-gray-600">Ce template peut être utilisé dans les process</p>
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
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Notes sur cette version, avenants, changements..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Modal de sélection de contact/candidat avant envoi
function ContactSelectModal({ isOpen, templateName, onClose, onSelect, onSkip }) {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { contacts: crmContacts } = useCrmStore();

  useEffect(() => {
    // Utiliser les contacts du CRM store
    if (crmContacts && crmContacts.length > 0) {
      setContacts(crmContacts);
      setLoading(false);
    } else {
      // Charger depuis l'API si pas en cache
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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Users size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold">Sélectionner un contact</h2>
                <p className="text-indigo-100 text-sm">
                  Pour pré-remplir les champs du contrat "{templateName}"
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Contacts List */}
        <div className="p-4 overflow-y-auto max-h-[40vh]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchQuery ? 'Aucun contact trouvé' : 'Aucun contact disponible'}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredContacts.slice(0, 20).map((contact) => (
                <button
                  key={contact._id}
                  onClick={() => onSelect(contact)}
                  className="w-full p-3 border rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all text-left group flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold">
                    {(contact.firstName?.[0] || '?').toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900">
                      {contact.firstName} {contact.lastName}
                    </div>
                    <div className="text-sm text-gray-500 truncate">{contact.email}</div>
                  </div>
                  {contact.stage && (
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-600">
                      {contact.stage}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-600" />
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
        <div className="p-4 border-t bg-gray-50 flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Continuer sans pré-remplissage
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}
