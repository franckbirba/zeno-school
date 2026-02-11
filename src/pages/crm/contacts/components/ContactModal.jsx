import React, { useState } from 'react';
import { useCrmStore } from '../../../../store/crmStore';
import { useApiStore } from '../../../../store/apiStore';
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
  DataList,
  Button,
  Badge,
  Avatar,
  FormField,
  Input,
  Select,
  ChipInput,
  Modal,
  EmptyState,
  LabelValue,
  Tabs,
  Tab,
  TabPanel,
  Divider,
  Title,
  Muted,
  Description,
} from '../../../../components/ui';
import {
  FileText, Send, Eye, CheckCircle,
  Clock, Download, Mail, Phone,
  UserCircle, UserPlus, Edit, MessageSquare, ExternalLink,
  Upload, File, User, Home, Cake,
  GraduationCap, CreditCard,
} from 'lucide-react';

export default function ContactModal({ contact, documents, onClose, onSendDocument, getStatusColor, getStatusIcon }) {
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
                        <ChipInput
                          dataType="city"
                          singleValue
                          value={formData.address?.city || ''}
                          onChange={(val) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), city: val }
                          })}
                          placeholder="Rechercher une ville..."
                          metadata={{ country: formData.address?.country }}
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
                          value={formData.address?.country || ''}
                          onChange={(val) => setFormData({
                            ...formData,
                            address: { ...(formData.address || {}), country: val }
                          })}
                          placeholder="Rechercher un pays..."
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
                  <Card>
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
                  <Card>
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
                  <Card>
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
                  <Card>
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
                  <Card>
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
                    <ChipInput
                      dataType="city"
                      singleValue
                      value={formData.address?.city || ''}
                      onChange={(val) => setFormData({
                        ...formData,
                        address: { ...(formData.address || {}), city: val }
                      })}
                      placeholder="Rechercher une ville..."
                      metadata={{ country: formData.address?.country }}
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
                    <ChipInput
                      dataType="country"
                      singleValue
                      value={formData.address?.country || ''}
                      onChange={(val) => setFormData({
                        ...formData,
                        address: { ...(formData.address || {}), country: val }
                      })}
                      placeholder="Rechercher un pays..."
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
