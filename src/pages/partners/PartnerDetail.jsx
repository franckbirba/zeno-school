import React, { useState, useEffect } from 'react';
import { useEntityDetail } from '../../hooks';
import {
  Building2,
  Edit2,
  Trash2,
  Mail,
  Phone,
  Globe,
  User,
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  Video,
  ArrowLeft,
  Tag,
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import apiService from '../../services/apiService';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Divider,
  ContentGrid,
  Card,
  CardContent,
  Title,
  Text,
  Strong,
  Muted,
  EmptyState,
  Button,
  Badge,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
  TextLink,
} from '../../components/ui';

const PARTNERSHIP_TYPE_LABELS = {
  enterprise: { label: 'Entreprise', variant: 'primary' },
  association: { label: 'Association', variant: 'info' },
  academic: { label: 'Academique', variant: 'purple' },
  government: { label: 'Gouvernement', variant: 'warning' },
  media: { label: 'Media', variant: 'default' },
  other: { label: 'Autre', variant: 'default' },
};

const STATUS_LABELS = {
  prospect: { label: 'Prospect', variant: 'warning' },
  active: { label: 'Actif', variant: 'success' },
  inactive: { label: 'Inactif', variant: 'default' },
  churned: { label: 'Perdu', variant: 'error' },
};

const MEETING_TYPE_LABELS = {
  partnership: { label: 'Partenariat', variant: 'primary' },
  commercial: { label: 'Commercial', variant: 'success' },
  academic: { label: 'Academique', variant: 'info' },
  event: { label: 'Evenement', variant: 'warning' },
  administrative: { label: 'Administratif', variant: 'default' },
  general: { label: 'General', variant: 'default' },
};

