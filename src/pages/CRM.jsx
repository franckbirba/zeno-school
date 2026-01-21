import React, { useState, useEffect } from 'react';
import { useCrmStore } from '../store/crmStore';
import { useAppStore } from '../store/appStore';
import { useApiStore } from '../store/apiStore';
import FilloutCSVImporter from '../components/FilloutCSVImporter';
import { getApiUrl } from '../config/api';
import {
  Users, FileText, Send, Eye, CheckCircle, XCircle,
  Clock, Download, RefreshCw, Plus, Search, Filter,
  Building2, UserCircle, Mail, Phone, Tag, Calendar,
  FileSignature, AlertCircle, TrendingUp, Briefcase,
  GraduationCap, UserPlus, Edit, MessageSquare, X, ExternalLink,
  Upload, File, User, Home, MapPin, Cake, Flag, Heart,
  CreditCard, BookOpen, CheckCircle2, ChevronLeft, ChevronRight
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
    loadUnifiedContacts,
  } = useCrmStore();

  const [selectedContact, setSelectedContact] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showSendDocModal, setShowSendDocModal] = useState(false);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [showCSVImporter, setShowCSVImporter] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [syncing, setSyncing] = useState(false);
  const [syncConflicts, setSyncConflicts] = useState([]);
  const [showConflictsModal, setShowConflictsModal] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);

  const stats = getCrmStats();

  // Charger les templates, contacts unifiés et synchroniser les documents au montage
  useEffect(() => {
    const initCRM = async () => {
      setSyncing(true);
      try {
        // Load unified contacts from API (students + candidates + contacts)
        console.log('🔄 Chargement des contacts unifiés depuis API...');
        const contactsResult = await loadUnifiedContacts();
        console.log(`✅ ${contactsResult.total} contacts chargés (${contactsResult.sources.students} étudiants, ${contactsResult.sources.candidates} candidats, ${contactsResult.sources.contacts} contacts)`);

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
  }, [loadUnifiedContacts, syncTemplates, syncDocumentsFromDocuSeal]);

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

  // Fonction pour recharger les contacts depuis l'API
  const handleRefreshContacts = async () => {
    setSyncing(true);
    try {
      const result = await loadUnifiedContacts();
      console.log(`✅ ${result.total} contacts rechargés`);
    } catch (error) {
      console.error('Erreur de rechargement des contacts:', error);
    } finally {
      setSyncing(false);
    }
  };

  const filteredContacts = searchQuery
    ? searchContacts(searchQuery)
    : filterType === 'all'
    ? contacts
    : contacts.filter(c => c.type === filterType);

  // Pagination calculations
  const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedContacts = filteredContacts.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterType]);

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
      case 'candidate': return UserPlus;
      case 'lead': return TrendingUp;
      case 'partner': return Briefcase;
      case 'alumni': return GraduationCap;
      case 'staff': return Users;
      case 'company': return Building2;
      default: return Users;
    }
  };

  // Résoudre un conflit en appliquant la nouvelle valeur
  const resolveConflict = (contactId, field, newValue) => {
    updateContact(contactId, { [field]: newValue });

    // Retirer ce conflit de la liste
    setSyncConflicts(prev =>
      prev.map(conflict => {
        if (conflict.contactId === contactId) {
          return {
            ...conflict,
            conflicts: conflict.conflicts.filter(c => c.field !== field)
          };
        }
        return conflict;
      }).filter(conflict => conflict.conflicts.length > 0)
    );
  };

  // Ignorer un conflit (garder la valeur existante)
  const ignoreConflict = (contactId, field) => {
    setSyncConflicts(prev =>
      prev.map(conflict => {
        if (conflict.contactId === contactId) {
          return {
            ...conflict,
            conflicts: conflict.conflicts.filter(c => c.field !== field)
          };
        }
        return conflict;
      }).filter(conflict => conflict.conflicts.length > 0)
    );
  };

  // Résoudre tous les conflits pour un contact (appliquer toutes les nouvelles valeurs)
  const resolveAllForContact = (contactId) => {
    const conflict = syncConflicts.find(c => c.contactId === contactId);
    if (conflict) {
      const updates = {};
      conflict.conflicts.forEach(c => {
        updates[c.field] = c.newValue;
      });
      updateContact(contactId, updates);

      setSyncConflicts(prev => prev.filter(c => c.contactId !== contactId));
    }
  };

  // Ignorer tous les conflits pour un contact (garder toutes les valeurs existantes)
  const ignoreAllForContact = (contactId) => {
    setSyncConflicts(prev => prev.filter(c => c.contactId !== contactId));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Contacts</h1>
          <p className="text-gray-500 mt-1">
            Vue centralisée de tous les contacts : étudiants, parents, candidats, partenaires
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
            onClick={handleRefreshContacts}
            disabled={syncing}
            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            title="Recharger tous les contacts (étudiants, candidats, contacts)"
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
            Rafraîchir Contacts
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCSVImporter(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
            >
              <Upload size={18} />
              Importer CSV Fillout
            </button>
            <button
              onClick={() => setShowAddContactModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
            >
              <UserPlus size={18} />
              Ajouter un Contact
            </button>
          </div>
        </div>
      </div>

      {/* Stats by Contact Type */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <StatCard
          icon={Users}
          label="Total Contacts"
          value={stats.totalContacts}
          color="blue"
        />
        <StatCard
          icon={GraduationCap}
          label="Étudiants"
          value={contacts.filter(c => c.type === 'student').length}
          color="indigo"
        />
        <StatCard
          icon={UserCircle}
          label="Parents"
          value={contacts.filter(c => c.type === 'parent').length}
          color="violet"
        />
        <StatCard
          icon={Briefcase}
          label="Partenaires"
          value={contacts.filter(c => c.type === 'partner').length}
          color="amber"
        />
        <StatCard
          icon={FileText}
          label="Documents"
          value={stats.totalDocuments}
          color="green"
        />
      </div>

      {/* Main Contacts View */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6">
          <ContactsTab
            contacts={paginatedContacts}
            totalContacts={filteredContacts.length}
            currentPage={currentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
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
            syncConflicts={syncConflicts}
            showConflictsModal={showConflictsModal}
            setShowConflictsModal={setShowConflictsModal}
            resolveConflict={resolveConflict}
            ignoreConflict={ignoreConflict}
            resolveAllForContact={resolveAllForContact}
            ignoreAllForContact={ignoreAllForContact}
          />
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
          onSend={async (templateId, customFields, emailTemplateId, emailOptions) => {
            try {
              await sendDocument(selectedContact.id, templateId, {
                type: 'contract',
                customFields,
                emailTemplateId: emailTemplateId || undefined, // Only pass if not empty
                emailOptions: emailOptions || undefined, // Pass from/fromName
              });
              console.log('Document envoyé avec succès!');
              if (emailTemplateId) {
                console.log('Email d\'invitation envoyé avec le template:', emailTemplateId);
                console.log('From:', emailOptions?.from, emailOptions?.fromName);
              }
              setShowSendDocModal(false);
              setSelectedContact(null);
            } catch (error) {
              console.error(`Erreur: ${error.message}`);
            }
          }}
        />
      )}

      {/* Add Contact Modal */}
      {showAddContactModal && (
        <AddContactModal
          onClose={() => setShowAddContactModal(false)}
          onSave={(newContact) => {
            addContact(newContact);
            setShowAddContactModal(false);
          }}
        />
      )}

      {/* CSV Importer Modal */}
      {showCSVImporter && (
        <FilloutCSVImporter
          onClose={() => setShowCSVImporter(false)}
          onImportComplete={(result) => {
            console.log('Import completed:', result);
            setShowCSVImporter(false);
            // Rafraîchir la liste des contacts
            setTimeout(() => {
              window.location.reload();
            }, 500);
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
    violet: 'bg-violet-500',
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

function ContactsTab({
  contacts,
  totalContacts,
  currentPage,
  totalPages,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  searchQuery,
  setSearchQuery,
  filterType,
  setFilterType,
  onSelectContact,
  onSendDocument,
  getTypeIcon,
  syncConflicts,
  showConflictsModal,
  setShowConflictsModal,
  resolveConflict,
  ignoreConflict,
  resolveAllForContact,
  ignoreAllForContact
}) {
  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher un contact (nom, email, téléphone)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[180px]"
        >
          <option value="all">Tous les types</option>
          <option value="student">Étudiants</option>
          <option value="parent">Parents</option>
          <option value="candidate">Candidats</option>
          <option value="lead">Leads</option>
          <option value="partner">Partenaires</option>
          <option value="alumni">Alumni</option>
          <option value="staff">Staff</option>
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
                <div className="flex items-center gap-1">
                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Envoyer un email"
                    >
                      <Mail size={16} />
                    </a>
                  )}
                  {contact.phone && (
                    <a
                      href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="WhatsApp"
                    >
                      <MessageSquare size={16} />
                    </a>
                  )}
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

      {/* Modal de résolution des conflits */}
      {showConflictsModal && syncConflicts.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 bg-amber-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertCircle className="text-amber-600" size={24} />
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Conflits de synchronisation</h2>
                    <p className="text-sm text-amber-700">
                      {syncConflicts.length} contact{syncConflicts.length > 1 ? 's' : ''} avec des différences détectées
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConflictsModal(false)}
                  className="p-2 hover:bg-amber-100 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {syncConflicts.map((conflict) => (
                <div key={conflict.contactId} className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                  {/* Contact Header */}
                  <div className="px-4 py-3 bg-white border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{conflict.contactName}</h3>
                        <p className="text-sm text-gray-500">{conflict.email}</p>
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                        {conflict.type}
                      </span>
                    </div>
                  </div>

                  {/* Conflicts List */}
                  <div className="p-4 space-y-3">
                    {conflict.conflicts.map((fieldConflict) => (
                      <div key={fieldConflict.field} className="bg-white rounded-lg border border-gray-200 p-4">
                        <div className="flex items-start justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">{fieldConflict.label}</span>
                          <span className="text-xs text-amber-600 font-medium">Conflit détecté</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-3">
                          {/* Valeur actuelle */}
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                            <p className="text-xs font-medium text-red-700 mb-1">Valeur actuelle (CRM)</p>
                            <p className="text-sm text-gray-900">{fieldConflict.oldValue || <span className="italic text-gray-400">Vide</span>}</p>
                          </div>

                          {/* Nouvelle valeur */}
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <p className="text-xs font-medium text-green-700 mb-1">Nouvelle valeur (Airtable)</p>
                            <p className="text-sm text-gray-900">{fieldConflict.newValue}</p>
                          </div>
                        </div>

                        {/* Actions pour ce champ */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => resolveConflict(conflict.contactId, fieldConflict.field, fieldConflict.newValue)}
                            className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                          >
                            ✓ Appliquer Airtable
                          </button>
                          <button
                            onClick={() => ignoreConflict(conflict.contactId, fieldConflict.field)}
                            className="flex-1 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                          >
                            Garder CRM
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Actions globales pour ce contact */}
                  <div className="px-4 py-3 bg-gray-100 border-t border-gray-200 flex gap-2">
                    <button
                      onClick={() => resolveAllForContact(conflict.contactId)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      Tout appliquer depuis Airtable
                    </button>
                    <button
                      onClick={() => ignoreAllForContact(conflict.contactId)}
                      className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                    >
                      Tout garder du CRM
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
              <p className="text-sm text-gray-600">
                {syncConflicts.length} contact{syncConflicts.length > 1 ? 's' : ''} en attente de résolution
              </p>
              <button
                onClick={() => setShowConflictsModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-600">
              {totalContacts > 0 ? (
                <>
                  Affichage de <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> à{' '}
                  <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalContacts)}</span> sur{' '}
                  <span className="font-medium">{totalContacts}</span> contacts
                </>
              ) : (
                'Aucun contact'
              )}
            </p>
            <select
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value={25}>25 par page</option>
              <option value={50}>50 par page</option>
              <option value={100}>100 par page</option>
              <option value={200}>200 par page</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="flex gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                // Afficher max 5 pages autour de la page courante
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => onPageChange(pageNum)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === pageNum
                        ? 'bg-primary-600 text-white'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ContactModal({ contact, documents, communications, onClose, onSendDocument, getStatusColor, getStatusIcon }) {
  const { getContactHistory, updateContact } = useCrmStore();
  const { students } = useAppStore();
  const history = getContactHistory(contact.id);
  const [activeTab, setActiveTab] = useState('info'); // info, documents, legal, financial, history
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(contact);

  // Trouver l'étudiant lié (pour les parents)
  const linkedStudent = contact.linkedStudentId
    ? students.find(s => s.id === contact.linkedStudentId)
    : null;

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

  const handleSave = () => {
    updateContact(contact.id, formData);
    setIsEditing(false);
  };

  const getDocumentStatusColor = (status) => {
    switch (status) {
      case 'validated': return 'bg-green-100 text-green-700';
      case 'received': return 'bg-blue-100 text-blue-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'missing': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getDocumentStatusIcon = (status) => {
    switch (status) {
      case 'validated': return CheckCircle2;
      case 'received': return Eye;
      case 'pending': return Clock;
      case 'missing': return AlertCircle;
      default: return File;
    }
  };

  // Si c'est un étudiant, afficher les onglets détaillés
  const isStudent = contact.type === 'student' || contact.type === 'candidate';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {contact.firstName} {contact.lastName}
              </h2>
              <p className="text-sm text-gray-500 capitalize">{contact.type || 'Contact'}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Edit size={16} />
                {isEditing ? 'Annuler' : 'Modifier'}
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Tabs pour étudiants */}
          {isStudent && (
            <div className="flex gap-2 border-b border-gray-200 -mb-px">
              <button
                onClick={() => setActiveTab('info')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'info'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <User size={16} />
                  Informations
                </div>
              </button>
              <button
                onClick={() => setActiveTab('documents')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'documents'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <File size={16} />
                  Documents Admin
                </div>
              </button>
              <button
                onClick={() => setActiveTab('legal')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'legal'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <UserCircle size={16} />
                  Repr. Légal
                </div>
              </button>
              <button
                onClick={() => setActiveTab('financial')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'financial'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CreditCard size={16} />
                  Repr. Financier
                </div>
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'history'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  Historique
                </div>
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isStudent ? (
            // TAB-BASED VIEW FOR STUDENTS
            <div className="space-y-6">
              {/* INFO TAB */}
              {activeTab === 'info' && (
                <div className="space-y-6">
                  {/* Personal Information */}
                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-4">Informations Personnelles</h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Email</label>
                        {isEditing ? (
                          <input
                            type="email"
                            value={formData.email || ''}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.email || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Téléphone</label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={formData.phone || ''}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.phone || '-'}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">WhatsApp</label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={formData.whatsapp || ''}
                            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.whatsapp || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Genre</label>
                        {isEditing ? (
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="gender"
                                value="M"
                                checked={formData.gender === 'M'}
                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                className="text-primary-600"
                              />
                              <span className="text-sm">M</span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="gender"
                                value="F"
                                checked={formData.gender === 'F'}
                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                className="text-primary-600"
                              />
                              <span className="text-sm">F</span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="gender"
                                value="Autre"
                                checked={formData.gender === 'Autre'}
                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                className="text-primary-600"
                              />
                              <span className="text-sm">Autre</span>
                            </label>
                          </div>
                        ) : (
                          <p className="font-medium text-gray-900">{contact.gender || '-'}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Date de naissance</label>
                        {isEditing ? (
                          <input
                            type="date"
                            value={formData.birthDate || ''}
                            onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.birthDate || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Lieu de naissance</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.birthPlace || ''}
                            onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.birthPlace || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Nationalité</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.nationality || ''}
                            onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.nationality || '-'}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Numéro étudiant</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.studentNumber || ''}
                            onChange={(e) => setFormData({ ...formData, studentNumber: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.studentNumber || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Situation matrimoniale</label>
                        {isEditing ? (
                          <select
                            value={formData.maritalStatus || ''}
                            onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          >
                            <option value="">Sélectionner...</option>
                            <option value="Célibataire">Célibataire</option>
                            <option value="Marié(e)">Marié(e)</option>
                            <option value="Divorcé(e)">Divorcé(e)</option>
                            <option value="Veuf(ve)">Veuf(ve)</option>
                          </select>
                        ) : (
                          <p className="font-medium text-gray-900">{contact.maritalStatus || '-'}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-4">Adresse</h3>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Rue</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.address?.street || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), street: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      ) : (
                        <p className="font-medium text-gray-900">{contact.address?.street || '-'}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Ville</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.address?.city || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              address: { ...(formData.address || {}), city: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.address?.city || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Pays</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.address?.country || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              address: { ...(formData.address || {}), country: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.address?.country || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Code postal</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.address?.postalCode || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              address: { ...(formData.address || {}), postalCode: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.address?.postalCode || '-'}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-3 gap-3">
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                      >
                        <Mail size={18} />
                        Email
                      </a>
                    )}
                    {(contact.whatsapp || contact.phone) && (
                      <a
                        href={`https://wa.me/${(contact.whatsapp || contact.phone).replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
                      >
                        <MessageSquare size={18} />
                        WhatsApp
                      </a>
                    )}
                    <button
                      onClick={onSendDocument}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
                    >
                      <Send size={18} />
                      Envoyer Document
                    </button>
                  </div>
                </div>
              )}

              {/* DOCUMENTS TAB */}
              {activeTab === 'documents' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Documents Administratifs</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Pièce d'identité */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <File size={20} className="text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Pièce d'identité</h4>
                            <p className="text-xs text-gray-500">CNI / Passeport</p>
                          </div>
                        </div>
                        {contact.administrativeDocuments?.identityCard && (
                          (() => {
                            const StatusIcon = getDocumentStatusIcon(contact.administrativeDocuments.identityCard.status);
                            return (
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${getDocumentStatusColor(contact.administrativeDocuments.identityCard.status)}`}>
                                <StatusIcon size={12} />
                                {contact.administrativeDocuments.identityCard.status}
                              </span>
                            );
                          })()
                        )}
                      </div>
                      <button className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-white transition-colors text-sm">
                        <Upload size={16} />
                        Téléverser
                      </button>
                    </div>

                    {/* Justificatif de domicile */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <Home size={20} className="text-green-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Justificatif de domicile</h4>
                            <p className="text-xs text-gray-500">Facture / Attestation</p>
                          </div>
                        </div>
                        {contact.administrativeDocuments?.proofOfAddress && (
                          (() => {
                            const StatusIcon = getDocumentStatusIcon(contact.administrativeDocuments.proofOfAddress.status);
                            return (
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${getDocumentStatusColor(contact.administrativeDocuments.proofOfAddress.status)}`}>
                                <StatusIcon size={12} />
                                {contact.administrativeDocuments.proofOfAddress.status}
                              </span>
                            );
                          })()
                        )}
                      </div>
                      <button className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-white transition-colors text-sm">
                        <Upload size={16} />
                        Téléverser
                      </button>
                    </div>

                    {/* Attestation Bac */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <GraduationCap size={20} className="text-indigo-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Attestation Bac</h4>
                            <p className="text-xs text-gray-500">Diplôme / Relevé</p>
                          </div>
                        </div>
                        {contact.administrativeDocuments?.baccalaureatCertificate && (
                          (() => {
                            const StatusIcon = getDocumentStatusIcon(contact.administrativeDocuments.baccalaureatCertificate.status);
                            return (
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${getDocumentStatusColor(contact.administrativeDocuments.baccalaureatCertificate.status)}`}>
                                <StatusIcon size={12} />
                                {contact.administrativeDocuments.baccalaureatCertificate.status}
                              </span>
                            );
                          })()
                        )}
                      </div>
                      <button className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-white transition-colors text-sm">
                        <Upload size={16} />
                        Téléverser
                      </button>
                    </div>

                    {/* Acte de naissance */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Cake size={20} className="text-purple-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Acte de naissance</h4>
                            <p className="text-xs text-gray-500">Original / Copie</p>
                          </div>
                        </div>
                        {contact.administrativeDocuments?.birthCertificate && (
                          (() => {
                            const StatusIcon = getDocumentStatusIcon(contact.administrativeDocuments.birthCertificate.status);
                            return (
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${getDocumentStatusColor(contact.administrativeDocuments.birthCertificate.status)}`}>
                                <StatusIcon size={12} />
                                {contact.administrativeDocuments.birthCertificate.status}
                              </span>
                            );
                          })()
                        )}
                      </div>
                      <button className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-white transition-colors text-sm">
                        <Upload size={16} />
                        Téléverser
                      </button>
                    </div>

                    {/* Photo d'identité */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                            <User size={20} className="text-amber-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Photo d'identité</h4>
                            <p className="text-xs text-gray-500">Format JPG/PNG</p>
                          </div>
                        </div>
                        {contact.administrativeDocuments?.photo && (
                          (() => {
                            const StatusIcon = getDocumentStatusIcon(contact.administrativeDocuments.photo.status);
                            return (
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${getDocumentStatusColor(contact.administrativeDocuments.photo.status)}`}>
                                <StatusIcon size={12} />
                                {contact.administrativeDocuments.photo.status}
                              </span>
                            );
                          })()
                        )}
                      </div>
                      <button className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-white transition-colors text-sm">
                        <Upload size={16} />
                        Téléverser
                      </button>
                    </div>
                  </div>

                  {/* Autres documents */}
                  {contact.administrativeDocuments?.otherDocuments && contact.administrativeDocuments.otherDocuments.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-medium text-gray-900 mb-3">Autres documents</h4>
                      <div className="space-y-2">
                        {contact.administrativeDocuments.otherDocuments.map((doc, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <File size={18} className="text-gray-400" />
                              <span className="text-sm text-gray-900">{doc.name}</span>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getDocumentStatusColor(doc.status)}`}>
                              {doc.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* LEGAL TAB */}
              {activeTab === 'legal' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Représentant Légal</h3>

                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Prénom</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.legalGuardian?.firstName || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              legalGuardian: { ...(formData.legalGuardian || {}), firstName: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.legalGuardian?.firstName || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Nom</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.legalGuardian?.lastName || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              legalGuardian: { ...(formData.legalGuardian || {}), lastName: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.legalGuardian?.lastName || '-'}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Lien de parenté</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.legalGuardian?.relationship || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            legalGuardian: { ...(formData.legalGuardian || {}), relationship: e.target.value }
                          })}
                          placeholder="Père, Mère, Tuteur, etc."
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      ) : (
                        <p className="font-medium text-gray-900">{contact.legalGuardian?.relationship || '-'}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Email</label>
                        {isEditing ? (
                          <input
                            type="email"
                            value={formData.legalGuardian?.email || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              legalGuardian: { ...(formData.legalGuardian || {}), email: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.legalGuardian?.email || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Téléphone</label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={formData.legalGuardian?.phone || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              legalGuardian: { ...(formData.legalGuardian || {}), phone: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.legalGuardian?.phone || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">WhatsApp</label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={formData.legalGuardian?.whatsapp || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              legalGuardian: { ...(formData.legalGuardian || {}), whatsapp: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.legalGuardian?.whatsapp || '-'}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Adresse</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.legalGuardian?.address || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            legalGuardian: { ...(formData.legalGuardian || {}), address: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      ) : (
                        <p className="font-medium text-gray-900">
                          {contact.legalGuardian?.address
                            ? [
                                contact.legalGuardian.address.street,
                                contact.legalGuardian.address.city,
                                contact.legalGuardian.address.postalCode,
                                contact.legalGuardian.address.country
                              ].filter(Boolean).join(', ')
                            : '-'}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Profession</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.legalGuardian?.occupation || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            legalGuardian: { ...(formData.legalGuardian || {}), occupation: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      ) : (
                        <p className="font-medium text-gray-900">{contact.legalGuardian?.occupation || '-'}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* FINANCIAL TAB */}
              {activeTab === 'financial' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Représentant Financier</h3>

                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Prénom</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.financialGuardian?.firstName || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              financialGuardian: { ...(formData.financialGuardian || {}), firstName: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.financialGuardian?.firstName || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Nom</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.financialGuardian?.lastName || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              financialGuardian: { ...(formData.financialGuardian || {}), lastName: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.financialGuardian?.lastName || '-'}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Lien de parenté</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.financialGuardian?.relationship || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            financialGuardian: { ...(formData.financialGuardian || {}), relationship: e.target.value }
                          })}
                          placeholder="Père, Mère, Tuteur, etc."
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      ) : (
                        <p className="font-medium text-gray-900">{contact.financialGuardian?.relationship || '-'}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Email</label>
                        {isEditing ? (
                          <input
                            type="email"
                            value={formData.financialGuardian?.email || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              financialGuardian: { ...(formData.financialGuardian || {}), email: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.financialGuardian?.email || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Téléphone</label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={formData.financialGuardian?.phone || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              financialGuardian: { ...(formData.financialGuardian || {}), phone: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.financialGuardian?.phone || '-'}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">WhatsApp</label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={formData.financialGuardian?.whatsapp || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              financialGuardian: { ...(formData.financialGuardian || {}), whatsapp: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        ) : (
                          <p className="font-medium text-gray-900">{contact.financialGuardian?.whatsapp || '-'}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Adresse</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.financialGuardian?.address || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            financialGuardian: { ...(formData.financialGuardian || {}), address: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      ) : (
                        <p className="font-medium text-gray-900">
                          {contact.financialGuardian?.address
                            ? [
                                contact.financialGuardian.address.street,
                                contact.financialGuardian.address.city,
                                contact.financialGuardian.address.postalCode,
                                contact.financialGuardian.address.country
                              ].filter(Boolean).join(', ')
                            : '-'}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Profession</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.financialGuardian?.occupation || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            financialGuardian: { ...(formData.financialGuardian || {}), occupation: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      ) : (
                        <p className="font-medium text-gray-900">{contact.financialGuardian?.occupation || '-'}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* HISTORY TAB */}
              {activeTab === 'history' && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Clock size={18} />
                    Historique Complet ({history.length} événements)
                  </h3>

                  {history.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-8">Aucun historique disponible</p>
                  ) : (
                    <div className="relative">
                      <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-200"></div>

                      <div className="space-y-4">
                        {history.map((event) => {
                          const EventIcon = getEventIcon(event.type);
                          const eventColor = getEventColor(event.type);

                          return (
                            <div key={event.id} className="relative flex gap-4">
                              <div className={`w-10 h-10 rounded-full ${eventColor} flex items-center justify-center flex-shrink-0 relative z-10`}>
                                <EventIcon size={18} />
                              </div>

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
              )}

              {/* Save Button (when editing) */}
              {isEditing && (
                <div className="flex justify-end pt-4 border-t border-gray-200">
                  <button
                    onClick={handleSave}
                    className="px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
                  >
                    Enregistrer les modifications
                  </button>
                </div>
              )}
            </div>
          ) : (
            // EDITABLE VIEW FOR NON-STUDENTS
            <div className="space-y-6">
              {isEditing ? (
                // EDIT MODE - Form fields
                <>
                  {/* Personal Information */}
                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-4">Informations Personnelles</h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Email</label>
                        <input
                          type="email"
                          value={formData.email || ''}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Téléphone</label>
                        <input
                          type="tel"
                          value={formData.phone || ''}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">WhatsApp</label>
                        <input
                          type="tel"
                          value={formData.whatsapp || ''}
                          onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Genre</label>
                        <div className="flex gap-4 pt-2">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="gender"
                              value="M"
                              checked={formData.gender === 'M'}
                              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                              className="text-primary-600"
                            />
                            <span className="text-sm">M</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="gender"
                              value="F"
                              checked={formData.gender === 'F'}
                              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                              className="text-primary-600"
                            />
                            <span className="text-sm">F</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="gender"
                              value="Autre"
                              checked={formData.gender === 'Autre'}
                              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                              className="text-primary-600"
                            />
                            <span className="text-sm">Autre</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Date de naissance</label>
                        <input
                          type="date"
                          value={formData.birthDate || ''}
                          onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Lieu de naissance</label>
                        <input
                          type="text"
                          value={formData.birthPlace || ''}
                          onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Nationalité</label>
                        <input
                          type="text"
                          value={formData.nationality || ''}
                          onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-4">Adresse</h3>

                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">Rue</label>
                      <input
                        type="text"
                        value={formData.address?.street || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          address: { ...(formData.address || {}), street: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Ville</label>
                        <input
                          type="text"
                          value={formData.address?.city || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), city: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Code postal</label>
                        <input
                          type="text"
                          value={formData.address?.zipCode || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), zipCode: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Pays</label>
                        <input
                          type="text"
                          value={formData.address?.country || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), country: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Company/Position for partners and staff */}
                  {(contact.type === 'partner' || contact.type === 'staff') && (
                    <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                      <h3 className="font-semibold text-gray-900 mb-4">Informations Professionnelles</h3>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-gray-500 mb-1 block">Entreprise</label>
                          <input
                            type="text"
                            value={formData.company || ''}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-500 mb-1 block">Poste</label>
                          <input
                            type="text"
                            value={formData.position || ''}
                            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Save Button */}
                  <div className="flex justify-end">
                    <button
                      onClick={handleSave}
                      className="px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
                    >
                      Enregistrer les modifications
                    </button>
                  </div>
                </>
              ) : (
                // READ MODE - Display information
                <>
                  {/* Contact Info */}
                  <div className="p-4 bg-gray-50 rounded-xl space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Email</p>
                        <p className="font-medium text-gray-900">{contact.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Téléphone</p>
                        <p className="font-medium text-gray-900">{contact.phone || '-'}</p>
                      </div>
                    </div>

                    {contact.whatsapp && (
                      <div className="border-t border-gray-200 pt-3">
                        <p className="text-sm text-gray-500 mb-1">WhatsApp</p>
                        <p className="font-medium text-gray-900">{contact.whatsapp}</p>
                      </div>
                    )}

                    {(contact.gender || contact.birthDate || contact.birthPlace || contact.nationality) && (
                      <div className="border-t border-gray-200 pt-3 grid grid-cols-2 gap-4">
                        {contact.gender && (
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Genre</p>
                            <p className="font-medium text-gray-900">{contact.gender}</p>
                          </div>
                        )}
                        {contact.birthDate && (
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Date de naissance</p>
                            <p className="font-medium text-gray-900">{contact.birthDate}</p>
                          </div>
                        )}
                        {contact.birthPlace && (
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Lieu de naissance</p>
                            <p className="font-medium text-gray-900">{contact.birthPlace}</p>
                          </div>
                        )}
                        {contact.nationality && (
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Nationalité</p>
                            <p className="font-medium text-gray-900">{contact.nationality}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {contact.address && (
                      <div className="border-t border-gray-200 pt-3">
                        <p className="text-sm text-gray-500 mb-1">Adresse</p>
                        <p className="font-medium text-gray-900">
                          {[
                            contact.address.street,
                            contact.address.city,
                            contact.address.zipCode,
                            contact.address.country
                          ].filter(Boolean).join(', ') || '-'}
                        </p>
                      </div>
                    )}

                    {contact.type === 'student' && contact.program && (
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Programme</p>
                        <p className="font-medium text-gray-900">{contact.program}</p>
                      </div>
                    )}

                    {contact.type === 'parent' && linkedStudent && (
                      <div className="border-t border-gray-200 pt-3">
                        <p className="text-sm text-gray-500 mb-2">Étudiant lié</p>
                        <div className="flex items-center gap-3 p-2 bg-white rounded-lg">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-violet-500 rounded-lg flex items-center justify-center text-white font-semibold">
                            {linkedStudent.firstName?.[0]}{linkedStudent.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {linkedStudent.firstName} {linkedStudent.lastName}
                            </p>
                            <p className="text-xs text-gray-500">{linkedStudent.program} - {linkedStudent.year}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {(contact.type === 'partner' || contact.type === 'staff') && (
                      <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-3">
                        {contact.company && (
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Entreprise</p>
                            <p className="font-medium text-gray-900">{contact.company}</p>
                          </div>
                        )}
                        {contact.position && (
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Poste</p>
                            <p className="font-medium text-gray-900">{contact.position}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {contact.tags && contact.tags.length > 0 && (
                      <div className="border-t border-gray-200 pt-3">
                        <p className="text-sm text-gray-500 mb-2">Tags</p>
                        <div className="flex flex-wrap gap-1">
                          {contact.tags.map((tag, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-3 gap-3">
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                      >
                        <Mail size={18} />
                        Email
                      </a>
                    )}
                    {contact.phone && (
                      <a
                        href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
                      >
                        <MessageSquare size={18} />
                        WhatsApp
                      </a>
                    )}
                    <button
                      onClick={onSendDocument}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
                    >
                      <Send size={18} />
                      Document
                    </button>
                  </div>

                  {/* Documents Section */}
                  {documents && documents.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <FileText size={18} />
                        Documents Échangés ({documents.length})
                      </h3>
                      <div className="space-y-2">
                        {documents.map(doc => {
                          const StatusIcon = getStatusIcon(doc.status);
                          return (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                                  <FileText size={18} className="text-primary-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{doc.templateName}</p>
                                  <p className="text-xs text-gray-500">
                                    {new Date(doc.sentAt).toLocaleDateString('fr-FR')}
                                  </p>
                                </div>
                              </div>
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${getStatusColor(doc.status)}`}>
                                <StatusIcon size={14} />
                                <span className="capitalize">{doc.status}</span>
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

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
                        <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-200"></div>

                        <div className="space-y-4">
                          {history.map((event) => {
                            const EventIcon = getEventIcon(event.type);
                            const eventColor = getEventColor(event.type);

                            return (
                              <div key={event.id} className="relative flex gap-4">
                                <div className={`w-10 h-10 rounded-full ${eventColor} flex items-center justify-center flex-shrink-0 relative z-10`}>
                                  <EventIcon size={18} />
                                </div>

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
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SendDocumentModal({ contact, templates, onClose, onSend }) {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('document_signature');
  const [selectedFromEmail, setSelectedFromEmail] = useState('');
  const [fromName, setFromName] = useState('Epitech Africa');
  const [resendDomains, setResendDomains] = useState([]);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [customFields, setCustomFields] = useState({});
  const { autoMapContactToFields } = useCrmStore();

  const template = templates.find(t => t.id === selectedTemplate);

  // Charger les domaines Resend et les templates email au montage du composant
  React.useEffect(() => {
    const loadResendDomains = async () => {
      try {
        const response = await fetch(`${getApiUrl()}/api/resend/domains`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.domains.length > 0) {
            setResendDomains(data.domains);
            setSelectedFromEmail(`noreply@${data.domains[0].name}`);
          }
        }
      } catch (error) {
        console.error('Error loading Resend domains:', error);
      }
    };

    const loadEmailTemplates = async () => {
      try {
        const response = await fetch(`${getApiUrl()}/api/message-templates?type=email&active=true`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.templates.length > 0) {
            setEmailTemplates(data.templates);
            // Auto-sélectionner le template 'document_signature' s'il existe
            const docSignTemplate = data.templates.find(t => t.id === 'document_signature');
            if (docSignTemplate) {
              setSelectedEmailTemplate('document_signature');
            } else if (data.templates.length > 0) {
              setSelectedEmailTemplate(data.templates[0].id);
            }
          }
        }
      } catch (error) {
        console.error('Error loading email templates:', error);
      }
    };

    loadResendDomains();
    loadEmailTemplates();
  }, []);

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

          {/* Email Template Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Template d'Email d'Invitation
            </label>
            <select
              value={selectedEmailTemplate}
              onChange={(e) => setSelectedEmailTemplate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Ne pas envoyer d'email</option>
              {emailTemplates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {emailTemplates.length === 0 ?
                'Chargement des templates...' :
                'Les signataires recevront un email avec le lien pour signer le document'
              }
            </p>
          </div>

          {/* From Email Selection - Only show if email template is selected */}
          {selectedEmailTemplate && resendDomains.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email d'envoi
                </label>
                <select
                  value={selectedFromEmail}
                  onChange={(e) => setSelectedFromEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {resendDomains.map(domain => (
                    <option key={domain.id} value={`noreply@${domain.name}`}>
                      noreply@{domain.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom d'affichage
                </label>
                <input
                  type="text"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Epitech Africa"
                />
              </div>
            </div>
          )}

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
                  console.log('Email template:', selectedEmailTemplate);
                  console.log('From:', selectedFromEmail, fromName);
                  console.log('Available templates:', templates);
                  onSend(selectedTemplate, customFields, selectedEmailTemplate, {
                    from: selectedFromEmail,
                    fromName: fromName,
                  });
                }
              }}
              disabled={!selectedTemplate}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Envoyer {selectedEmailTemplate ? 'avec Email' : 'sans Email'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== ADD CONTACT MODAL =====
function AddContactModal({ onClose, onSave }) {
  const { students } = useAppStore();
  const [formData, setFormData] = useState({
    type: 'parent',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    linkedStudentId: '',
    company: '',
    position: '',
    tags: [],
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    const newContact = {
      id: `contact_${Date.now()}`,
      ...formData,
      createdAt: new Date().toISOString(),
    };

    onSave(newContact);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900">Ajouter un Contact</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type de contact */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de Contact *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            >
              <option value="parent">Parent</option>
              <option value="partner">Partenaire</option>
              <option value="lead">Lead</option>
              <option value="candidate">Candidat</option>
              <option value="alumni">Alumni</option>
              <option value="staff">Staff</option>
            </select>
          </div>

          {/* Nom et Prénom */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prénom *
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom *
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          {/* Email et Téléphone */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="+225 XX XX XX XX XX"
              />
            </div>
          </div>

          {/* Lien avec un étudiant (pour les parents) */}
          {formData.type === 'parent' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Étudiant lié
              </label>
              <select
                value={formData.linkedStudentId}
                onChange={(e) => setFormData({ ...formData, linkedStudentId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Sélectionner un étudiant...</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.firstName} {student.lastName} - {student.program}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Entreprise et Poste (pour les partenaires) */}
          {(formData.type === 'partner' || formData.type === 'staff') && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Entreprise
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Poste
                </label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Notes additionnelles..."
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
              Ajouter le Contact
            </button>
          </div>
        </form>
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
