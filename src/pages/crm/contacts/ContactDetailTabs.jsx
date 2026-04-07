import React from 'react';
import {
  Stack,
  Grid,
  Flex,
  Inline,
  ContentGrid,
  Card,
  CardContent,
  CardFooter,
  DataList,
  Button,
  Badge,
  Avatar,
  FormField,
  Input,
  DateInput,
  Select,
  ChipInput,
  EmptyState,
  LabelValue,
  Divider,
  Title,
  Muted,
  Description,
  Label,
} from '../../../components/ui';
import {
  FileText, Send, Eye, CheckCircle,
  Clock, Download, Mail, MessageSquare, ExternalLink,
  Upload, File, User, Home, Cake,
  GraduationCap, UserPlus, Edit,
} from 'lucide-react';

const MARITAL_STATUS_OPTIONS = [
  { value: '', label: 'Selectionner...' },
  { value: 'Celibataire', label: 'Celibataire' },
  { value: 'Marie(e)', label: 'Marie(e)' },
  { value: 'Divorce(e)', label: 'Divorce(e)' },
  { value: 'Veuf(ve)', label: 'Veuf(ve)' },
];

// --- Helpers ---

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

const getDocumentStatusColor = (status) => {
  switch (status) {
    case 'validated': return 'success';
    case 'received': return 'info';
    case 'pending': return 'warning';
    case 'missing': return 'error';
    default: return 'default';
  }
};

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
    case 'signed': return CheckCircle;
    case 'completed': return CheckCircle;
    default: return Clock;
  }
};

// --- Editable field helper ---
function EditableField({ label, value, editing, editValue, onChange, type = 'text', children }) {
  if (editing) {
    return (
      <FormField label={label}>
        {children || (
          type === 'date' ? (
            <DateInput
              value={editValue || ''}
              onChange={(e) => onChange(e.target.value)}
            />
          ) : (
            <Input
              type={type}
              value={editValue || ''}
              onChange={(e) => onChange(e.target.value)}
            />
          )
        )}
      </FormField>
    );
  }
  return <FormField label={label}><Description>{value || '-'}</Description></FormField>;
}

// --- Tab Components ---

