import React from 'react';
import {
  Stack,
  Grid,
  Flex,
  Inline,
  ContentGrid,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Button,
  IconButton,
  Badge,
  Avatar,
  FilterBar,
  FilterSelect,
  EmptyState,
  Modal,
  Select,
  SimplePagination,
  InfoRow,
  Title,
  Muted,
  Description,
  Divider,
} from '../../../../components/ui';
import { formatPhone } from '../../../../utils/format';
import {
  Users,
  Mail,
  Phone,
  Send,
  MessageSquare,
} from 'lucide-react';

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

export default function ContactsTab({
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
                        {formatPhone(contact.phone)}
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
                            window.open(`https://wa.me/${formatPhone(contact.phone).replace(/\D/g, '')}`, '_blank');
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
