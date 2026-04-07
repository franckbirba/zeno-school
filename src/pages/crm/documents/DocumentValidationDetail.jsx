import { useState, useCallback, useEffect } from 'react';
import {
  Mail, User, FileText, CheckCircle, XCircle,
  ExternalLink, FileCheck,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useAuthStore } from '../../../store/authStore';
import { apiService } from '../../../services/apiService';
import { useEntityDetail } from '../../../hooks';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  ContentGrid,
  LabelValue,
  InfoRow,
  Muted,
  Badge,
  Button,
  Avatar,
  LoadingState,
  EntityLink,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../components/ui';

const STATUS_CONFIG = {
  pending: { label: 'En attente', variant: 'warning' },
  approved: { label: 'Approuve', variant: 'success' },
  rejected: { label: 'Rejete', variant: 'error' },
};

const ENTITY_TYPE_CONFIG = {
  candidate: { label: 'Candidat', variant: 'warning' },
  student: { label: 'Etudiant', variant: 'info' },
};

export default function DocumentValidationDetail() {
  const { entity: doc, loading, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'pendingDocuments',
    fetchAction: 'fetchPendingDocuments',
  });

  const { user } = useAuthStore();
  const fetchPendingDocuments = useApiStore((s) => s.fetchPendingDocuments);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm } = useConfirmDialog();
  const [docUrl, setDocUrl] = useState(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [docLoadError, setDocLoadError] = useState(false);

  // Fetch document URL on mount
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    setLoadingDoc(true);
    apiService.getDocumentViewUrl(doc.entityType, doc.entityId, doc.docId)
      .then(data => {
        if (!cancelled && data?.url) setDocUrl(data.url);
      })
      .catch(() => { if (!cancelled) setDocLoadError(true); })
      .finally(() => { if (!cancelled) setLoadingDoc(false); });
    return () => { cancelled = true; };
  }, [doc?.entityId, doc?.docId, doc?.entityType]);

  const handleApprove = useCallback(() => {
    if (!doc) return;
    confirm({
      title: 'Approuver le document',
      message: `Approuver "${doc.docTypeName}" de ${doc.entityName} ?`,
      variant: 'primary',
      onConfirm: async () => {
        try {
          await apiService.validateDocument(doc.entityType, doc.entityId, doc.docId, {
            status: 'approved',
            validatedBy: user?.name || user?.email,
          });
          showToast('Document approuve', 'success');
          await fetchPendingDocuments();
        } catch {
          showToast('Erreur lors de l\'approbation', 'error');
        }
      },
    });
  }, [doc, user, confirm, showToast, fetchPendingDocuments]);

  const handleReject = useCallback(() => {
    if (!doc) return;
    confirm({
      title: 'Rejeter le document',
      message: `Rejeter "${doc.docTypeName}" de ${doc.entityName} ?`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await apiService.validateDocument(doc.entityType, doc.entityId, doc.docId, {
            status: 'rejected',
            rejectionReason: 'Document non conforme',
            validatedBy: user?.name || user?.email,
          });
          showToast('Document rejete', 'success');
          await fetchPendingDocuments();
        } catch {
          showToast('Erreur lors du rejet', 'error');
        }
      },
    });
  }, [doc, user, confirm, showToast, fetchPendingDocuments]);

  if (loading || !doc) {
    return <Page><LoadingState message="Chargement..." /></Page>;
  }

  const statusConfig = STATUS_CONFIG[doc.status] || { label: doc.status, variant: 'default' };
  const entityConfig = ENTITY_TYPE_CONFIG[doc.entityType] || { label: doc.entityType, variant: 'default' };
  const isPending = doc.status === 'pending';

  return (
    <Page>
      <PageHeader
        title={doc.docTypeName}
        subtitle={
          <Flex gap={2} align="center">
            <Badge variant={entityConfig.variant}>{entityConfig.label}</Badge>
            <Muted>{doc.entityName}</Muted>
          </Flex>
        }
        backAction={() => navigate(-1)}
        actions={
          isPending && (
            <Flex gap={2}>
              <Button variant="danger" icon={XCircle} onClick={handleReject}>
                Rejeter
              </Button>
              <Button variant="primary" icon={CheckCircle} onClick={handleApprove}>
                Approuver
              </Button>
            </Flex>
          )
        }
      />

      <ContentGrid columns={2}>
        {/* Left: Document Preview */}
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle icon={FileText}>Apercu du document</CardTitle>
            {docUrl && (
              <Button
                variant="ghost"
                size="sm"
                icon={ExternalLink}
                onClick={() => window.open(docUrl, '_blank')}
              >
                Ouvrir
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex-1">
            {loadingDoc ? (
              <LoadingState message="Chargement du document..." />
            ) : docUrl && !docLoadError ? (
              <>
                {docUrl.match(/\.(png|jpg|jpeg|gif|webp|svg)/i) ? (
                  <img
                    src={docUrl}
                    alt={doc.docTypeName}
                    className="w-full max-h-[500px] object-contain rounded-lg border border-[var(--border-subtle)]"
                    onError={() => setDocLoadError(true)}
                  />
                ) : (
                  <iframe
                    src={docUrl}
                    title={doc.docTypeName}
                    className="w-full h-full min-h-[450px] rounded-lg border border-[var(--border-subtle)]"
                    onError={() => setDocLoadError(true)}
                  />
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center">
                <FileText size={40} className="text-[var(--text-muted)] mb-3 opacity-40" />
                <span className="text-sm font-medium text-[var(--text-primary)] mb-1">Fichier introuvable</span>
                <Muted className="text-xs max-w-xs">Le fichier a ete supprime du stockage. Vous pouvez rejeter le document et demander au candidat de le re-telecharger.</Muted>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Entity Info + Document Info + Actions */}
        <Stack gap={4}>
          {/* Entity Info */}
          <Card>
            <CardHeader>
              <CardTitle icon={User}>Informations {entityConfig.label.toLowerCase()}</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap={3} align="start">
                <Avatar
                  firstName={doc.entityName?.split(' ')[0]}
                  lastName={doc.entityName?.split(' ').slice(1).join(' ')}
                  size="md"
                />
                <Stack gap={2} className="flex-1">
                  <Flex gap={2} align="center">
                    <span className="font-semibold text-[var(--text-primary)]">{doc.entityName}</span>
                    <Badge variant={entityConfig.variant} dot>{entityConfig.label}</Badge>
                  </Flex>
                  <InfoRow icon={Mail}>{doc.entityEmail || '—'}</InfoRow>
                  {doc.entityMatricule && (
                    <InfoRow icon={User}>
                      <span className="font-mono text-sm">{doc.entityMatricule}</span>
                    </InfoRow>
                  )}
                  <EntityLink
                    type={doc.entityType}
                    id={doc.entityId}
                    label={`Voir la fiche ${entityConfig.label.toLowerCase()}`}
                    variant="subtle"
                  />
                </Stack>
              </Flex>
            </CardContent>
          </Card>

          {/* Document Metadata */}
          <Card>
            <CardHeader>
              <CardTitle icon={FileCheck}>Details du document</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={3}>
                <LabelValue horizontal label="Type" value={doc.docTypeName} />
                <LabelValue horizontal label="Nom" value={doc.docName || '—'} />
                <LabelValue
                  horizontal
                  label="Statut"
                  value={<Badge variant={statusConfig.variant} dot>{statusConfig.label}</Badge>}
                />
                <LabelValue
                  horizontal
                  label="Date d'envoi"
                  value={
                    doc.uploadedAt
                      ? new Date(doc.uploadedAt).toLocaleDateString('fr-FR', {
                          day: 'numeric', month: 'long', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })
                      : '—'
                  }
                />
                {doc.rejectionReason && (
                  <LabelValue
                    horizontal
                    label="Raison du rejet"
                    value={
                      <span className="text-[var(--accent-error)]">{doc.rejectionReason}</span>
                    }
                  />
                )}
              </Stack>
            </CardContent>
          </Card>

        </Stack>
      </ContentGrid>

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
