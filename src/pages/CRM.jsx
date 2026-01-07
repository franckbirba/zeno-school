import React, { useState, useEffect } from 'react';
import { useCrmStore } from '../store/crmStore';
import { useAppStore } from '../store/appStore';
import {
  Users, FileText, Send, Eye, CheckCircle, XCircle,
  Clock, Download, RefreshCw, Plus, Search, Filter,
  Building2, UserCircle, Mail, Phone, Tag, Calendar,
  FileSignature, AlertCircle, TrendingUp, Briefcase,
  GraduationCap, UserPlus, Edit, MessageSquare, X, ExternalLink
} from 'lucide-react';

// Helper pour convertir les URLs DocuSeal
const getDocumentUrl = (url) => {
  // En dev, garder les URLs absolues vers localhost:3000
  // En prod, un reverse proxy Nginx gérera le routage
  return url;
};

export default function CRM() {
  const {
    contacts,
    documents,
    templates,
    communications,
    addContact,
    updateContact,
    deleteContact,
    sendDocument,
    syncTemplates,
    syncDocumentsFromDocuSeal,
    syncDocumentStatus,
    syncAllPendingDocuments,
    getPendingDocuments,
    getDocumentsByContact,
    getCommunicationsByContact,
    getCrmStats,
    searchContacts,
    importStudentsAsContacts,
  } = useCrmStore();

  const { students } = useAppStore();

  const [activeTab, setActiveTab] = useState('contacts'); // contacts, documents, templates
  const [selectedContact, setSelectedContact] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showSendDocModal, setShowSendDocModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [syncing, setSyncing] = useState(false);

  const stats = getCrmStats();

  // Charger les templates et synchroniser les documents au montage
  useEffect(() => {
    const initCRM = async () => {
      setSyncing(true);
      try {
        // Sync templates
        const templateCount = await syncTemplates();
        console.log(`${templateCount} templates synchronisés`);

        // Sync tous les documents depuis DocuSeal
        const docCount = await syncDocumentsFromDocuSeal();
        console.log(`${docCount} documents synchronisés depuis DocuSeal`);
      } catch (error) {
        console.error('Erreur d\'initialisation CRM:', error);
      } finally {
        setSyncing(false);
      }
    };

    initCRM();
  }, []);

  // Importer automatiquement les étudiants comme contacts
  useEffect(() => {
    if (students.length > 0) {
      const count = importStudentsAsContacts(students);
      if (count > 0) {
        console.log(`${count} nouveaux étudiants importés comme contacts`);
      }
    }
  }, [students, importStudentsAsContacts]);

  // Fonction pour resynchroniser manuellement les templates
  const handleSyncTemplates = async () => {
    setSyncing(true);
    try {
      const count = await syncTemplates();
      console.log(`${count} templates synchronisés`);
    } catch (error) {
      console.error('Erreur de synchronisation:', error);
    } finally {
      setSyncing(false);
    }
  };

  const filteredContacts = searchQuery
    ? searchContacts(searchQuery)
    : filterType === 'all'
    ? contacts
    : contacts.filter(c => c.type === filterType);

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent': return 'bg-blue-100 text-blue-700';
      case 'viewed': return 'bg-purple-100 text-purple-700';
      case 'signed': return 'bg-orange-100 text-orange-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'declined': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent': return Send;
      case 'viewed': return Eye;
      case 'signed': return FileSignature;
      case 'completed': return CheckCircle;
      case 'declined': return XCircle;
      default: return Clock;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'student': return GraduationCap;
      case 'parent': return UserCircle;
      case 'partner': return Briefcase;
      case 'company': return Building2;
      default: return Users;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CRM & Documents</h1>
          <p className="text-gray-500 mt-1">
            Gestion des contacts et documents (contrats, conventions, etc.)
          </p>
        </div>
        {syncing && (
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
            <RefreshCw size={18} className="animate-spin" />
            <span className="text-sm font-medium">Synchronisation en cours...</span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Contacts"
          value={stats.totalContacts}
          color="blue"
        />
        <StatCard
          icon={FileText}
          label="Documents Envoyés"
          value={stats.totalDocuments}
          color="indigo"
        />
        <StatCard
          icon={Clock}
          label="Documents en Attente"
          value={stats.pendingDocuments}
          color="amber"
        />
        <StatCard
          icon={CheckCircle}
          label="Taux de Complétion"
          value={`${stats.completionRate}%`}
          color="green"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-200">
          <nav className="flex gap-4 px-6">
            <TabButton
              active={activeTab === 'contacts'}
              onClick={() => setActiveTab('contacts')}
              icon={Users}
              label="Contacts"
              count={contacts.length}
            />
            <TabButton
              active={activeTab === 'documents'}
              onClick={() => setActiveTab('documents')}
              icon={FileText}
              label="Documents"
              count={documents.length}
            />
            <TabButton
              active={activeTab === 'templates'}
              onClick={() => setActiveTab('templates')}
              icon={FileSignature}
              label="Templates"
              count={templates.length}
            />
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'contacts' && (
            <ContactsTab
              contacts={filteredContacts}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              filterType={filterType}
              setFilterType={setFilterType}
              onSelectContact={(contact) => {
                setSelectedContact(contact);
                setShowContactModal(true);
              }}
              onSendDocument={(contact) => {
                setSelectedContact(contact);
                setShowSendDocModal(true);
              }}
              getTypeIcon={getTypeIcon}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsTab
              documents={documents}
              contacts={contacts}
              onSyncStatus={async (docId) => {
                setSyncing(true);
                try {
                  await syncDocumentStatus(docId);
                  console.log('Statut synchronisé');
                } catch (error) {
                  console.error(`Erreur: ${error.message}`);
                } finally {
                  setSyncing(false);
                }
              }}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesTab
              templates={templates}
              onSyncTemplates={handleSyncTemplates}
              syncing={syncing}
            />
          )}
        </div>
      </div>

      {/* Contact Detail Modal */}
      {showContactModal && selectedContact && (
        <ContactModal
          contact={selectedContact}
          documents={getDocumentsByContact(selectedContact.id)}
          communications={getCommunicationsByContact(selectedContact.id)}
          onClose={() => {
            setShowContactModal(false);
            setSelectedContact(null);
          }}
          onSendDocument={() => {
            setShowContactModal(false);
            setShowSendDocModal(true);
          }}
          getStatusColor={getStatusColor}
          getStatusIcon={getStatusIcon}
        />
      )}

      {/* Send Document Modal */}
      {showSendDocModal && selectedContact && (
        <SendDocumentModal
          contact={selectedContact}
          templates={templates}
          onClose={() => {
            setShowSendDocModal(false);
            setSelectedContact(null);
          }}
          onSend={async (templateId, customFields) => {
            try {
              await sendDocument(selectedContact.id, templateId, {
                type: 'contract',
                customFields,
              });
              console.log('Document envoyé avec succès!');
              setShowSendDocModal(false);
              setSelectedContact(null);
            } catch (error) {
              console.error(`Erreur: ${error.message}`);
            }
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
    indigo: 'bg-indigo-500',
    amber: 'bg-amber-500',
    green: 'bg-green-500',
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

function TabButton({ active, onClick, icon: Icon, label, count }) {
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
      <span className={`px-2 py-0.5 rounded-full text-xs ${
        active ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'
      }`}>
        {count}
      </span>
    </button>
  );
}

function ContactsTab({ contacts, searchQuery, setSearchQuery, filterType, setFilterType, onSelectContact, onSendDocument, getTypeIcon }) {
  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher un contact..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">Tous les types</option>
          <option value="student">Étudiants</option>
          <option value="parent">Parents</option>
          <option value="partner">Partenaires</option>
          <option value="company">Entreprises</option>
        </select>
      </div>

      {/* Contacts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contacts.map(contact => {
          const TypeIcon = getTypeIcon(contact.type);
          return (
            <div
              key={contact.id}
              className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => onSelectContact(contact)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-violet-500 rounded-lg flex items-center justify-center text-white font-semibold">
                    {contact.firstName?.[0]}{contact.lastName?.[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {contact.firstName} {contact.lastName}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <TypeIcon size={12} />
                      <span className="capitalize">{contact.type || 'Contact'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1 text-sm text-gray-600 mb-3">
                {contact.email && (
                  <div className="flex items-center gap-2">
                    <Mail size={14} />
                    <span className="truncate">{contact.email}</span>
                  </div>
                )}
                {contact.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={14} />
                    <span>{contact.phone}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex gap-1">
                  {contact.tags?.slice(0, 2).map((tag, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSendDocument(contact);
                  }}
                  className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  title="Envoyer un document"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {contacts.length === 0 && (
        <div className="text-center py-12">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun contact trouvé</p>
        </div>
      )}
    </div>
  );
}

function DocumentsTab({ documents, contacts, onSyncStatus, getStatusColor, getStatusIcon }) {
  const [previewDocument, setPreviewDocument] = useState(null);

  return (
    <div className="space-y-4">
      {documents.length === 0 ? (
        <div className="text-center py-12">
          <FileText size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun document envoyé</p>
        </div>
      ) : (
        <>
          {/* Preview Modal */}
          {previewDocument && (
            <DocumentPreviewModal
              document={previewDocument}
              contact={contacts.find(c => c.id === previewDocument.contactId)}
              onClose={() => setPreviewDocument(null)}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
            />
          )}

          <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Document</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Contact</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Statut</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Envoyé le</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {documents.map(doc => {
                const contact = contacts.find(c => c.id === doc.contactId);
                const StatusIcon = getStatusIcon(doc.status);

                return (
                  <tr
                    key={doc.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => setPreviewDocument(doc)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText size={18} className="text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900">{doc.templateName}</p>
                          <p className="text-xs text-gray-500 capitalize">{doc.type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {contact && (
                        <div>
                          <p className="font-medium text-gray-900">
                            {contact.firstName} {contact.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{contact.email}</p>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${getStatusColor(doc.status)}`}>
                        <StatusIcon size={14} />
                        <span className="capitalize">{doc.status}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(doc.sentAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSyncStatus(doc.id);
                          }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Synchroniser le statut"
                        >
                          <RefreshCw size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewDocument(doc);
                          }}
                          className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Prévisualiser"
                        >
                          <Eye size={16} />
                        </button>
                        {doc.downloadUrl && (
                          <a
                            href={doc.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Télécharger"
                          >
                            <Download size={16} />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </>
      )}
    </div>
  );
}

function TemplatesTab({ templates, onSyncTemplates, syncing }) {
  return (
    <div className="space-y-4">
      {templates.length === 0 ? (
        <div className="text-center py-12">
          <FileSignature size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">Aucun template disponible</p>
          <button
            onClick={onSyncTemplates}
            disabled={syncing}
            className="px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            Synchroniser depuis DocuSeal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map(template => (
            <div
              key={template.id}
              className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FileSignature size={20} className="text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{template.name}</h3>
                  <p className="text-xs text-gray-500">
                    DocuSeal ID: {template.docusealId}
                  </p>
                </div>
              </div>

              <div className="text-sm text-gray-600">
                <p className="flex items-center gap-2">
                  <Calendar size={14} />
                  Créé le {new Date(template.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>

              {template.fields && template.fields.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-2">
                    {template.fields.length} champ(s) personnalisable(s)
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContactModal({ contact, documents, communications, onClose, onSendDocument, getStatusColor, getStatusIcon }) {
  const { getContactHistory } = useCrmStore();
  const history = getContactHistory(contact.id);

  // Fonction pour obtenir l'icône appropriée selon le type d'événement
  const getEventIcon = (type) => {
    switch (type) {
      case 'contact_created': return UserPlus;
      case 'contact_updated': return Edit;
      case 'document_sent': return Send;
      case 'document_viewed': return Eye;
      case 'document_signed': return CheckCircle;
      case 'communication': return MessageSquare;
      default: return Clock;
    }
  };

  // Fonction pour obtenir la couleur selon le type d'événement
  const getEventColor = (type) => {
    switch (type) {
      case 'contact_created': return 'bg-blue-100 text-blue-600';
      case 'contact_updated': return 'bg-purple-100 text-purple-600';
      case 'document_sent': return 'bg-indigo-100 text-indigo-600';
      case 'document_viewed': return 'bg-yellow-100 text-yellow-600';
      case 'document_signed': return 'bg-green-100 text-green-600';
      case 'communication': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {contact.firstName} {contact.lastName}
            </h2>
            <p className="text-sm text-gray-500 capitalize">{contact.type || 'Contact'}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Contact Info */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm text-gray-500 mb-1">Email</p>
              <p className="font-medium text-gray-900">{contact.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Téléphone</p>
              <p className="font-medium text-gray-900">{contact.phone || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Programme</p>
              <p className="font-medium text-gray-900">{contact.program || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Tags</p>
              <div className="flex flex-wrap gap-1">
                {contact.tags && contact.tags.length > 0 ? (
                  contact.tags.map((tag, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-400 text-sm">-</span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={onSendDocument}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
            >
              <Send size={18} />
              Envoyer un Document
            </button>
          </div>

          {/* Timeline / Historique */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock size={18} />
              Historique Complet ({history.length} événements)
            </h3>

            {history.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">Aucun historique disponible</p>
            ) : (
              <div className="relative">
                {/* Ligne verticale */}
                <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-200"></div>

                {/* Événements */}
                <div className="space-y-4">
                  {history.map((event, index) => {
                    const EventIcon = getEventIcon(event.type);
                    const eventColor = getEventColor(event.type);

                    return (
                      <div key={event.id} className="relative flex gap-4">
                        {/* Icône */}
                        <div className={`w-10 h-10 rounded-full ${eventColor} flex items-center justify-center flex-shrink-0 relative z-10`}>
                          <EventIcon size={18} />
                        </div>

                        {/* Contenu */}
                        <div className="flex-1 pb-4">
                          <div className="bg-white border border-gray-200 rounded-xl p-4 hover:border-primary-200 transition-colors">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-gray-900">{event.title}</h4>
                              <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                                {new Date(event.date).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">{event.description}</p>

                            {/* Métadonnées */}
                            {event.metadata && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {event.metadata.status && (
                                  <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor(event.metadata.status)}`}>
                                    {event.metadata.status}
                                  </span>
                                )}
                                {event.metadata.viewUrl && (
                                  <a
                                    href={event.metadata.viewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                                  >
                                    <ExternalLink size={12} />
                                    Voir le document
                                  </a>
                                )}
                                {event.metadata.downloadUrl && (
                                  <a
                                    href={event.metadata.downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-green-600 hover:underline flex items-center gap-1"
                                  >
                                    <Download size={12} />
                                    Télécharger
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SendDocumentModal({ contact, templates, onClose, onSend }) {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [customFields, setCustomFields] = useState({});
  const { autoMapContactToFields } = useCrmStore();

  const template = templates.find(t => t.id === selectedTemplate);

  // Auto-remplir les champs quand le template change
  React.useEffect(() => {
    if (template && template.fields && template.fields.length > 0) {
      const autoMapped = autoMapContactToFields(contact, template.fields);
      setCustomFields(autoMapped);
    } else {
      setCustomFields({});
    }
  }, [selectedTemplate, contact, template]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full">
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Envoyer un Document
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Contact Info */}
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-sm text-gray-500 mb-1">Destinataire</p>
            <p className="font-semibold text-gray-900">
              {contact.firstName} {contact.lastName}
            </p>
            <p className="text-sm text-gray-600">{contact.email}</p>
          </div>

          {/* Template Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Template de Document
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Sélectionner un template...</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} (ID: {t.id})
                </option>
              ))}
            </select>
          </div>

          {/* Custom Fields */}
          {template && template.fields && template.fields.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Champs du Document ({template.fields.length})
                </label>
                <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                  ✓ Auto-remplis
                </span>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {template.fields.map((field, idx) => {
                  const isAutoFilled = customFields[field.name] && customFields[field.name] !== '';

                  return (
                    <div key={idx} className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field.name}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                        {isAutoFilled && (
                          <span className="ml-2 text-xs text-green-600">✓ Auto-rempli</span>
                        )}
                      </label>
                      <input
                        type={field.type === 'date' ? 'date' : 'text'}
                        value={customFields[field.name] || ''}
                        onChange={(e) => setCustomFields({ ...customFields, [field.name]: e.target.value })}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                          isAutoFilled ? 'border-green-200 bg-green-50' : 'border-gray-200'
                        }`}
                        placeholder={field.defaultValue || `Entrez ${field.name}...`}
                        required={field.required}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Type: {field.type || 'text'} {field.role && `• Rôle: ${field.role}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Info si pas de champs */}
          {template && (!template.fields || template.fields.length === 0) && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm text-blue-800">
                ℹ️ Ce template n'a pas de champs personnalisables. Le document sera envoyé tel quel.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={() => {
                if (selectedTemplate) {
                  console.log('Sending with templateId:', selectedTemplate);
                  console.log('Available templates:', templates);
                  onSend(selectedTemplate, customFields);
                }
              }}
              disabled={!selectedTemplate}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Envoyer par Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== DOCUMENT PREVIEW MODAL =====
function DocumentPreviewModal({ document, contact, onClose, getStatusColor, getStatusIcon }) {
  const StatusIcon = getStatusIcon(document.status);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-1">{document.templateName}</h2>
            <p className="text-sm text-gray-600">
              {contact?.firstName} {contact?.lastName} • {contact?.email}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 ${getStatusColor(document.status)}`}>
              <StatusIcon size={14} />
              {document.status === 'sent' && 'Envoyé'}
              {document.status === 'viewed' && 'Consulté'}
              {document.status === 'signed' && 'Signé'}
              {document.status === 'completed' && 'Terminé'}
              {document.status === 'declined' && 'Refusé'}
            </span>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Metadata */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex gap-6 text-sm">
          <div>
            <span className="text-gray-500">Envoyé le:</span>{' '}
            <span className="font-medium">{new Date(document.sentAt).toLocaleString('fr-FR')}</span>
          </div>
          {document.viewedAt && (
            <div>
              <span className="text-gray-500">Consulté le:</span>{' '}
              <span className="font-medium">{new Date(document.viewedAt).toLocaleString('fr-FR')}</span>
            </div>
          )}
          {document.signedAt && (
            <div>
              <span className="text-gray-500">Signé le:</span>{' '}
              <span className="font-medium">{new Date(document.signedAt).toLocaleString('fr-FR')}</span>
            </div>
          )}
        </div>

        {/* Document Preview */}
        <div className="flex-1 overflow-hidden p-6">
          {document.viewUrl ? (
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200">
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileText size={40} className="text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Document prêt à consulter</h3>
                <p className="text-gray-600 mb-6 max-w-md">
                  Le document "{document.templateName}" est disponible. Cliquez sur le bouton ci-dessous pour l'ouvrir dans un nouvel onglet.
                </p>
                <button
                  onClick={() => window.open(getDocumentUrl(document.viewUrl), '_blank')}
                  className="px-8 py-4 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-3 mx-auto text-lg font-semibold"
                >
                  <ExternalLink size={24} />
                  Ouvrir le document
                </button>
                <p className="text-sm text-gray-500 mt-4">
                  Le document s'ouvrira dans un nouvel onglet de votre navigateur
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-50 rounded-xl border border-gray-200">
              <div className="text-center">
                <FileText size={48} className="mx-auto text-gray-400 mb-3" />
                <p className="text-gray-600">Aperçu non disponible</p>
                <p className="text-sm text-gray-500 mt-1">Le document n'a pas encore été généré</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer with Auto-filled Fields */}
        {document.customFields && Object.keys(document.customFields).length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Champs remplis automatiquement:</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(document.customFields).map(([key, value]) => (
                <span
                  key={key}
                  className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm border border-green-200"
                >
                  <span className="font-medium">{key}:</span> {value}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="px-6 py-4 border-t border-gray-200 flex gap-3">
          {document.viewUrl && (
            <>
              <button
                onClick={() => window.open(getDocumentUrl(document.viewUrl), '_blank')}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors flex items-center gap-2"
              >
                <ExternalLink size={16} />
                Ouvrir dans un nouvel onglet
              </button>
              {document.downloadUrl && (
                <button
                  onClick={() => window.open(document.downloadUrl, '_blank')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Download size={16} />
                  Télécharger
                </button>
              )}
            </>
          )}
          <button
            onClick={onClose}
            className="ml-auto px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
