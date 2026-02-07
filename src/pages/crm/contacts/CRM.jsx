import React, { useState, useEffect } from 'react';
import { useCrmStore } from '../../../store/crmStore';
import FilloutCSVImporter from '../../admissions/candidates/components/FilloutCSVImporter';
import {
  Page,
  PageHeader,
  StatCard,
  StatsGrid,
  LoadingSpinner,
  Inline,
  Card,
  CardContent,
  Button,
  Muted,
} from '../../../components/ui';
import {
  Users, FileText, RefreshCw,
  Building2, UserCircle, Briefcase,
  GraduationCap, UserPlus, TrendingUp,
  Send, Eye, FileSignature, CheckCircle, XCircle, Clock,
} from 'lucide-react';
import {
  ContactsTab,
  ContactModal,
  SendDocumentModal,
  AddContactModal,
} from './components';

export default function CRM() {
  const {
    contacts,
    templates,
    addContact,
    updateContact,
    sendDocument,
    syncTemplates,
    syncDocumentsFromDocuSeal,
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

  // Charger les templates, contacts unifies et synchroniser les documents au montage
  useEffect(() => {
    const initCRM = async () => {
      setSyncing(true);
      try {
        // Load unified contacts from API (students + candidates + contacts)
        console.log('Chargement des contacts unifies depuis API...');
        const contactsResult = await loadUnifiedContacts();
        console.log(`${contactsResult.total} contacts charges (${contactsResult.sources.students} etudiants, ${contactsResult.sources.candidates} candidats, ${contactsResult.sources.contacts} contacts)`);

        // Sync templates
        const templateCount = await syncTemplates();
        console.log(`${templateCount} templates synchronises`);

        // Sync tous les documents depuis DocuSeal
        const docCount = await syncDocumentsFromDocuSeal();
        console.log(`${docCount} documents synchronises depuis DocuSeal`);
      } catch (error) {
        console.error('Erreur d\'initialisation CRM:', error);
      } finally {
        setSyncing(false);
      }
    };

    initCRM();
  }, [loadUnifiedContacts, syncTemplates, syncDocumentsFromDocuSeal]);

  // Fonction pour recharger les contacts depuis l'API
  const handleRefreshContacts = async () => {
    setSyncing(true);
    try {
      const result = await loadUnifiedContacts();
      console.log(`${result.total} contacts recharges`);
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
      case 'sent': return 'info';
      case 'viewed': return 'purple';
      case 'signed': return 'warning';
      case 'completed': return 'success';
      case 'declined': return 'error';
      default: return 'default';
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

  // Resoudre un conflit en appliquant la nouvelle valeur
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

  // Resoudre tous les conflits pour un contact (appliquer toutes les nouvelles valeurs)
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
    <Page>
      {/* Header */}
      <PageHeader
        title="Gestion des Contacts"
        subtitle="Vue centralisee de tous les contacts : etudiants, parents, candidats, partenaires"
        actions={
          <Inline gap={3}>
            {syncing && (
              <Inline gap={2}>
                <LoadingSpinner size="sm" />
                <Muted>Synchronisation...</Muted>
              </Inline>
            )}
            <Button
              variant="ghost"
              icon={RefreshCw}
              onClick={handleRefreshContacts}
              disabled={syncing}
              size="sm"
            >
              Rafraichir Contacts
            </Button>
            <Button
              variant="ghost"
              icon={UserPlus}
              onClick={() => setShowAddContactModal(true)}
              size="sm"
            >
              Ajouter un Contact
            </Button>
          </Inline>
        }
      />

      {/* Stats by Contact Type */}
      <StatsGrid columns={5}>
        <StatCard
          icon={Users}
          label="Total Contacts"
          value={stats.totalContacts}
          color="blue"
        />
        <StatCard
          icon={GraduationCap}
          label="Etudiants"
          value={contacts.filter(c => c.type === 'student').length}
          color="blue"
        />
        <StatCard
          icon={UserCircle}
          label="Parents"
          value={contacts.filter(c => c.type === 'parent').length}
          color="purple"
        />
        <StatCard
          icon={Briefcase}
          label="Partenaires"
          value={contacts.filter(c => c.type === 'partner').length}
          color="orange"
        />
        <StatCard
          icon={FileText}
          label="Documents"
          value={stats.totalDocuments}
          color="green"
        />
      </StatsGrid>

      {/* Main Contacts View */}
      <Card bordered>
        <CardContent>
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
        </CardContent>
      </Card>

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
                emailTemplateId: emailTemplateId || undefined,
                emailOptions: emailOptions || undefined,
              });
              console.log('Document envoye avec succes!');
              if (emailTemplateId) {
                console.log('Email d\'invitation envoye avec le template:', emailTemplateId);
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
            // Rafraichir la liste des contacts
            setTimeout(() => {
              window.location.reload();
            }, 500);
          }}
        />
      )}
    </Page>
  );
}