export function InfoTab({ contact, formData, isEditing, updateField, updateNestedField, linkedStudent, navigate }) {
  return (
    <Stack gap={4}>
      <Stack gap={4}>
        <Title>Informations Personnelles</Title>

        <ContentGrid columns={2}>
          <EditableField
            label="Email"
            value={contact.email}
            editing={isEditing}
            editValue={formData?.email}
            onChange={(v) => updateField('email', v)}
            type="email"
          />
          <EditableField
            label="Telephone"
            value={contact.phone}
            editing={isEditing}
            editValue={formData?.phone}
            onChange={(v) => updateField('phone', v)}
            type="tel"
          />
        </ContentGrid>

        <ContentGrid columns={2}>
          <EditableField
            label="WhatsApp"
            value={contact.whatsapp}
            editing={isEditing}
            editValue={formData?.whatsapp}
            onChange={(v) => updateField('whatsapp', v)}
            type="tel"
          />
          <EditableField
            label="Genre"
            value={contact.gender}
            editing={isEditing}
            editValue={formData?.gender}
            onChange={(v) => updateField('gender', v)}
          >
            {isEditing && (
              <Inline gap={4}>
                {['M', 'F', 'Autre'].map(g => (
                  <Label key={g} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={formData?.gender === g}
                      onChange={(e) => updateField('gender', e.target.value)}
                    />
                    {g}
                  </Label>
                ))}
              </Inline>
            )}
          </EditableField>
        </ContentGrid>

        <ContentGrid columns={3}>
          <EditableField
            label="Date de naissance"
            value={contact.birthDate}
            editing={isEditing}
            editValue={formData?.birthDate}
            onChange={(v) => updateField('birthDate', v)}
            type="date"
          />
          <EditableField
            label="Lieu de naissance"
            value={contact.birthPlace}
            editing={isEditing}
            editValue={formData?.birthPlace}
            onChange={(v) => updateField('birthPlace', v)}
          />
          <EditableField
            label="Nationalite"
            value={contact.nationality}
            editing={isEditing}
            editValue={formData?.nationality}
            onChange={(v) => updateField('nationality', v)}
          />
        </ContentGrid>

        <ContentGrid columns={2}>
          <EditableField
            label="Numero etudiant"
            value={contact.studentNumber}
            editing={isEditing}
            editValue={formData?.studentNumber}
            onChange={(v) => updateField('studentNumber', v)}
          />
          <FormField label="Situation matrimoniale">
            {isEditing ? (
              <Select
                value={formData?.maritalStatus || ''}
                onChange={(val) => updateField('maritalStatus', val)}
                options={MARITAL_STATUS_OPTIONS}
                fullWidth
              />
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
        <EditableField
          label="Rue"
          value={contact.address?.street}
          editing={isEditing}
          editValue={formData?.address?.street}
          onChange={(v) => updateNestedField('address', 'street', v)}
        />
        <ContentGrid columns={3}>
          <FormField label="Ville">
            {isEditing ? (
              <ChipInput
                dataType="city"
                singleValue
                value={formData?.address?.city || ''}
                onChange={(val) => updateNestedField('address', 'city', val)}
                placeholder="Rechercher une ville..."
                metadata={{ country: formData?.address?.country }}
              />
            ) : (
              <Description>{contact.address?.city || '-'}</Description>
            )}
          </FormField>
          <FormField label="Pays">
            {isEditing ? (
              <ChipInput
                dataType="country"
                singleValue
                value={formData?.address?.country || ''}
                onChange={(val) => updateNestedField('address', 'country', val)}
                placeholder="Rechercher un pays..."
              />
            ) : (
              <Description>{contact.address?.country || '-'}</Description>
            )}
          </FormField>
          <EditableField
            label="Code postal"
            value={contact.address?.postalCode || contact.address?.zipCode}
            editing={isEditing}
            editValue={formData?.address?.postalCode || formData?.address?.zipCode}
            onChange={(v) => updateNestedField('address', 'postalCode', v)}
          />
        </ContentGrid>
      </Stack>

      {/* Company for partner/staff */}
      {(contact.type === 'partner' || contact.type === 'staff') && (
        <>
          <Divider />
          <Stack gap={4}>
            <Title>Informations Professionnelles</Title>
            <ContentGrid columns={2}>
              <EditableField
                label="Entreprise"
                value={contact.company}
                editing={isEditing}
                editValue={formData?.company}
                onChange={(v) => updateField('company', v)}
              />
              <EditableField
                label="Poste"
                value={contact.position}
                editing={isEditing}
                editValue={formData?.position}
                onChange={(v) => updateField('position', v)}
              />
            </ContentGrid>
          </Stack>
        </>
      )}

      {/* Linked student for parents */}
      {contact.type === 'parent' && linkedStudent && !isEditing && (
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

      {/* Tags */}
      {contact.tags?.length > 0 && !isEditing && (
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

      {/* Quick Actions */}
      <Inline gap={4}>
        {contact.email && (
          <Button variant="ghost" icon={Mail} size="sm"
            onClick={() => window.location.href = `mailto:${contact.email}`}
          >Email</Button>
        )}
        {(contact.whatsapp || contact.phone) && (
          <Button variant="ghost" icon={MessageSquare} size="sm"
            onClick={() => window.open(`https://wa.me/${(contact.whatsapp || contact.phone).replace(/\D/g, '')}`, '_blank')}
          >WhatsApp</Button>
        )}
        <Button variant="ghost" icon={Send} size="sm"
          onClick={() => navigate(`/crm/${contact.id || contact._id}?action=send-document`)}
        >Envoyer Document</Button>
      </Inline>
    </Stack>
  );
}

export function DocumentsTab({ contact }) {
  const docs = [
    { key: 'identityCard', icon: File, color: 'text-blue-600', title: "Piece d'identite", subtitle: 'CNI / Passeport' },
    { key: 'proofOfAddress', icon: Home, color: 'text-green-600', title: 'Justificatif de domicile', subtitle: 'Facture / Attestation' },
    { key: 'baccalaureatCertificate', icon: GraduationCap, color: 'text-indigo-600', title: 'Attestation Bac', subtitle: 'Diplome / Releve' },
    { key: 'birthCertificate', icon: Cake, color: 'text-purple-600', title: 'Acte de naissance', subtitle: 'Original / Copie' },
    { key: 'photo', icon: User, color: 'text-amber-600', title: "Photo d'identite", subtitle: 'Format JPG/PNG' },
  ];

  return (
    <Stack gap={4}>
      <Title>Documents Administratifs</Title>
      <Grid columns={2} gap={4}>
        {docs.map(({ key, icon: Icon, color, title, subtitle }) => (
          <Card key={key}>
            <CardContent>
              <Flex justify="between" align="start">
                <Inline gap={3}>
                  <Icon size={18} strokeWidth={1.5} className={color} />
                  <Stack gap={0}>
                    <Title>{title}</Title>
                    <Muted>{subtitle}</Muted>
                  </Stack>
                </Inline>
                {contact.administrativeDocuments?.[key] && (
                  <Badge variant={getDocumentStatusColor(contact.administrativeDocuments[key].status)}>
                    {contact.administrativeDocuments[key].status}
                  </Badge>
                )}
              </Flex>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" icon={Upload} size="sm">Televerser</Button>
            </CardFooter>
          </Card>
        ))}
      </Grid>

      {contact.administrativeDocuments?.otherDocuments?.length > 0 && (
        <Stack gap={3}>
          <Title>Autres documents</Title>
          <DataList
            data={contact.administrativeDocuments.otherDocuments}
            pageSize={10}
            renderItem={(doc, idx) => (
              <Flex key={idx} justify="between" align="center" className="px-4 py-3">
                <Inline gap={3}>
                  <File size={18} strokeWidth={1.5} className="text-gray-400" />
                  <Description>{doc.name}</Description>
                </Inline>
                <Badge variant={getDocumentStatusColor(doc.status)}>{doc.status}</Badge>
              </Flex>
            )}
          />
        </Stack>
      )}
    </Stack>
  );
}

export function GuardianTab({ contact, formData, isEditing, updateNestedField, guardianKey, title }) {
  const guardian = isEditing ? formData?.[guardianKey] : contact[guardianKey];

  return (
    <Stack gap={4}>
      <Title>{title}</Title>

      <ContentGrid columns={2}>
        <EditableField
          label="Prenom" value={contact[guardianKey]?.firstName}
          editing={isEditing} editValue={formData?.[guardianKey]?.firstName}
          onChange={(v) => updateNestedField(guardianKey, 'firstName', v)}
        />
        <EditableField
          label="Nom" value={contact[guardianKey]?.lastName}
          editing={isEditing} editValue={formData?.[guardianKey]?.lastName}
          onChange={(v) => updateNestedField(guardianKey, 'lastName', v)}
        />
      </ContentGrid>

      <EditableField
        label="Lien de parente" value={contact[guardianKey]?.relationship}
        editing={isEditing} editValue={formData?.[guardianKey]?.relationship}
        onChange={(v) => updateNestedField(guardianKey, 'relationship', v)}
      />

      <ContentGrid columns={3}>
        <EditableField
          label="Email" value={contact[guardianKey]?.email}
          editing={isEditing} editValue={formData?.[guardianKey]?.email}
          onChange={(v) => updateNestedField(guardianKey, 'email', v)} type="email"
        />
        <EditableField
          label="Telephone" value={contact[guardianKey]?.phone}
          editing={isEditing} editValue={formData?.[guardianKey]?.phone}
          onChange={(v) => updateNestedField(guardianKey, 'phone', v)} type="tel"
        />
        <EditableField
          label="WhatsApp" value={contact[guardianKey]?.whatsapp}
          editing={isEditing} editValue={formData?.[guardianKey]?.whatsapp}
          onChange={(v) => updateNestedField(guardianKey, 'whatsapp', v)} type="tel"
        />
      </ContentGrid>

      <EditableField
        label="Adresse"
        value={
          contact[guardianKey]?.address
            ? typeof contact[guardianKey].address === 'string'
              ? contact[guardianKey].address
              : [contact[guardianKey].address.street, contact[guardianKey].address.city, contact[guardianKey].address.postalCode, contact[guardianKey].address.country].filter(Boolean).join(', ')
            : null
        }
        editing={isEditing} editValue={formData?.[guardianKey]?.address}
        onChange={(v) => updateNestedField(guardianKey, 'address', v)}
      />

      <EditableField
        label="Profession" value={contact[guardianKey]?.occupation}
        editing={isEditing} editValue={formData?.[guardianKey]?.occupation}
        onChange={(v) => updateNestedField(guardianKey, 'occupation', v)}
      />
    </Stack>
  );
}

export function HistoryTab({ history }) {
  return (
    <Stack gap={4}>
      <Inline gap={2}>
        <Clock size={18} strokeWidth={1.5} />
        <Title>Historique Complet ({history.length} evenements)</Title>
      </Inline>

      {history.length === 0 ? (
        <EmptyState icon={Clock} title="Aucun historique disponible" />
      ) : (
        <Stack gap={4}>
          {history.map((event) => {
            const EventIcon = getEventIcon(event.type);
            return (
              <Card key={event.id} bordered>
                <CardContent>
                  <Flex gap={4} align="start">
                    <Badge variant={getEventColor(event.type)}>
                      <EventIcon size={18} strokeWidth={1.5} />
                    </Badge>
                    <Stack gap={2} className="flex-1">
                      <Flex justify="between" align="start">
                        <Title>{event.title}</Title>
                        <Muted>
                          {new Date(event.date).toLocaleDateString('fr-FR', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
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
                            <Button variant="ghost" size="sm" icon={ExternalLink}
                              onClick={() => window.open(event.metadata.viewUrl, '_blank')}
                            >Voir</Button>
                          )}
                          {event.metadata.downloadUrl && (
                            <Button variant="ghost" size="sm" icon={Download}
                              onClick={() => window.open(event.metadata.downloadUrl, '_blank')}
                            >Telecharger</Button>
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
  );
}

export function ExchangedDocumentsSection({ documents }) {
  if (!documents || documents.length === 0) return null;

  return (
    <>
      <Divider />
      <Inline gap={2}>
        <FileText size={18} strokeWidth={1.5} />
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
                <FileText size={18} strokeWidth={1.5} className="text-primary-600" />
                <Stack gap={0}>
                  <Title>{doc.templateName}</Title>
                  <Muted>{new Date(doc.sentAt).toLocaleDateString('fr-FR')}</Muted>
                </Stack>
              </Inline>
              <Badge variant={getStatusColor(doc.status)}>
                <StatusIcon size={18} className="mr-1" />
                {doc.status}
              </Badge>
            </Flex>
          );
        }}
      />
    </>
  );
}
