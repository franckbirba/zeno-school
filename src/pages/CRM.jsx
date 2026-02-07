import React, { useState, useEffect } from 'react';
import { useCrmStore } from '../store/crmStore';
import { useApiStore } from '../store/apiStore';
import FilloutCSVImporter from '../components/FilloutCSVImporter';
import apiService from '../services/apiService';
import {
  Page,
  PageHeader,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  Tabs,
  Tab,
  TabPanel,
  EmptyState,
  LoadingSpinner,
  Modal,
  Stack,
  Grid,
  Flex,
  Inline,
  ContentGrid,
  LabelValue,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  DataList,
  Button,
  IconButton,
  Badge,
  Avatar,
  Pagination,
  SimplePagination,
  FormField,
  Input,
  Select,
  Textarea,
  Divider,
  ActionBar,
  InfoRow,
  Title,
  Muted,
  Description,
} from '../components/ui';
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

  // Charger les templates, contacts unifiés et synchroniser les documents au montage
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
              icon={Upload}
              onClick={() => setShowCSVImporter(true)}
              size="sm"
            >
              Importer CSV Fillout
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

// ===== COMPONENTS =====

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
  const filterTypeOptions = [
    { value: 'all', label: 'Tous les types' },
    { value: 'student', label: 'Etudiants' },
    { value: 'parent', label: 'Parents' },
    { value: 'candidate', label: 'Candidats' },
    { value: 'lead', label: 'Leads' },
    { value: 'partner', label: 'Partenaires' },
    { value: 'alumni', label: 'Alumni' },
    { value: 'staff', label: 'Staff' },
    { value: 'company', label: 'Entreprises' },
  ];

  return (
    <Stack gap={4}>
      {/* Search & Filter */}
      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher un contact (nom, email, telephone)..."
      >
        <FilterSelect
          value={filterType}
          onChange={setFilterType}
          options={filterTypeOptions}
        />
      </FilterBar>

      {/* Contacts List */}
      {contacts.length > 0 ? (
        <Grid columns={3} gap={4}>
          {contacts.map(contact => {
            const TypeIcon = getTypeIcon(contact.type);
            return (
              <Card
                key={contact.id}
                bordered
                hover
                onClick={() => onSelectContact(contact)}
              >
                <CardHeader>
                  <Flex justify="between" align="start">
                    <Inline gap={3}>
                      <Avatar
                        firstName={contact.firstName}
                        lastName={contact.lastName}
                        size="sm"
                        shape="square"
                      />
                      <Stack gap={0}>
                        <Title>{contact.firstName} {contact.lastName}</Title>
                        <Inline gap={1}>
                          <TypeIcon size={14} strokeWidth={1.5} className="text-gray-400" />
                          <Muted className="capitalize">{contact.type || 'Contact'}</Muted>
                        </Inline>
                      </Stack>
                    </Inline>
                  </Flex>
                </CardHeader>

                <CardContent>
                  <Stack gap={1}>
                    {contact.email && (
                      <InfoRow icon={Mail}>
                        <span className="truncate">{contact.email}</span>
                      </InfoRow>
                    )}
                    {contact.phone && (
                      <InfoRow icon={Phone}>
                        {contact.phone}
                      </InfoRow>
                    )}
                  </Stack>
                </CardContent>

                <CardFooter>
                  <Flex justify="between" align="center" className="w-full">
                    <Inline gap={1}>
                      {contact.tags?.slice(0, 2).map((tag, idx) => (
                        <Badge key={idx} variant="default" size="sm">{tag}</Badge>
                      ))}
                    </Inline>
                    <Inline gap={2}>
                      {contact.email && (
                        <IconButton
                          icon={Mail}
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.location.href = `mailto:${contact.email}`;
                          }}
                          title="Envoyer un email"
                        />
                      )}
                      {contact.phone && (
                        <IconButton
                          icon={MessageSquare}
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`https://wa.me/${contact.phone.replace(/\D/g, '')}`, '_blank');
                          }}
                          title="WhatsApp"
                        />
                      )}
                      <IconButton
                        icon={Send}
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSendDocument(contact);
                        }}
                        title="Envoyer un document"
                      />
                    </Inline>
                  </Flex>
                </CardFooter>
              </Card>
            );
          })}
        </Grid>
      ) : (
        <EmptyState
          icon={Users}
          title="Aucun contact trouve"
          description="Essayez de modifier vos criteres de recherche ou d'ajouter un nouveau contact."
        />
      )}

      {/* Modal de resolution des conflits */}
      <Modal
        isOpen={showConflictsModal && syncConflicts.length > 0}
        onClose={() => setShowConflictsModal(false)}
        title="Conflits de synchronisation"
        subtitle={`${syncConflicts.length} contact${syncConflicts.length > 1 ? 's' : ''} avec des differences detectees`}
        size="xl"
      >
        <Stack gap={6}>
          {syncConflicts.map((conflict) => (
            <Card key={conflict.contactId} bordered>
              <CardHeader>
                <Flex justify="between" align="center">
                  <Stack gap={0}>
                    <Title>{conflict.contactName}</Title>
                    <Muted>{conflict.email}</Muted>
                  </Stack>
                  <Badge variant="info">{conflict.type}</Badge>
                </Flex>
              </CardHeader>

              <CardContent>
                <Stack gap={3}>
                  {conflict.conflicts.map((fieldConflict) => (
                    <Stack key={fieldConflict.field} gap={2}>
                      <Flex justify="between" align="center">
                        <Title>{fieldConflict.label}</Title>
                        <Badge variant="warning" size="sm">Conflit detecte</Badge>
                      </Flex>

                      <ContentGrid columns={2}>
                        <Stack gap={1}>
                          <Badge variant="error" size="sm">Valeur actuelle (CRM)</Badge>
                          <Description>{fieldConflict.oldValue || <em>Vide</em>}</Description>
                        </Stack>
                        <Stack gap={1}>
                          <Badge variant="success" size="sm">Nouvelle valeur (Airtable)</Badge>
                          <Description>{fieldConflict.newValue}</Description>
                        </Stack>
                      </ContentGrid>

                      <Inline gap={4}>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => resolveConflict(conflict.contactId, fieldConflict.field, fieldConflict.newValue)}
                        >
                          Appliquer Airtable
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => ignoreConflict(conflict.contactId, fieldConflict.field)}
                        >
                          Garder CRM
                        </Button>
                      </Inline>

                      <Divider />
                    </Stack>
                  ))}
                </Stack>
              </CardContent>

              <CardFooter>
                <Inline gap={4}>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => resolveAllForContact(conflict.contactId)}
                  >
                    Tout appliquer depuis Airtable
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => ignoreAllForContact(conflict.contactId)}
                  >
                    Tout garder du CRM
                  </Button>
                </Inline>
              </CardFooter>
            </Card>
          ))}
        </Stack>
      </Modal>

      {/* Pagination */}
      {totalPages > 1 && (
        <Flex justify="between" align="center" className="pt-4 border-t border-gray-100">
          <Inline gap={4}>
            <Muted>
              {totalContacts > 0 ? (
                <>
                  Affichage de <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> a{' '}
                  <strong>{Math.min(currentPage * itemsPerPage, totalContacts)}</strong> sur{' '}
                  <strong>{totalContacts}</strong> contacts
                </>
              ) : (
                'Aucun contact'
              )}
            </Muted>
            <Select
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            >
              <option value={25}>25 par page</option>
              <option value={50}>50 par page</option>
              <option value={100}>100 par page</option>
              <option value={200}>200 par page</option>
            </Select>
          </Inline>

          <SimplePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </Flex>
      )}
    </Stack>
  );
}

