import React, { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  User,
  Calendar,
  Mail,
  Phone
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { apiUrl } from '../../../config/api';
import { useURLSearch, useURLFilter } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  SectionHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  DataList,
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Divider,
  ContentGrid,
  LabelValue,
  ActionBar,
  InfoRow,
  Title,
  Muted,
  Description,
  Badge,
  Button,
  Textarea,
  LoadingSpinner,
  EmptyState,
  Card,
  CardContent,
  Toast,
  useToast
} from '../../../components/ui';

const STATUS_CONFIG = {
  pending: {
    label: 'En attente',
    variant: 'warning',
    icon: Clock,
  },
  approved: {
    label: 'Approuve',
    variant: 'success',
    icon: CheckCircle,
  },
  rejected: {
    label: 'Rejete',
    variant: 'error',
    icon: XCircle,
  },
};

const DOCUMENT_TYPES = {
  id_card: 'Carte d\'identite',
  birth_certificate: 'Acte de naissance',
  photo: 'Photo d\'identite',
  diploma: 'Diplome',
  transcript: 'Releve de notes',
  motivation_letter: 'Lettre de motivation',
  cv: 'CV',
  medical: 'Certificat medical',
  other: 'Autre document',
};

function CandidateDetailsModal({ candidate, document, token, onClose }) {
  const [documentUrl, setDocumentUrl] = useState(null);
  const [loadingUrl, setLoadingUrl] = useState(false);

  useEffect(() => {
    if (document && token) {
      loadDocumentUrl();
    }
  }, [document, token]);

  const loadDocumentUrl = async () => {
    setLoadingUrl(true);
    try {
      const response = await fetch(
        apiUrl(`api/documents/candidate/${candidate._id || candidate.id}/${document._id || document.id}/view`),
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setDocumentUrl(data.url);
      }
    } catch (error) {
      console.error('Error loading document URL:', error);
    } finally {
      setLoadingUrl(false);
    }
  };

  if (!candidate) return null;

  const getRelevantFields = () => {
    if (!document) {
      return null;
    }

    switch (document.type) {
      case 'id_card':
        return {
          title: 'Verification Piece d\'identite',
          fields: [
            { label: 'Nom de famille', value: candidate.lastName },
            { label: 'Prenom(s)', value: candidate.firstName },
            { label: 'Prenom prefere', value: candidate.preferredName },
            { label: 'Date de naissance', value: candidate.dateOfBirth ? new Date(candidate.dateOfBirth).toLocaleDateString('fr-FR') : null },
            { label: 'Lieu de naissance', value: candidate.birthPlace },
            { label: 'Nationalite', value: candidate.nationality },
            { label: 'Genre', value: candidate.gender },
            { label: 'Adresse complete', value: candidate.address },
            { label: 'Code postal', value: candidate.postalCode },
            { label: 'Ville', value: candidate.city },
            { label: 'Pays de residence', value: candidate.country },
            { label: 'Age', value: candidate.age },
          ]
        };

      case 'diploma':
        return {
          title: 'Verification Diplome',
          fields: [
            { label: 'Nom du titulaire', value: `${candidate.firstName} ${candidate.lastName}` },
            { label: 'Date de naissance', value: candidate.dateOfBirth ? new Date(candidate.dateOfBirth).toLocaleDateString('fr-FR') : null },
            { label: 'Type de diplome', value: candidate.bac?.bacType },
            { label: 'Serie', value: candidate.bac?.series },
            { label: 'Specialite', value: candidate.bac?.specialty },
            { label: 'Numero du diplome', value: candidate.bac?.number },
            { label: 'Annee d\'obtention', value: candidate.bac?.year },
            { label: 'Nationalite du diplome', value: candidate.bac?.nationality },
            { label: 'Etablissement', value: candidate.bac?.highSchool?.name },
            { label: 'Ville de l\'etablissement', value: candidate.bac?.highSchool?.city },
            { label: 'Pays de l\'etablissement', value: candidate.bac?.highSchool?.country },
            { label: 'Etudes superieures anterieures', value: candidate.higherEducation?.hasStudies ? 'Oui' : 'Non' },
            { label: 'Programme superieur', value: candidate.higherEducation?.program },
            { label: 'Diplome superieur obtenu', value: candidate.higherEducation?.diploma },
            { label: 'Universite', value: candidate.higherEducation?.university?.name },
          ]
        };

      default:
        return {
          title: 'Informations completes du candidat',
          sections: [
            {
              title: 'Identite',
              fields: [
                { label: 'Nom de famille', value: candidate.lastName },
                { label: 'Prenom(s)', value: candidate.firstName },
                { label: 'Prenom prefere', value: candidate.preferredName },
                { label: 'Genre', value: candidate.gender },
                { label: 'Date de naissance', value: candidate.dateOfBirth ? new Date(candidate.dateOfBirth).toLocaleDateString('fr-FR') : null },
                { label: 'Lieu de naissance', value: candidate.birthPlace },
                { label: 'Nationalite', value: candidate.nationality },
                { label: 'Age', value: candidate.age },
              ]
            },
            {
              title: 'Contact et Adresse',
              fields: [
                { label: 'Email', value: candidate.email },
                { label: 'Telephone', value: candidate.phone },
                { label: 'Adresse', value: candidate.address },
                { label: 'Code postal', value: candidate.postalCode },
                { label: 'Ville', value: candidate.city },
                { label: 'Pays', value: candidate.country },
              ]
            },
            {
              title: 'Parcours scolaire',
              fields: [
                { label: 'Type de diplome', value: candidate.bac?.bacType },
                { label: 'Serie', value: candidate.bac?.series },
                { label: 'Annee d\'obtention', value: candidate.bac?.year },
                { label: 'Lycee', value: candidate.bac?.highSchool?.name },
              ]
            },
            {
              title: 'Referent legal',
              fields: [
                { label: 'Nom complet', value: candidate.legalGuardian?.name || `${candidate.legalGuardian?.firstName} ${candidate.legalGuardian?.lastName}` },
                { label: 'Lien de parente', value: candidate.legalGuardian?.relation || candidate.legalGuardian?.relationship },
                { label: 'Profession', value: candidate.legalGuardian?.occupation || candidate.legalGuardian?.job },
                { label: 'Email', value: candidate.legalGuardian?.email },
                { label: 'Telephone', value: candidate.legalGuardian?.phone },
              ]
            },
            {
              title: 'Referent financier',
              fields: [
                { label: 'Nom complet', value: candidate.financialGuardian?.name || `${candidate.financialGuardian?.firstName} ${candidate.financialGuardian?.lastName}` },
                { label: 'Lien de parente', value: candidate.financialGuardian?.relation || candidate.financialGuardian?.relationship },
                { label: 'Profession', value: candidate.financialGuardian?.occupation || candidate.financialGuardian?.job },
                { label: 'Email', value: candidate.financialGuardian?.email },
                { label: 'Telephone', value: candidate.financialGuardian?.phone },
              ]
            }
          ]
        };
    }
  };

  const relevantFields = getRelevantFields();

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`${candidate.firstName} ${candidate.lastName}`}
      subtitle={document ? DOCUMENT_TYPES[document.type] || document.type : 'Fiche candidat'}
      size="full"
      footer={
        <ActionBar align="between" className="w-full">
          <Button variant="ghost" onClick={onClose}>
            Fermer
          </Button>
          {document && documentUrl && (
            <Button
              variant="primary"
              icon={Eye}
              onClick={() => window.open(documentUrl, '_blank')}
            >
              Ouvrir en plein ecran
            </Button>
          )}
        </ActionBar>
      }
    >
      <Grid columns={2} gap={6} className="h-full">
        <Stack gap={4} className="overflow-y-auto pr-4">
          {relevantFields && (
            <Stack gap={4}>
              <Title className="text-lg font-semibold sticky top-0 bg-white pb-2">
                {relevantFields.title}
              </Title>

              {relevantFields.fields ? (
                <Stack gap={0}>
                  {relevantFields.fields.map((field, index) => (
                    field.value && (
                      <LabelValue
                        key={index}
                        label={field.label}
                        value={field.value}
                        horizontal
                      />
                    )
                  ))}
                </Stack>
              ) : relevantFields.sections ? (
                <Stack gap={6}>
                  {relevantFields.sections.map((section, sectionIndex) => {
                    const hasValues = section.fields.some(f => f.value);
                    if (!hasValues) return null;

                    return (
                      <Card key={sectionIndex} className="border-l-4 border-primary-500 pl-4">
                        <CardContent>
                          <Title className="mb-3">{section.title}</Title>
                          <Stack gap={0}>
                            {section.fields.map((field, fieldIndex) => (
                              field.value && (
                                <LabelValue
                                  key={fieldIndex}
                                  label={field.label}
                                  value={field.value}
                                  horizontal
                                />
                              )
                            ))}
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>
              ) : null}

              {(document.type === 'id_card' || document.type === 'diploma') && (
                <Stack gap={4}>
                  <Divider />
                  <Stack gap={3}>
                    <Title>Contact</Title>
                    <Stack gap={2}>
                      <InfoRow icon={Mail}>{candidate.email}</InfoRow>
                      {candidate.phone && (
                        <InfoRow icon={Phone}>{candidate.phone}</InfoRow>
                      )}
                    </Stack>
                  </Stack>

                  {candidate.program && (
                    <Stack gap={2}>
                      <Title>Programme</Title>
                      <Description>{candidate.program}</Description>
                      {candidate.intake && (
                        <Muted>Rentree: {candidate.intake}</Muted>
                      )}
                    </Stack>
                  )}
                </Stack>
              )}
            </Stack>
          )}
        </Stack>

        <Card className="overflow-hidden flex items-center justify-center h-full">
          <CardContent className="w-full h-full flex items-center justify-center">
            {loadingUrl ? (
              <Stack gap={4} className="text-center py-12">
                <LoadingSpinner size="lg" className="mx-auto" />
                <Description>Chargement du document...</Description>
              </Stack>
            ) : documentUrl ? (
              <iframe
                src={documentUrl}
                className="w-full h-full"
                title="Document preview"
              />
            ) : document ? (
              <Stack gap={4} className="text-center py-12">
                <FileText size={40} strokeWidth={1.5} className="text-gray-400 mx-auto" />
                <Description>Impossible de charger le document</Description>
                <Button
                  variant="primary"
                  onClick={() => window.open(documentUrl, '_blank')}
                >
                  Ouvrir dans un nouvel onglet
                </Button>
              </Stack>
            ) : (
              <Stack gap={4} className="text-center py-12">
                <FileText size={40} strokeWidth={1.5} className="text-gray-400 mx-auto" />
                <Description>Aucun document selectionne</Description>
              </Stack>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Modal>
  );
}

function DocumentCard({ document, entity, entityType, onValidate, onReject, token, onViewCandidate, showToast }) {
  const [showValidation, setShowValidation] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const StatusIcon = STATUS_CONFIG[document.status].icon;

  const handleValidate = async () => {
    await onValidate(entity._id || entity.id, document._id || document.id, 'approved');
    setShowValidation(false);
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      showToast('Veuillez saisir une raison de rejet', 'error');
      return;
    }
    await onReject(entity._id || entity.id, document._id || document.id, 'rejected', rejectionReason);
    setShowValidation(false);
    setRejectionReason('');
  };

  const handleViewDocument = async () => {
    try {
      const response = await fetch(apiUrl(`api/documents/${entityType}/${entity._id || entity.id}/${document._id || document.id}/view`), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la recuperation de l\'URL du document');
      }

      const data = await response.json();
      window.open(data.url, '_blank');
    } catch (error) {
      console.error('Error viewing document:', error);
      showToast('Erreur lors de l\'ouverture du document', 'error');
    }
  };

  return (
    <Card className="p-4">
      <CardContent>
        <Stack gap={3}>
          <Flex justify="between" align="start">
            <Inline gap={3}>
              <FileText size={16} strokeWidth={1.5} className="text-gray-400 flex-shrink-0 mt-0.5" />
              <Stack gap={0}>
                <Title>{DOCUMENT_TYPES[document.type] || document.type}</Title>
                <Muted className="truncate">{document.name}</Muted>
              </Stack>
            </Inline>
            <Badge variant={STATUS_CONFIG[document.status].variant} dot>
              {STATUS_CONFIG[document.status].label}
            </Badge>
          </Flex>

          <Divider />

          <Stack gap={2}>
            <Inline gap={2}>
              <User size={14} strokeWidth={1.5} className="text-gray-500" />
              <Button
                variant={entityType === 'candidate' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => entityType === 'candidate' && onViewCandidate(entity, document)}
                className="p-0"
              >
                {entity.firstName} {entity.lastName}
              </Button>
              <Muted>-</Muted>
              <Muted>{entity.email}</Muted>
            </Inline>
            {entity.matricule && (
              <Muted>Matricule: {entity.matricule}</Muted>
            )}
          </Stack>

          <Flex justify="between" align="center">
            <Inline gap={1}>
              <Calendar size={14} strokeWidth={1.5} className="text-gray-400" />
              <Muted>{new Date(document.uploadedAt).toLocaleDateString('fr-FR')}</Muted>
            </Inline>
            <Muted>{entityType === 'candidate' ? 'Candidat' : 'Etudiant'}</Muted>
          </Flex>

          {document.status === 'rejected' && document.rejectionReason && (
            <Card className="bg-red-50 p-2 rounded">
              <CardContent>
                <Muted className="text-red-600">
                  <strong>Raison du rejet:</strong> {document.rejectionReason}
                </Muted>
              </CardContent>
            </Card>
          )}

          {document.status === 'pending' && !showValidation && (
            <Inline gap={4}>
              <Button variant="primary" size="sm" onClick={() => setShowValidation(true)}>
                Examiner
              </Button>
              <Button variant="ghost" size="sm" icon={Eye} onClick={handleViewDocument} />
            </Inline>
          )}

          {showValidation && (
            <Stack gap={3}>
              <Card className="bg-primary-50 p-3 rounded">
                <CardContent>
                  <Stack gap={2}>
                    <Muted className="text-primary-700">
                      <strong>Action requise:</strong> Validez ou rejetez ce document
                    </Muted>
                    <Button variant="primary" size="sm" icon={Eye} onClick={handleViewDocument}>
                      Ouvrir le document
                    </Button>
                  </Stack>
                </CardContent>
              </Card>

              <Textarea
                placeholder="Raison du rejet (obligatoire pour rejeter)"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={2}
              />

              <Inline gap={4}>
                <Button variant="primary" size="sm" icon={CheckCircle} onClick={handleValidate}>
                  Approuver
                </Button>
                <Button variant="danger" size="sm" icon={XCircle} onClick={handleReject}>
                  Rejeter
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowValidation(false);
                    setRejectionReason('');
                  }}
                >
                  Annuler
                </Button>
              </Inline>
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function DocumentValidation() {
  const { user, token } = useAuthStore();
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useURLFilter('status', 'all');
  const [typeFilter, setTypeFilter] = useURLFilter('type', 'all');
  const [searchTerm, setSearchTerm] = useURLSearch();
  const { showToast, toastProps } = useToast();
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const handleViewCandidate = (candidate, document) => {
    setSelectedCandidate(candidate);
    setSelectedDocument(document);
  };

  const handleCloseModal = () => {
    setSelectedCandidate(null);
    setSelectedDocument(null);
  };

  useEffect(() => {
    fetchPendingDocuments();
  }, []);

  const fetchPendingDocuments = async () => {
    setLoading(true);
    try {
      const response = await fetch(apiUrl('api/documents/pending'), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPendingDocuments(data.pending || []);
      }
    } catch (error) {
      console.error('Error fetching pending documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async (entityId, documentId, status) => {
    const entity = pendingDocuments.find(p => (p._id || p.id) === entityId);
    if (!entity) return;

    const endpoint = apiUrl(`api/documents/${entity.type}/${entityId}/${documentId}/validate`);

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          validatedBy: user?.name || user?.email,
        }),
      });

      if (response.ok) {
        await fetchPendingDocuments();
      }
    } catch (error) {
      console.error('Error validating document:', error);
    }
  };

  const handleReject = async (entityId, documentId, status, rejectionReason) => {
    const entity = pendingDocuments.find(p => (p._id || p.id) === entityId);
    if (!entity) return;

    const endpoint = apiUrl(`api/documents/${entity.type}/${entityId}/${documentId}/validate`);

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          rejectionReason,
          validatedBy: user?.name || user?.email,
        }),
      });

      if (response.ok) {
        await fetchPendingDocuments();
      }
    } catch (error) {
      console.error('Error rejecting document:', error);
    }
  };

  const allDocuments = pendingDocuments.flatMap(entity =>
    entity.documents.map(doc => ({
      ...doc,
      entity: entity,
      entityType: entity.type,
    }))
  );

  const filteredDocuments = allDocuments
    .filter(doc => {
      if (filter !== 'all' && doc.status !== filter) return false;
      if (typeFilter !== 'all' && doc.entityType !== typeFilter) return false;
      if (searchTerm && !(
        doc.entity.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.entity.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.entity.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.entity.matricule?.toLowerCase().includes(searchTerm.toLowerCase())
      )) return false;
      return true;
    });

  const stats = {
    pending: allDocuments.filter(d => d.status === 'pending').length,
    approved: allDocuments.filter(d => d.status === 'approved').length,
    rejected: allDocuments.filter(d => d.status === 'rejected').length,
  };

  const statusFilterOptions = [
    { value: 'all', label: 'Tous' },
    { value: 'pending', label: 'En attente' },
    { value: 'approved', label: 'Approuves' },
    { value: 'rejected', label: 'Rejetes' },
  ];

  const typeFilterOptions = [
    { value: 'all', label: 'Tous' },
    { value: 'candidate', label: 'Candidats' },
    { value: 'student', label: 'Etudiants' },
  ];

  return (
    <Page>
      {selectedCandidate && (
        <CandidateDetailsModal
          candidate={selectedCandidate}
          document={selectedDocument}
          token={token}
          onClose={handleCloseModal}
        />
      )}

      <PageHeader
        title="Validation des documents"
        subtitle="Examinez et validez les documents administratifs soumis par les candidats et etudiants"
        actions={
          <Button variant="primary" icon={AlertCircle} onClick={fetchPendingDocuments}>
            Actualiser
          </Button>
        }
      />

      <StatsGrid columns={3}>
        <StatCard
          icon={Clock}
          label="En attente"
          value={stats.pending}
          color="amber"
        />
        <StatCard
          icon={CheckCircle}
          label="Approuves"
          value={stats.approved}
          color="emerald"
        />
        <StatCard
          icon={XCircle}
          label="Rejetes"
          value={stats.rejected}
          color="red"
        />
      </StatsGrid>

      <FilterBar
        search={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Nom, email, matricule..."
      >
        <FilterSelect
          value={filter}
          onChange={setFilter}
          options={statusFilterOptions}
          placeholder="Statut"
        />
        <FilterSelect
          value={typeFilter}
          onChange={setTypeFilter}
          options={typeFilterOptions}
          placeholder="Type"
        />
      </FilterBar>

      <Stack gap={4}>
        <SectionHeader title={`Documents (${filteredDocuments.length})`} />

        {loading ? (
          <Stack gap={4} className="py-12">
            <LoadingSpinner size="lg" className="mx-auto" />
            <Description className="text-center">Chargement...</Description>
          </Stack>
        ) : filteredDocuments.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Aucun document a afficher"
          />
        ) : (
          <Grid columns={3} gap={4}>
            {filteredDocuments.map(doc => (
              <DocumentCard
                key={`${doc.entityType}-${doc.entity._id || doc.entity.id}-${doc._id || doc.id}`}
                document={doc}
                entity={doc.entity}
                entityType={doc.entityType}
                onValidate={handleValidate}
                onReject={handleReject}
                token={token}
                onViewCandidate={handleViewCandidate}
                showToast={showToast}
              />
            ))}
          </Grid>
        )}
      </Stack>
      <Toast {...toastProps} />
    </Page>
  );
}