function InfoRow({ icon: Icon, label, children }) {
  return (
    <Flex gap={3} align="start">
      <Icon size={16} strokeWidth={1.5} className="text-[var(--text-muted)] mt-0.5 flex-shrink-0" />
      <Stack gap={0}>
        {label && <Muted className="text-xs">{label}</Muted>}
        <Text className="text-sm">{children}</Text>
      </Stack>
    </Flex>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/**
 * PartnerDetail - Full page view for a partner
 * Accessible via /partners/:id
 * Tab 1: Apercu - company info, contact info, partnership details
 * Tab 2: Rendez-vous - list of meetings with this partner
 */
export default function PartnerDetail() {
  const { entity: partner, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'partners',
    fetchAction: 'fetchPartners',
  });
  const { deletePartner } = useApiStore();
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const [activeTab, setActiveTab] = useState('overview');
  const [meetings, setMeetings] = useState([]);
  const [loadingMeetings, setLoadingMeetings] = useState(false);

  // Fetch meetings for this partner
  useEffect(() => {
    if (id && activeTab === 'meetings') {
      setLoadingMeetings(true);
      apiService.get(`/partners/${id}/meetings`)
        .then((data) => {
          const items = Array.isArray(data) ? data : data?.meetings || [];
          setMeetings(items);
        })
        .catch(() => {
          setMeetings([]);
        })
        .finally(() => setLoadingMeetings(false));
    }
  }, [id, activeTab]);

  const handleBack = () => navigate('/partners');
  const handleEdit = () => navigate(`/partners/${id}/edit`);
  const handleDelete = () => {
    showConfirm({
      title: 'Supprimer',
      message: `Supprimer le partenaire ${partner?.companyName} ?`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deletePartner(id);
          navigate('/partners');
        } catch (error) {
          console.error('Error deleting partner:', error);
          showToast('Erreur lors de la suppression', 'error');
        }
      },
    });
  };

  if (!partner) {
    return (
      <Page>
        <EmptyState
          icon={Building2}
          title="Partenaire non trouve"
          description="Ce partenaire n'existe pas ou a ete supprime."
          action={
            <Button onClick={handleBack} icon={ArrowLeft}>
              Retour aux partenaires
            </Button>
          }
        />
      </Page>
    );
  }

  const typeConfig = PARTNERSHIP_TYPE_LABELS[partner.partnershipType] || PARTNERSHIP_TYPE_LABELS.other;
  const statusConfig = STATUS_LABELS[partner.status] || STATUS_LABELS.prospect;

  return (
    <Page>
      <PageHeader
        title={partner.companyName}
        subtitle={partner.contactName ? `Contact : ${partner.contactName}` : undefined}
        actions={
          <Inline gap={2}>
            <Button variant="secondary" icon={Edit2} onClick={handleEdit}>
              Modifier
            </Button>
            <Button variant="ghost" icon={Trash2} onClick={handleDelete} className="text-red-500 hover:bg-red-50" />
          </Inline>
        }
      />

      {/* Tabs */}
      <Flex gap={0} className="mt-4 border-b border-[var(--border-primary)]">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'overview'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Apercu
        </button>
        <button
          onClick={() => setActiveTab('meetings')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'meetings'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Rendez-vous
        </button>
      </Flex>

      {activeTab === 'overview' && (
        <Stack gap={6} className="mt-6">
          {/* Badges */}
          <Inline gap={2}>
            <Badge variant={typeConfig.variant}>{typeConfig.label}</Badge>
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
          </Inline>

          <ContentGrid columns={2}>
            {/* Company Info */}
            <Card>
              <CardContent className="p-5">
                <Stack gap={4}>
                  <Inline gap={2} align="center">
                    <Building2 size={16} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
                    <Title className="text-base">Informations entreprise</Title>
                  </Inline>
                  <Divider />
                  <Stack gap={3}>
                    <InfoRow icon={Building2} label="Entreprise">
                      {partner.companyName}
                    </InfoRow>
                    {partner.industry && (
                      <InfoRow icon={Briefcase} label="Secteur">
                        {partner.industry}
                      </InfoRow>
                    )}
                    {partner.website && (
                      <InfoRow icon={Globe} label="Site web">
                        <TextLink
                          href={partner.website.startsWith('http') ? partner.website : `https://${partner.website}`}
                          external
                        >
                          {partner.website}
                        </TextLink>
                      </InfoRow>
                    )}
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardContent className="p-5">
                <Stack gap={4}>
                  <Inline gap={2} align="center">
                    <User size={16} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
                    <Title className="text-base">Contact principal</Title>
                  </Inline>
                  <Divider />
                  <Stack gap={3}>
                    <InfoRow icon={User} label="Nom">
                      {partner.contactName || '---'}
                    </InfoRow>
                    {partner.contactRole && (
                      <InfoRow icon={Briefcase} label="Fonction">
                        {partner.contactRole}
                      </InfoRow>
                    )}
                    {partner.contactEmail && (
                      <InfoRow icon={Mail} label="Email">
                        <TextLink href={`mailto:${partner.contactEmail}`} external>
                          {partner.contactEmail}
                        </TextLink>
                      </InfoRow>
                    )}
                    {partner.contactPhone && (
                      <InfoRow icon={Phone} label="Telephone">
                        <TextLink href={`tel:${partner.contactPhone.replace(/\s/g, '')}`} external>
                          {partner.contactPhone}
                        </TextLink>
                      </InfoRow>
                    )}
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </ContentGrid>

          {/* Notes */}
          {partner.notes && (
            <Card>
              <CardContent className="p-5">
                <Stack gap={3}>
                  <Title className="text-base">Notes</Title>
                  <Divider />
                  <Text className="text-sm whitespace-pre-wrap">{partner.notes}</Text>
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {partner.tags && partner.tags.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <Stack gap={3}>
                  <Inline gap={2} align="center">
                    <Tag size={16} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
                    <Title className="text-base">Tags</Title>
                  </Inline>
                  <Divider />
                  <Inline gap={2} className="flex-wrap">
                    {partner.tags.map((tag, i) => (
                      <Badge key={i} variant="info" className="px-3 py-1.5">
                        {tag}
                      </Badge>
                    ))}
                  </Inline>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Stack>
      )}

      {activeTab === 'meetings' && (
        <Stack gap={4} className="mt-6">
          {loadingMeetings ? (
            <Card>
              <CardContent className="p-8">
                <Flex justify="center">
                  <Muted>Chargement des rendez-vous...</Muted>
                </Flex>
              </CardContent>
            </Card>
          ) : meetings.length > 0 ? (
            meetings.map((meeting) => {
              const mtConfig = MEETING_TYPE_LABELS[meeting.meetingType] || MEETING_TYPE_LABELS.general;
              return (
                <Card key={meeting._id || meeting.id}>
                  <CardContent className="p-4">
                    <Flex justify="between" align="start" className="gap-4">
                      <Stack gap={2} className="flex-1 min-w-0">
                        <Flex align="center" gap={2}>
                          <Calendar className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                          <Text className="font-medium capitalize">
                            {formatDate(meeting.startTime)}
                          </Text>
                        </Flex>
                        <Flex align="center" gap={2}>
                          <Clock className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                          <Text>
                            {formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}
                          </Text>
                        </Flex>
                        {meeting.location && (
                          <Flex align="center" gap={2}>
                            <MapPin className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                            <Text>{meeting.location}</Text>
                          </Flex>
                        )}
                        {meeting.meetingLink && (
                          <Flex align="center" gap={2}>
                            <Video className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                            <a
                              href={meeting.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-[var(--color-primary)] hover:underline truncate"
                            >
                              Lien reunion
                            </a>
                          </Flex>
                        )}
                        {meeting.hostName && (
                          <Flex align="center" gap={2}>
                            <User className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                            <Muted>{meeting.hostName}</Muted>
                          </Flex>
                        )}
                      </Stack>
                      <Stack gap={2} className="items-end shrink-0">
                        <Badge variant={mtConfig.variant}>{mtConfig.label}</Badge>
                        {meeting.status && (
                          <Badge
                            variant={
                              meeting.status === 'confirmed' ? 'success' :
                              meeting.status === 'booked' ? 'info' :
                              meeting.status === 'cancelled' ? 'error' :
                              meeting.status === 'completed' ? 'default' : 'default'
                            }
                            size="sm"
                          >
                            {meeting.status === 'confirmed' ? 'Confirme' :
                             meeting.status === 'booked' ? 'Reserve' :
                             meeting.status === 'cancelled' ? 'Annule' :
                             meeting.status === 'completed' ? 'Termine' : meeting.status}
                          </Badge>
                        )}
                      </Stack>
                    </Flex>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent>
                <EmptyState
                  icon={Calendar}
                  title="Aucun rendez-vous"
                  description="Aucun rendez-vous enregistre avec ce partenaire"
                  compact
                />
              </CardContent>
            </Card>
          )}
        </Stack>
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
