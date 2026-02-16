import React from 'react';
import {
  Page, PageHeader, Card, CardContent,
  Stack, Flex, Button, Badge,
  Tabs, Tab, TabPanel,
  LoadingState, EmptyState, Muted,
} from '../../../components/ui';
import {
  Edit, Save, X, User, File, UserCircle, CreditCard, Clock,
} from 'lucide-react';
import useContactDetail from './useContactDetail';
import {
  InfoTab,
  DocumentsTab,
  GuardianTab,
  HistoryTab,
  ExchangedDocumentsSection,
} from './ContactDetailTabs';

export default function ContactDetail() {
  const state = useContactDetail();
  const {
    contact, loading, navigate,
    activeTab, setActiveTab,
    isEditing, formData, startEditing, cancelEditing, handleSave,
    updateField, updateNestedField,
    history, documents, isStudent, linkedStudent,
  } = state;

  if (loading) {
    return <Page><LoadingState message="Chargement du contact..." /></Page>;
  }

  if (!contact) {
    return (
      <Page>
        <EmptyState
          title="Contact introuvable"
          description="Ce contact n'existe pas ou a ete supprime."
          action={() => navigate('/crm')}
          actionLabel="Retour aux contacts"
        />
      </Page>
    );
  }

  const contactName = `${contact.firstName} ${contact.lastName}`;

  return (
    <Page>
      <PageHeader
        title={contactName}
        subtitle={
          <Flex gap={2} align="center">
            <Badge variant="info">{contact.type || 'Contact'}</Badge>
            {contact.email && <Muted className="text-sm">{contact.email}</Muted>}
          </Flex>
        }
        backAction={() => navigate('/crm')}
        actions={
          isEditing ? (
            <Flex gap={2}>
              <Button variant="ghost" icon={X} onClick={cancelEditing}>Annuler</Button>
              <Button variant="primary" icon={Save} onClick={handleSave}>Enregistrer</Button>
            </Flex>
          ) : (
            <Button variant="ghost" icon={Edit} onClick={startEditing}>Modifier</Button>
          )
        }
      />

      {/* Tabs for students/candidates — full tabbed view */}
      {isStudent ? (
        <Stack gap={4} className="mt-4">
          <Card>
            <Tabs value={activeTab} onChange={setActiveTab}>
              <Tab value="info" icon={User}>Informations</Tab>
              <Tab value="documents" icon={File}>Documents Admin</Tab>
              <Tab value="legal" icon={UserCircle}>Repr. Legal</Tab>
              <Tab value="financial" icon={CreditCard}>Repr. Financier</Tab>
              <Tab value="history" icon={Clock}>Historique</Tab>
            </Tabs>
          </Card>

          <Card>
            <CardContent>
              <TabPanel value="info" activeValue={activeTab}>
                <InfoTab
                  contact={contact}
                  formData={formData}
                  isEditing={isEditing}
                  updateField={updateField}
                  updateNestedField={updateNestedField}
                  linkedStudent={linkedStudent}
                  navigate={navigate}
                />
              </TabPanel>

              <TabPanel value="documents" activeValue={activeTab}>
                <DocumentsTab contact={contact} />
              </TabPanel>

              <TabPanel value="legal" activeValue={activeTab}>
                <GuardianTab
                  contact={contact}
                  formData={formData}
                  isEditing={isEditing}
                  updateNestedField={updateNestedField}
                  guardianKey="legalGuardian"
                  title="Representant Legal"
                />
              </TabPanel>

              <TabPanel value="financial" activeValue={activeTab}>
                <GuardianTab
                  contact={contact}
                  formData={formData}
                  isEditing={isEditing}
                  updateNestedField={updateNestedField}
                  guardianKey="financialGuardian"
                  title="Representant Financier"
                />
              </TabPanel>

              <TabPanel value="history" activeValue={activeTab}>
                <HistoryTab history={history} />
              </TabPanel>
            </CardContent>
          </Card>
        </Stack>
      ) : (
        /* Non-student: single-card view with info + documents + history */
        <Card className="mt-4">
          <CardContent>
            <InfoTab
              contact={contact}
              formData={formData}
              isEditing={isEditing}
              updateField={updateField}
              updateNestedField={updateNestedField}
              linkedStudent={linkedStudent}
              navigate={navigate}
            />
            {!isEditing && (
              <>
                <ExchangedDocumentsSection documents={documents} />
                <HistoryTab history={history} />
              </>
            )}
          </CardContent>
        </Card>
      )}
    </Page>
  );
}