function ContactModal({ contact, documents, onClose, onSendDocument, getStatusColor, getStatusIcon }) {
  const { getContactHistory, updateContact } = useCrmStore();
  const { students } = useApiStore();
  const history = getContactHistory(contact.id);
  const [activeTab, setActiveTab] = useState('info');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(contact);

  // Trouver l'etudiant lie (pour les parents)
  const linkedStudent = contact.linkedStudentId
    ? students.find(s => s.id === contact.linkedStudentId)
    : null;

  // Fonction pour obtenir l'icone appropriee selon le type d'evenement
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

  // Fonction pour obtenir la couleur selon le type d'evenement
  const getEventColor = (type) => {
    switch (type) {
      case 'contact_created': return 'info';
      case 'contact_updated': return 'purple';
      case 'document_sent': return 'info';
      case 'document_viewed': return 'warning';
      case 'document_signed': return 'success';
      case 'communication': return 'default';
      default: return 'default';
    }
  };

  const handleSave = () => {
    updateContact(contact.id, formData);
    setIsEditing(false);
  };

  const getDocumentStatusColor = (status) => {
    switch (status) {
      case 'validated': return 'success';
      case 'received': return 'info';
      case 'pending': return 'warning';
      case 'missing': return 'error';
      default: return 'default';
    }
  };

  // Si c'est un etudiant, afficher les onglets detailles
  const isStudent = contact.type === 'student' || contact.type === 'candidate';

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`${contact.firstName} ${contact.lastName}`}
      subtitle={contact.type || 'Contact'}
      size="xl"
      footer={
        isEditing ? (
          <Button variant="primary" onClick={handleSave}>
            Enregistrer les modifications
          </Button>
        ) : null
      }
    >
      <Stack gap={4}>
        <Flex justify="end">
          <Button
            variant="ghost"
            icon={Edit}
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Annuler' : 'Modifier'}
          </Button>
        </Flex>

        {/* Tabs pour etudiants */}
        {isStudent && (
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tab value="info" icon={User}>Informations</Tab>
            <Tab value="documents" icon={File}>Documents Admin</Tab>
            <Tab value="legal" icon={UserCircle}>Repr. Legal</Tab>
            <Tab value="financial" icon={CreditCard}>Repr. Financier</Tab>
            <Tab value="history" icon={Clock}>Historique</Tab>
          </Tabs>
        )}

        {isStudent ? (
          // TAB-BASED VIEW FOR STUDENTS
          <Stack gap={6}>
            {/* INFO TAB */}
            <TabPanel value="info" activeValue={activeTab}>
              <Stack gap={4}>
                {/* Personal Information */}
                <Stack gap={4}>
                  <Title>Informations Personnelles</Title>

                  <ContentGrid columns={2}>
                    <FormField label="Email">
                      {isEditing ? (
                        <Input
                          type="email"
                          value={formData.email || ''}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      ) : (
                        <Description>{contact.email || '-'}</Description>
                      )}
                    </FormField>
                    <FormField label="Telephone">
                      {isEditing ? (
                        <Input
                          type="tel"
                          value={formData.phone || ''}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      ) : (
                        <Description>{contact.phone || '-'}</Description>
                      )}
                    </FormField>
                  </ContentGrid>

                  <ContentGrid columns={2}>
                    <FormField label="WhatsApp">
                      {isEditing ? (
                        <Input
                          type="tel"
                          value={formData.whatsapp || ''}
                          onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                        />
                      ) : (
                        <Description>{contact.whatsapp || '-'}</Description>
                      )}
                    </FormField>
                    <FormField label="Genre">
                      {isEditing ? (
                        <Inline gap={4}>
                          {['M', 'F', 'Autre'].map(g => (
                            <label key={g} className="flex items-center gap-2 text-sm">
                              <input
                                type="radio"
                                name="gender"
                                value={g}
                                checked={formData.gender === g}
                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                              />
                              {g}
                            </label>
                          ))}
                        </Inline>
                      ) : (
                        <Description>{contact.gender || '-'}</Description>
                      )}
                    </FormField>
                  </ContentGrid>

                  <ContentGrid columns={3}>
                    <FormField label="Date de naissance">
                      {isEditing ? (
                        <Input
                          type="date"
                          value={formData.birthDate || ''}
                          onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                        />
                      ) : (
                        <Description>{contact.birthDate || '-'}</Description>
                      )}
                    </FormField>
                    <FormField label="Lieu de naissance">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={formData.birthPlace || ''}
                          onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                        />
                      ) : (
                        <Description>{contact.birthPlace || '-'}</Description>
                      )}
                    </FormField>
                    <FormField label="Nationalite">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={formData.nationality || ''}
                          onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                        />
                      ) : (
                        <Description>{contact.nationality || '-'}</Description>
                      )}
                    </FormField>
                  </ContentGrid>

                  <ContentGrid columns={2}>
                    <FormField label="Numero etudiant">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={formData.studentNumber || ''}
                          onChange={(e) => setFormData({ ...formData, studentNumber: e.target.value })}
                        />
                      ) : (
                        <Description>{contact.studentNumber || '-'}</Description>
                      )}
                    </FormField>
                    <FormField label="Situation matrimoniale">
                      {isEditing ? (
                        <Select
                          value={formData.maritalStatus || ''}
                          onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value })}
                          fullWidth
                        >
                          <option value="">Selectionner...</option>
                          <option value="Celibataire">Celibataire</option>
                          <option value="Marie(e)">Marie(e)</option>
                          <option value="Divorce(e)">Divorce(e)</option>
                          <option value="Veuf(ve)">Veuf(ve)</option>
                        </Select>
                      ) : (
                        <Description>{contact.maritalStatus || '-'}</Description>
                      )}
                    </FormField>
                  </ContentGrid>
                </Stack>

                <Divider />

                {/* Address */}
                <Stack gap={4}>
                  <Title>Adresse</Title>

                  <FormField label="Rue">
                    {isEditing ? (
                      <Input
                        type="text"
                        value={formData.address?.street || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          address: { ...(formData.address || {}), street: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.address?.street || '-'}</Description>
                    )}
                  </FormField>

                  <ContentGrid columns={3}>
                    <FormField label="Ville">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={formData.address?.city || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), city: e.target.value }
                          })}
                        />
                      ) : (
                        <Description>{contact.address?.city || '-'}</Description>
                      )}
                    </FormField>
                    <FormField label="Pays">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={formData.address?.country || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), country: e.target.value }
                          })}
                        />
                      ) : (
                        <Description>{contact.address?.country || '-'}</Description>
                      )}
                    </FormField>
                    <FormField label="Code postal">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={formData.address?.postalCode || ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), postalCode: e.target.value }
                          })}
                        />
                      ) : (
                        <Description>{contact.address?.postalCode || '-'}</Description>
                      )}
                    </FormField>
                  </ContentGrid>
                </Stack>

                <Divider />

                {/* Quick Actions */}
                <Inline gap={4}>
                  {contact.email && (
                    <Button
                      variant="ghost"
                      icon={Mail}
                      size="sm"
                      onClick={() => window.location.href = `mailto:${contact.email}`}
                    >
                      Email
                    </Button>
                  )}
                  {(contact.whatsapp || contact.phone) && (
                    <Button
                      variant="ghost"
                      icon={MessageSquare}
                      size="sm"
                      onClick={() => window.open(`https://wa.me/${(contact.whatsapp || contact.phone).replace(/\D/g, '')}`, '_blank')}
                    >
                      WhatsApp
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    icon={Send}
                    size="sm"
                    onClick={onSendDocument}
                  >
                    Envoyer Document
                  </Button>
                </Inline>
              </Stack>
            </TabPanel>

            {/* DOCUMENTS TAB */}
            <TabPanel value="documents" activeValue={activeTab}>
              <Stack gap={4}>
                <Title>Documents Administratifs</Title>

                <Grid columns={2} gap={4}>
                  {/* Piece d'identite */}
                  <Card bordered>
                    <CardContent>
                      <Flex justify="between" align="start">
                        <Inline gap={3}>
                          <File size={14} strokeWidth={1.5} className="text-blue-600" />
                          <Stack gap={0}>
                            <Title>Piece d'identite</Title>
                            <Muted>CNI / Passeport</Muted>
                          </Stack>
                        </Inline>
                        {contact.administrativeDocuments?.identityCard && (
                          <Badge variant={getDocumentStatusColor(contact.administrativeDocuments.identityCard.status)}>
                            {contact.administrativeDocuments.identityCard.status}
                          </Badge>
                        )}
                      </Flex>
                    </CardContent>
                    <CardFooter>
                      <Button variant="ghost" icon={Upload} size="sm">Televerser</Button>
                    </CardFooter>
                  </Card>

                  {/* Justificatif de domicile */}
                  <Card bordered>
                    <CardContent>
                      <Flex justify="between" align="start">
                        <Inline gap={3}>
                          <Home size={14} strokeWidth={1.5} className="text-green-600" />
                          <Stack gap={0}>
                            <Title>Justificatif de domicile</Title>
                            <Muted>Facture / Attestation</Muted>
                          </Stack>
                        </Inline>
                        {contact.administrativeDocuments?.proofOfAddress && (
                          <Badge variant={getDocumentStatusColor(contact.administrativeDocuments.proofOfAddress.status)}>
                            {contact.administrativeDocuments.proofOfAddress.status}
                          </Badge>
                        )}
                      </Flex>
                    </CardContent>
                    <CardFooter>
                      <Button variant="ghost" icon={Upload} size="sm">Televerser</Button>
                    </CardFooter>
                  </Card>

                  {/* Attestation Bac */}
                  <Card bordered>
                    <CardContent>
                      <Flex justify="between" align="start">
                        <Inline gap={3}>
                          <GraduationCap size={14} strokeWidth={1.5} className="text-indigo-600" />
                          <Stack gap={0}>
                            <Title>Attestation Bac</Title>
                            <Muted>Diplome / Releve</Muted>
                          </Stack>
                        </Inline>
                        {contact.administrativeDocuments?.baccalaureatCertificate && (
                          <Badge variant={getDocumentStatusColor(contact.administrativeDocuments.baccalaureatCertificate.status)}>
                            {contact.administrativeDocuments.baccalaureatCertificate.status}
                          </Badge>
                        )}
                      </Flex>
                    </CardContent>
                    <CardFooter>
                      <Button variant="ghost" icon={Upload} size="sm">Televerser</Button>
                    </CardFooter>
                  </Card>

                  {/* Acte de naissance */}
                  <Card bordered>
                    <CardContent>
                      <Flex justify="between" align="start">
                        <Inline gap={3}>
                          <Cake size={14} strokeWidth={1.5} className="text-purple-600" />
                          <Stack gap={0}>
                            <Title>Acte de naissance</Title>
                            <Muted>Original / Copie</Muted>
                          </Stack>
                        </Inline>
                        {contact.administrativeDocuments?.birthCertificate && (
                          <Badge variant={getDocumentStatusColor(contact.administrativeDocuments.birthCertificate.status)}>
                            {contact.administrativeDocuments.birthCertificate.status}
                          </Badge>
                        )}
                      </Flex>
                    </CardContent>
                    <CardFooter>
                      <Button variant="ghost" icon={Upload} size="sm">Televerser</Button>
                    </CardFooter>
                  </Card>

                  {/* Photo d'identite */}
                  <Card bordered>
                    <CardContent>
                      <Flex justify="between" align="start">
                        <Inline gap={3}>
                          <User size={14} strokeWidth={1.5} className="text-amber-600" />
                          <Stack gap={0}>
                            <Title>Photo d'identite</Title>
                            <Muted>Format JPG/PNG</Muted>
                          </Stack>
                        </Inline>
                        {contact.administrativeDocuments?.photo && (
                          <Badge variant={getDocumentStatusColor(contact.administrativeDocuments.photo.status)}>
                            {contact.administrativeDocuments.photo.status}
                          </Badge>
                        )}
                      </Flex>
                    </CardContent>
                    <CardFooter>
                      <Button variant="ghost" icon={Upload} size="sm">Televerser</Button>
                    </CardFooter>
                  </Card>
                </Grid>

                {/* Autres documents */}
                {contact.administrativeDocuments?.otherDocuments && contact.administrativeDocuments.otherDocuments.length > 0 && (
                  <Stack gap={3}>
                    <Title>Autres documents</Title>
                    <DataList
                      data={contact.administrativeDocuments.otherDocuments}
                      pageSize={10}
                      renderItem={(doc, idx) => (
                        <Flex key={idx} justify="between" align="center" className="px-4 py-3">
                          <Inline gap={3}>
                            <File size={14} strokeWidth={1.5} className="text-gray-400" />
                            <span className="text-sm text-gray-900">{doc.name}</span>
                          </Inline>
                          <Badge variant={getDocumentStatusColor(doc.status)}>{doc.status}</Badge>
                        </Flex>
                      )}
                    />
                  </Stack>
                )}
              </Stack>
            </TabPanel>

            {/* LEGAL TAB */}
            <TabPanel value="legal" activeValue={activeTab}>
              <Stack gap={4}>
                <Title>Representant Legal</Title>

                <ContentGrid columns={2}>
                  <FormField label="Prenom">
                    {isEditing ? (
                      <Input
                        type="text"
                        value={formData.legalGuardian?.firstName || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          legalGuardian: { ...(formData.legalGuardian || {}), firstName: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.legalGuardian?.firstName || '-'}</Description>
                    )}
                  </FormField>
                  <FormField label="Nom">
                    {isEditing ? (
                      <Input
                        type="text"
                        value={formData.legalGuardian?.lastName || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          legalGuardian: { ...(formData.legalGuardian || {}), lastName: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.legalGuardian?.lastName || '-'}</Description>
                    )}
                  </FormField>
                </ContentGrid>

                <FormField label="Lien de parente">
                  {isEditing ? (
                    <Input
                      type="text"
                      value={formData.legalGuardian?.relationship || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        legalGuardian: { ...(formData.legalGuardian || {}), relationship: e.target.value }
                      })}
                      placeholder="Pere, Mere, Tuteur, etc."
                    />
                  ) : (
                    <Description>{contact.legalGuardian?.relationship || '-'}</Description>
                  )}
                </FormField>

                <ContentGrid columns={3}>
                  <FormField label="Email">
                    {isEditing ? (
                      <Input
                        type="email"
                        value={formData.legalGuardian?.email || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          legalGuardian: { ...(formData.legalGuardian || {}), email: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.legalGuardian?.email || '-'}</Description>
                    )}
                  </FormField>
                  <FormField label="Telephone">
                    {isEditing ? (
                      <Input
                        type="tel"
                        value={formData.legalGuardian?.phone || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          legalGuardian: { ...(formData.legalGuardian || {}), phone: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.legalGuardian?.phone || '-'}</Description>
                    )}
                  </FormField>
                  <FormField label="WhatsApp">
                    {isEditing ? (
                      <Input
                        type="tel"
                        value={formData.legalGuardian?.whatsapp || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          legalGuardian: { ...(formData.legalGuardian || {}), whatsapp: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.legalGuardian?.whatsapp || '-'}</Description>
                    )}
                  </FormField>
                </ContentGrid>

                <FormField label="Adresse">
                  {isEditing ? (
                    <Input
                      type="text"
                      value={formData.legalGuardian?.address || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        legalGuardian: { ...(formData.legalGuardian || {}), address: e.target.value }
                      })}
                    />
                  ) : (
                    <Description>
                      {contact.legalGuardian?.address
                        ? [
                            contact.legalGuardian.address.street,
                            contact.legalGuardian.address.city,
                            contact.legalGuardian.address.postalCode,
                            contact.legalGuardian.address.country
                          ].filter(Boolean).join(', ')
                        : '-'}
                    </Description>
                  )}
                </FormField>

                <FormField label="Profession">
                  {isEditing ? (
                    <Input
                      type="text"
                      value={formData.legalGuardian?.occupation || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        legalGuardian: { ...(formData.legalGuardian || {}), occupation: e.target.value }
                      })}
                    />
                  ) : (
                    <Description>{contact.legalGuardian?.occupation || '-'}</Description>
                  )}
                </FormField>
              </Stack>
            </TabPanel>

            {/* FINANCIAL TAB */}
            <TabPanel value="financial" activeValue={activeTab}>
              <Stack gap={4}>
                <Title>Representant Financier</Title>

                <ContentGrid columns={2}>
                  <FormField label="Prenom">
                    {isEditing ? (
                      <Input
                        type="text"
                        value={formData.financialGuardian?.firstName || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          financialGuardian: { ...(formData.financialGuardian || {}), firstName: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.financialGuardian?.firstName || '-'}</Description>
                    )}
                  </FormField>
                  <FormField label="Nom">
                    {isEditing ? (
                      <Input
                        type="text"
                        value={formData.financialGuardian?.lastName || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          financialGuardian: { ...(formData.financialGuardian || {}), lastName: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.financialGuardian?.lastName || '-'}</Description>
                    )}
                  </FormField>
                </ContentGrid>

                <FormField label="Lien de parente">
                  {isEditing ? (
                    <Input
                      type="text"
                      value={formData.financialGuardian?.relationship || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        financialGuardian: { ...(formData.financialGuardian || {}), relationship: e.target.value }
                      })}
                      placeholder="Pere, Mere, Tuteur, etc."
                    />
                  ) : (
                    <Description>{contact.financialGuardian?.relationship || '-'}</Description>
                  )}
                </FormField>

                <ContentGrid columns={3}>
                  <FormField label="Email">
                    {isEditing ? (
                      <Input
                        type="email"
                        value={formData.financialGuardian?.email || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          financialGuardian: { ...(formData.financialGuardian || {}), email: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.financialGuardian?.email || '-'}</Description>
                    )}
                  </FormField>
                  <FormField label="Telephone">
                    {isEditing ? (
                      <Input
                        type="tel"
                        value={formData.financialGuardian?.phone || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          financialGuardian: { ...(formData.financialGuardian || {}), phone: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.financialGuardian?.phone || '-'}</Description>
                    )}
                  </FormField>
                  <FormField label="WhatsApp">
                    {isEditing ? (
                      <Input
                        type="tel"
                        value={formData.financialGuardian?.whatsapp || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          financialGuardian: { ...(formData.financialGuardian || {}), whatsapp: e.target.value }
                        })}
                      />
                    ) : (
                      <Description>{contact.financialGuardian?.whatsapp || '-'}</Description>
                    )}
                  </FormField>
                </ContentGrid>

                <FormField label="Adresse">
                  {isEditing ? (
                    <Input
                      type="text"
                      value={formData.financialGuardian?.address || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        financialGuardian: { ...(formData.financialGuardian || {}), address: e.target.value }
                      })}
                    />
                  ) : (
                    <Description>
                      {contact.financialGuardian?.address
                        ? [
                            contact.financialGuardian.address.street,
                            contact.financialGuardian.address.city,
                            contact.financialGuardian.address.postalCode,
                            contact.financialGuardian.address.country
                          ].filter(Boolean).join(', ')
                        : '-'}
                    </Description>
                  )}
                </FormField>

                <FormField label="Profession">
                  {isEditing ? (
                    <Input
                      type="text"
                      value={formData.financialGuardian?.occupation || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        financialGuardian: { ...(formData.financialGuardian || {}), occupation: e.target.value }
                      })}
                    />
                  ) : (
                    <Description>{contact.financialGuardian?.occupation || '-'}</Description>
                  )}
                </FormField>
              </Stack>
            </TabPanel>

            {/* HISTORY TAB */}
            <TabPanel value="history" activeValue={activeTab}>
              <Stack gap={4}>
                <Inline gap={2}>
                  <Clock size={14} strokeWidth={1.5} />
                  <Title>Historique Complet ({history.length} evenements)</Title>
                </Inline>

                {history.length === 0 ? (
                  <EmptyState
                    icon={Clock}
                    title="Aucun historique disponible"
                  />
                ) : (
                  <Stack gap={4} className="relative">
                    {history.map((event) => {
                      const EventIcon = getEventIcon(event.type);

                      return (
                        <Card key={event.id} bordered>
                          <CardContent>
                            <Flex gap={4} align="start">
                              <Avatar
                                initials=""
                                size="sm"
                                className={`bg-${getEventColor(event.type) === 'info' ? 'blue' : getEventColor(event.type) === 'success' ? 'green' : getEventColor(event.type) === 'warning' ? 'yellow' : 'gray'}-100`}
                              >
                                <EventIcon size={14} strokeWidth={1.5} />
                              </Avatar>

                              <Stack gap={2} className="flex-1">
                                <Flex justify="between" align="start">
                                  <Title>{event.title}</Title>
                                  <Muted>
                                    {new Date(event.date).toLocaleDateString('fr-FR', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </Muted>
                                </Flex>
                                <Description>{event.description}</Description>

                                {event.metadata && (
                                  <Inline gap={2}>
                                    {event.metadata.status && (
                                      <Badge variant={getStatusColor(event.metadata.status)}>
                                        {event.metadata.status}
                                      </Badge>
                                    )}
                                    {event.metadata.viewUrl && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        icon={ExternalLink}
                                        onClick={() => window.open(event.metadata.viewUrl, '_blank')}
                                      >
                                        Voir le document
                                      </Button>
                                    )}
                                    {event.metadata.downloadUrl && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        icon={Download}
                                        onClick={() => window.open(event.metadata.downloadUrl, '_blank')}
                                      >
                                        Telecharger
                                      </Button>
                                    )}
                                  </Inline>
                                )}
                              </Stack>
                            </Flex>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </Stack>
                )}
              </Stack>
            </TabPanel>
          </Stack>
        ) : (
          // NON-STUDENT VIEW
          <Stack gap={4}>
            {isEditing ? (
              // EDIT MODE
              <Stack gap={4}>
                <Title>Informations Personnelles</Title>

                <ContentGrid columns={2}>
                  <FormField label="Email">
                    <Input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Telephone">
                    <Input
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </FormField>
                </ContentGrid>

                <ContentGrid columns={2}>
                  <FormField label="WhatsApp">
                    <Input
                      type="tel"
                      value={formData.whatsapp || ''}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Genre">
                    <Inline gap={4} className="pt-2">
                      {['M', 'F', 'Autre'].map(g => (
                        <label key={g} className="flex items-center gap-2 text-sm">
                          <input
                            type="radio"
                            name="gender"
                            value={g}
                            checked={formData.gender === g}
                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                          />
                          {g}
                        </label>
                      ))}
                    </Inline>
                  </FormField>
                </ContentGrid>

                <ContentGrid columns={3}>
                  <FormField label="Date de naissance">
                    <Input
                      type="date"
                      value={formData.birthDate || ''}
                      onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Lieu de naissance">
                    <Input
                      type="text"
                      value={formData.birthPlace || ''}
                      onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Nationalite">
                    <Input
                      type="text"
                      value={formData.nationality || ''}
                      onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                    />
                  </FormField>
                </ContentGrid>

                <Divider />

                <Title>Adresse</Title>

                <FormField label="Rue">
                  <Input
                    type="text"
                    value={formData.address?.street || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      address: { ...(formData.address || {}), street: e.target.value }
                    })}
                  />
                </FormField>

                <ContentGrid columns={3}>
                  <FormField label="Ville">
                    <Input
                      type="text"
                      value={formData.address?.city || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: { ...(formData.address || {}), city: e.target.value }
                      })}
                    />
                  </FormField>
                  <FormField label="Code postal">
                    <Input
                      type="text"
                      value={formData.address?.zipCode || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: { ...(formData.address || {}), zipCode: e.target.value }
                      })}
                    />
                  </FormField>
                  <FormField label="Pays">
                    <Input
                      type="text"
                      value={formData.address?.country || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: { ...(formData.address || {}), country: e.target.value }
                      })}
                    />
                  </FormField>
                </ContentGrid>

                {/* Company/Position for partners and staff */}
                {(contact.type === 'partner' || contact.type === 'staff') && (
                  <>
                    <Divider />
                    <Title>Informations Professionnelles</Title>

                    <ContentGrid columns={2}>
                      <FormField label="Entreprise">
                        <Input
                          type="text"
                          value={formData.company || ''}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        />
                      </FormField>
                      <FormField label="Poste">
                        <Input
                          type="text"
                          value={formData.position || ''}
                          onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        />
                      </FormField>
                    </ContentGrid>
                  </>
                )}
              </Stack>
            ) : (
              // READ MODE
              <Stack gap={4}>
                <ContentGrid columns={2}>
                  <LabelValue label="Email" value={contact.email} />
                  <LabelValue label="Telephone" value={contact.phone || '-'} />
                </ContentGrid>

                {contact.whatsapp && (
                  <>
                    <Divider />
                    <LabelValue label="WhatsApp" value={contact.whatsapp} />
                  </>
                )}

                {(contact.gender || contact.birthDate || contact.birthPlace || contact.nationality) && (
                  <>
                    <Divider />
                    <ContentGrid columns={2}>
                      {contact.gender && <LabelValue label="Genre" value={contact.gender} />}
                      {contact.birthDate && <LabelValue label="Date de naissance" value={contact.birthDate} />}
                      {contact.birthPlace && <LabelValue label="Lieu de naissance" value={contact.birthPlace} />}
                      {contact.nationality && <LabelValue label="Nationalite" value={contact.nationality} />}
                    </ContentGrid>
                  </>
                )}

                {contact.address && (
                  <>
                    <Divider />
                    <LabelValue
                      label="Adresse"
                      value={[
                        contact.address.street,
                        contact.address.city,
                        contact.address.zipCode,
                        contact.address.country
                      ].filter(Boolean).join(', ') || '-'}
                    />
                  </>
                )}

                {contact.type === 'student' && contact.program && (
                  <LabelValue label="Programme" value={contact.program} />
                )}

                {contact.type === 'parent' && linkedStudent && (
                  <>
                    <Divider />
                    <FormField label="Etudiant lie">
                      <Inline gap={3}>
                        <Avatar
                          firstName={linkedStudent.firstName}
                          lastName={linkedStudent.lastName}
                          size="md"
                        />
                        <Stack gap={0}>
                          <Title>{linkedStudent.firstName} {linkedStudent.lastName}</Title>
                          <Muted>{linkedStudent.program} - {linkedStudent.year}</Muted>
                        </Stack>
                      </Inline>
                    </FormField>
                  </>
                )}

                {(contact.type === 'partner' || contact.type === 'staff') && (
                  <>
                    <Divider />
                    <ContentGrid columns={2}>
                      {contact.company && <LabelValue label="Entreprise" value={contact.company} />}
                      {contact.position && <LabelValue label="Poste" value={contact.position} />}
                    </ContentGrid>
                  </>
                )}

                {contact.tags && contact.tags.length > 0 && (
                  <>
                    <Divider />
                    <FormField label="Tags">
                      <Inline gap={1} wrap>
                        {contact.tags.map((tag, idx) => (
                          <Badge key={idx} variant="info">{tag}</Badge>
                        ))}
                      </Inline>
                    </FormField>
                  </>
                )}

                <Divider />

                {/* Actions */}
                <Inline gap={4}>
                  {contact.email && (
                    <Button
                      variant="ghost"
                      icon={Mail}
                      size="sm"
                      onClick={() => window.location.href = `mailto:${contact.email}`}
                    >
                      Email
                    </Button>
                  )}
                  {contact.phone && (
                    <Button
                      variant="ghost"
                      icon={MessageSquare}
                      size="sm"
                      onClick={() => window.open(`https://wa.me/${contact.phone.replace(/\D/g, '')}`, '_blank')}
                    >
                      WhatsApp
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    icon={Send}
                    size="sm"
                    onClick={onSendDocument}
                  >
                    Document
                  </Button>
                </Inline>

                {/* Documents Section */}
                {documents && documents.length > 0 && (
                  <>
                    <Divider />
                    <Inline gap={2}>
                      <FileText size={14} strokeWidth={1.5} />
                      <Title>Documents Echanges ({documents.length})</Title>
                    </Inline>
                    <DataList
                      data={documents}
                      pageSize={5}
                      renderItem={(doc) => {
                        const StatusIcon = getStatusIcon(doc.status);
                        return (
                          <Flex key={doc.id} justify="between" align="center" className="px-4 py-3">
                            <Inline gap={3}>
                              <FileText size={14} strokeWidth={1.5} className="text-primary-600" />
                              <Stack gap={0}>
                                <Title>{doc.templateName}</Title>
                                <Muted>{new Date(doc.sentAt).toLocaleDateString('fr-FR')}</Muted>
                              </Stack>
                            </Inline>
                            <Badge variant={getStatusColor(doc.status)}>
                              <StatusIcon size={14} className="mr-1" />
                              {doc.status}
                            </Badge>
                          </Flex>
                        );
                      }}
                    />
                  </>
                )}

                {/* Timeline / Historique */}
                <Divider />
                <Inline gap={2}>
                  <Clock size={14} strokeWidth={1.5} />
                  <Title>Historique Complet ({history.length} evenements)</Title>
                </Inline>

                {history.length === 0 ? (
                  <EmptyState
                    icon={Clock}
                    title="Aucun historique disponible"
                  />
                ) : (
                  <Stack gap={4}>
                    {history.map((event) => {
                      const EventIcon = getEventIcon(event.type);

                      return (
                        <Card key={event.id} bordered>
                          <CardContent>
                            <Flex gap={4} align="start">
                              <Badge variant={getEventColor(event.type)}>
                                <EventIcon size={14} strokeWidth={1.5} />
                              </Badge>

                              <Stack gap={2} className="flex-1">
                                <Flex justify="between" align="start">
                                  <Title>{event.title}</Title>
                                  <Muted>
                                    {new Date(event.date).toLocaleDateString('fr-FR', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </Muted>
                                </Flex>
                                <Description>{event.description}</Description>

                                {event.metadata && (
                                  <Inline gap={2}>
                                    {event.metadata.status && (
                                      <Badge variant={getStatusColor(event.metadata.status)}>
                                        {event.metadata.status}
                                      </Badge>
                                    )}
                                    {event.metadata.viewUrl && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        icon={ExternalLink}
                                        onClick={() => window.open(event.metadata.viewUrl, '_blank')}
                                      >
                                        Voir
                                      </Button>
                                    )}
                                    {event.metadata.downloadUrl && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        icon={Download}
                                        onClick={() => window.open(event.metadata.downloadUrl, '_blank')}
                                      >
                                        Telecharger
                                      </Button>
                                    )}
                                  </Inline>
                                )}
                              </Stack>
                            </Flex>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </Stack>
                )}
              </Stack>
            )}
          </Stack>
        )}
      </Stack>
    </Modal>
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
        const data = await apiService.get('/resend/domains');
        if (data.success && data.domains.length > 0) {
          setResendDomains(data.domains);
          setSelectedFromEmail(`noreply@${data.domains[0].name}`);
        }
      } catch (error) {
        console.error('Error loading Resend domains:', error);
      }
    };

    const loadEmailTemplates = async () => {
      try {
        const data = await apiService.get('/message-templates', { type: 'email', active: 'true' });
        if (data.success && data.templates.length > 0) {
          setEmailTemplates(data.templates);
          const docSignTemplate = data.templates.find(t => t.id === 'document_signature');
          if (docSignTemplate) {
            setSelectedEmailTemplate('document_signature');
          } else if (data.templates.length > 0) {
            setSelectedEmailTemplate(data.templates[0].id);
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
  }, [selectedTemplate, contact, template, autoMapContactToFields]);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Envoyer un Document"
      size="lg"
      footer={
        <Inline gap={2}>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary"
            disabled={!selectedTemplate}
            onClick={() => {
              if (selectedTemplate) {
                onSend(selectedTemplate, customFields, selectedEmailTemplate, {
                  from: selectedFromEmail,
                  fromName: fromName,
                });
              }
            }}
          >
            Envoyer {selectedEmailTemplate ? 'avec Email' : 'sans Email'}
          </Button>
        </Inline>
      }
    >
      <Stack gap={4}>
        {/* Contact Info */}
        <Card bordered>
          <CardContent>
            <LabelValue
              label="Destinataire"
              value={
                <Stack gap={0}>
                  <Title>{contact.firstName} {contact.lastName}</Title>
                  <Description>{contact.email}</Description>
                </Stack>
              }
            />
          </CardContent>
        </Card>

        {/* Template Selection */}
        <FormField label="Template de Document">
          <Select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            fullWidth
          >
            <option value="">Selectionner un template...</option>
            {templates.map(t => (
              <option key={t.id} value={t.id}>
                {t.name} (ID: {t.id})
              </option>
            ))}
          </Select>
        </FormField>

        {/* Email Template Selection */}
        <FormField label="Template d'Email d'Invitation">
          <Select
            value={selectedEmailTemplate}
            onChange={(e) => setSelectedEmailTemplate(e.target.value)}
            fullWidth
          >
            <option value="">Ne pas envoyer d'email</option>
            {emailTemplates.map(tmpl => (
              <option key={tmpl.id} value={tmpl.id}>
                {tmpl.name}
              </option>
            ))}
          </Select>
          <Muted>
            {emailTemplates.length === 0 ?
              'Chargement des templates...' :
              'Les signataires recevront un email avec le lien pour signer le document'
            }
          </Muted>
        </FormField>

        {/* From Email Selection */}
        {selectedEmailTemplate && resendDomains.length > 0 && (
          <ContentGrid columns={2}>
            <FormField label="Email d'envoi">
              <Select
                value={selectedFromEmail}
                onChange={(e) => setSelectedFromEmail(e.target.value)}
                fullWidth
              >
                {resendDomains.map(domain => (
                  <option key={domain.id} value={`noreply@${domain.name}`}>
                    noreply@{domain.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Nom d'affichage">
              <Input
                type="text"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                placeholder="Epitech Africa"
              />
            </FormField>
          </ContentGrid>
        )}

        {/* Custom Fields */}
        {template && template.fields && template.fields.length > 0 && (
          <Stack gap={3}>
            <Flex justify="between" align="center">
              <Title>Champs du Document ({template.fields.length})</Title>
              <Badge variant="success">Auto-remplis</Badge>
            </Flex>
            <Stack gap={3} className="max-h-96 overflow-y-auto">
              {template.fields.map((field, idx) => {
                const isAutoFilled = customFields[field.name] && customFields[field.name] !== '';

                return (
                  <FormField
                    key={idx}
                    label={
                      <Inline gap={2}>
                        <span>{field.name}</span>
                        {field.required && <Badge variant="error" size="sm">*</Badge>}
                        {isAutoFilled && <Badge variant="success" size="sm">Auto-rempli</Badge>}
                      </Inline>
                    }
                  >
                    <Input
                      type={field.type === 'date' ? 'date' : 'text'}
                      value={customFields[field.name] || ''}
                      onChange={(e) => setCustomFields({ ...customFields, [field.name]: e.target.value })}
                      placeholder={field.defaultValue || `Entrez ${field.name}...`}
                      className={isAutoFilled ? 'border-green-200 bg-green-50' : ''}
                    />
                    <Muted>Type: {field.type || 'text'} {field.role && `| Role: ${field.role}`}</Muted>
                  </FormField>
                );
              })}
            </Stack>
          </Stack>
        )}

        {/* Info si pas de champs */}
        {template && (!template.fields || template.fields.length === 0) && (
          <Card bordered className="bg-blue-50">
            <CardContent>
              <Description>
                Ce template n'a pas de champs personnalisables. Le document sera envoye tel quel.
              </Description>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Modal>
  );
}

// ===== ADD CONTACT MODAL =====
function AddContactModal({ onClose, onSave }) {
  const { students } = useApiStore();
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
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Ajouter un Contact"
      size="lg"
      footer={
        <Inline gap={2}>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={handleSubmit}>Ajouter le Contact</Button>
        </Inline>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {/* Type de contact */}
          <FormField label="Type de Contact" required>
            <Select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              fullWidth
            >
              <option value="parent">Parent</option>
              <option value="partner">Partenaire</option>
              <option value="lead">Lead</option>
              <option value="candidate">Candidat</option>
              <option value="alumni">Alumni</option>
              <option value="staff">Staff</option>
            </Select>
          </FormField>

          {/* Nom et Prenom */}
          <ContentGrid columns={2}>
            <FormField label="Prenom" required>
              <Input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
              />
            </FormField>
          </ContentGrid>

          {/* Email et Telephone */}
          <ContentGrid columns={2}>
            <FormField label="Email" required>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+225 XX XX XX XX XX"
              />
            </FormField>
          </ContentGrid>

          {/* Lien avec un etudiant (pour les parents) */}
          {formData.type === 'parent' && (
            <FormField label="Etudiant lie">
              <Select
                value={formData.linkedStudentId}
                onChange={(e) => setFormData({ ...formData, linkedStudentId: e.target.value })}
                fullWidth
              >
                <option value="">Selectionner un etudiant...</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.firstName} {student.lastName} - {student.program}
                  </option>
                ))}
              </Select>
            </FormField>
          )}

          {/* Entreprise et Poste (pour les partenaires) */}
          {(formData.type === 'partner' || formData.type === 'staff') && (
            <ContentGrid columns={2}>
              <FormField label="Entreprise">
                <Input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </FormField>
              <FormField label="Poste">
                <Input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                />
              </FormField>
            </ContentGrid>
          )}

          {/* Notes */}
          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              placeholder="Notes additionnelles..."
            />
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

// ===== DOCUMENT PREVIEW MODAL =====
function DocumentPreviewModal({ document, contact, onClose, getStatusColor }) {
  const statusVariant = getStatusColor(document.status);

  const getStatusLabel = (status) => {
    switch (status) {
      case 'sent': return 'Envoye';
      case 'viewed': return 'Consulte';
      case 'signed': return 'Signe';
      case 'completed': return 'Termine';
      case 'declined': return 'Refuse';
      default: return status;
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={document.templateName}
      subtitle={`${contact?.firstName} ${contact?.lastName} | ${contact?.email}`}
      size="full"
      footer={
        <Inline gap={2}>
          {document.viewUrl && (
            <>
              <Button
                variant="primary"
                icon={ExternalLink}
                onClick={() => window.open(getDocumentUrl(document.viewUrl), '_blank')}
              >
                Ouvrir dans un nouvel onglet
              </Button>
              {document.downloadUrl && (
                <Button
                  variant="secondary"
                  icon={Download}
                  onClick={() => window.open(document.downloadUrl, '_blank')}
                >
                  Telecharger
                </Button>
              )}
            </>
          )}
          <Button variant="ghost" onClick={onClose}>Fermer</Button>
        </Inline>
      }
    >
      <Stack gap={4}>
        {/* Status */}
        <Inline gap={2}>
          <Badge variant={statusVariant}>
            {getStatusLabel(document.status)}
          </Badge>
        </Inline>

        {/* Metadata */}
        <Card bordered>
          <CardContent>
            <Inline gap={6}>
              <LabelValue
                label="Envoye le"
                value={new Date(document.sentAt).toLocaleString('fr-FR')}
                horizontal
              />
              {document.viewedAt && (
                <LabelValue
                  label="Consulte le"
                  value={new Date(document.viewedAt).toLocaleString('fr-FR')}
                  horizontal
                />
              )}
              {document.signedAt && (
                <LabelValue
                  label="Signe le"
                  value={new Date(document.signedAt).toLocaleString('fr-FR')}
                  horizontal
                />
              )}
            </Inline>
          </CardContent>
        </Card>

        {/* Document Preview */}
        <Card bordered className="flex-1 min-h-96">
          <CardContent className="flex items-center justify-center h-full">
            {document.viewUrl ? (
              <Stack gap={4} className="text-center py-8">
                <Avatar size="xl" className="mx-auto bg-primary-100">
                  <FileText size={24} strokeWidth={1.5} className="text-primary-600" />
                </Avatar>
                <Title className="text-xl">Document pret a consulter</Title>
                <Description className="max-w-md mx-auto">
                  Le document "{document.templateName}" est disponible. Cliquez sur le bouton ci-dessous pour l'ouvrir dans un nouvel onglet.
                </Description>
                <Button
                  variant="primary"
                  icon={ExternalLink}
                  onClick={() => window.open(getDocumentUrl(document.viewUrl), '_blank')}
                >
                  Ouvrir le document
                </Button>
                <Muted>Le document s'ouvrira dans un nouvel onglet de votre navigateur</Muted>
              </Stack>
            ) : (
              <Stack gap={2} className="text-center">
                <FileText size={24} strokeWidth={1.5} className="mx-auto text-gray-400" />
                <Description>Apercu non disponible</Description>
                <Muted>Le document n'a pas encore ete genere</Muted>
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Auto-filled Fields */}
        {document.customFields && Object.keys(document.customFields).length > 0 && (
          <Card bordered>
            <CardContent>
              <Stack gap={2}>
                <Title>Champs remplis automatiquement</Title>
                <Inline gap={2} wrap>
                  {Object.entries(document.customFields).map(([key, value]) => (
                    <Badge key={key} variant="default">
                      <strong>{key}:</strong> {value}
                    </Badge>
                  ))}
                </Inline>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Modal>
  );
}
