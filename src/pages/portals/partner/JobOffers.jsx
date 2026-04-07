/**
 * Partner Portal - Job Offers Page
 *
 * Partners can list, create, edit, and delete their own job offers.
 * Offers go through a review workflow: pending_review → published/rejected.
 *
 * Registers with datasetUIStore so the Header renders search + "Nouvelle offre" action.
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Plus, Briefcase, Edit2, Trash2, Clock, CheckCircle, XCircle, AlertCircle, Users, GraduationCap, Linkedin } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiService from '../../../services/apiService';
import { useDatasetUIStore } from '../../../store/datasetUIStore';
import {
  Page,
  Card,
  CardContent,
  Badge,
  EmptyState,
  Stack,
  Flex,
  Text,
  Muted,
  LoadingSpinner,
  Button,
  Toast,
  useToast,
  ConfirmInline,
  TabList,
  TabItem,
} from '../../../components/ui';

const STATUS_CONFIG = {
  draft: { label: 'Brouillon', variant: 'default', icon: Edit2 },
  pending_review: { label: 'En attente de validation', variant: 'warning', icon: Clock },
  published: { label: 'Publiee', variant: 'success', icon: CheckCircle },
  rejected: { label: 'Refusee', variant: 'danger', icon: XCircle },
  archived: { label: 'Archivee', variant: 'default', icon: AlertCircle },
};

const TYPE_LABELS = {
  internship: 'Stage',
  alternance: 'Alternance',
  cdi: 'CDI',
  cdd: 'CDD',
  freelance: 'Freelance',
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function ProfileCard({ profile, type }) {
  return (
    <Card className="bg-gray-50">
      <CardContent className="p-2.5">
        <Flex align="start" gap={3}>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex align="center" gap={2}>
              <Text className="text-sm font-medium">{profile.firstName} {profile.lastName}</Text>
              <Badge variant="primary">{profile.matchScore}%</Badge>
              {type === 'alumni' && profile.jobSearchStatus && (
                <Badge variant="success">En recherche</Badge>
              )}
              {type === 'student' && (
                <Badge variant="info">Etudiant</Badge>
              )}
            </Flex>
            <Muted className="text-xs">
              {type === 'alumni'
                ? [profile.currentPosition, profile.company, profile.location].filter(Boolean).join(' · ') + (profile.graduationYear ? ` · Promo ${profile.graduationYear}` : '')
                : [profile.promoName, profile.section ? `Section ${profile.section}` : null, profile.gpa ? `GPA ${profile.gpa}` : null].filter(Boolean).join(' · ')
              }
            </Muted>
            <Flex gap={1} wrap className="mt-1">
              {profile.matchedSkills.map((s, i) => (
                <Badge key={i} variant="success" className="text-xs">{s}</Badge>
              ))}
            </Flex>
          </Stack>
          {type === 'alumni' && profile.linkedin && (
            <Button
              variant="ghost"
              size="sm"
              icon={Linkedin}
              as="a"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0"
            />
          )}
        </Flex>
      </CardContent>
    </Card>
  );
}

function ProfileMatches({ offerId }) {
  const [alumniData, setAlumniData] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState('all');

  const fetchMatches = async () => {
    if (alumniData) { setExpanded(!expanded); return; }
    setLoading(true);
    try {
      const [alumni, students] = await Promise.all([
        apiService.get(`/partner-portal/job-offers/${offerId}/matches`).catch(() => ({ matches: [], totalAlumni: 0 })),
        apiService.get(`/partner-portal/job-offers/${offerId}/student-matches`).catch(() => ({ matches: [], totalStudents: 0 })),
      ]);
      setAlumniData(alumni);
      setStudentData(students);
      setExpanded(true);
    } catch {
      setAlumniData({ matches: [], totalAlumni: 0 });
      setStudentData({ matches: [], totalStudents: 0 });
      setExpanded(true);
    } finally { setLoading(false); }
  };

  const totalAlumni = alumniData?.totalAlumni || 0;
  const totalStudents = studentData?.totalStudents || 0;
  const total = totalAlumni + totalStudents;

  const displayMatches = tab === 'alumni'
    ? (alumniData?.matches || []).map(m => ({ ...m, _type: 'alumni' }))
    : tab === 'students'
      ? (studentData?.matches || []).map(m => ({ ...m, _type: 'student' }))
      : [
          ...(alumniData?.matches || []).map(m => ({ ...m, _type: 'alumni' })),
          ...(studentData?.matches || []).map(m => ({ ...m, _type: 'student' })),
        ].sort((a, b) => b.matchScore - a.matchScore);

  return (
    <Stack gap={2} className="mt-2">
      <Button
        variant="ghost"
        size="sm"
        icon={Users}
        onClick={fetchMatches}
      >
        {loading ? 'Recherche...' : alumniData ? `${total} profil${total !== 1 ? 's' : ''} (${totalAlumni} alumni, ${totalStudents} etudiant${totalStudents !== 1 ? 's' : ''})` : 'Trouver des profils'}
      </Button>

      {expanded && alumniData && (
        <Stack gap={2}>
          {/* Tabs */}
          {total > 0 && (
            <TabList value={tab} onChange={setTab}>
              <TabItem value="all">Tous ({total})</TabItem>
              <TabItem value="alumni">Alumni ({totalAlumni})</TabItem>
              <TabItem value="students">Etudiants ({totalStudents})</TabItem>
            </TabList>
          )}

          <Stack gap={2}>
            {displayMatches.length === 0 ? (
              <Muted className="text-xs">Aucun profil ne correspond aux competences requises.</Muted>
            ) : (
              displayMatches.slice(0, 8).map(m => (
                <ProfileCard key={`${m._type}-${m._id}`} profile={m} type={m._type} />
              ))
            )}
            {displayMatches.length > 8 && (
              <Muted className="text-xs">+ {displayMatches.length - 8} autres profils</Muted>
            )}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}

// Dataset-like config for Header integration
const JOB_OFFERS_HEADER_CONFIG = {
  label: 'Offres',
  search: {
    placeholder: 'Rechercher une offre...',
    fields: ['title', 'description', 'location'],
  },
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      labelMap: {
        draft: 'Brouillon',
        pending_review: 'En attente',
        published: 'Publiee',
        rejected: 'Refusee',
        archived: 'Archivee',
      },
    },
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      optionsFromData: true,
      labelMap: TYPE_LABELS,
    },
  ],
  actions: {
    header: [
      {
        id: 'create',
        label: 'Nouvelle offre',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/partner-portal/job-offers/new',
      },
    ],
  },
  views: [{ id: 'list', label: 'Liste', default: true }],
};

export default function PartnerJobOffers() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toastProps, showToast } = useToast();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // datasetUIStore registration
  const { register, update, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const data = await apiService.get('/partner-portal/job-offers');
      setOffers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching job offers:', error);
      showToast('Erreur lors du chargement des offres', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOffers(); }, []);

  // URL-synced search and filters
  const searchTerm = searchParams.get('q') || '';
  const statusFilter = searchParams.get('status') || '';
  const typeFilter = searchParams.get('type') || '';

  // Filter offers based on URL params
  const filteredOffers = useMemo(() => {
    return offers.filter(offer => {
      // Search
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchesSearch =
          (offer.title || '').toLowerCase().includes(q) ||
          (offer.description || '').toLowerCase().includes(q) ||
          (offer.location || '').toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }
      // Status filter
      if (statusFilter && offer.status !== statusFilter) return false;
      // Type filter
      if (typeFilter && offer.type !== typeFilter) return false;
      return true;
    });
  }, [offers, searchTerm, statusFilter, typeFilter]);

  // Build filter configs with options from data
  const resolvedFilterConfigs = useMemo(() => {
    return JOB_OFFERS_HEADER_CONFIG.filters.map(fc => {
      if (fc.optionsFromData && offers.length > 0) {
        const seen = new Set();
        const options = [{ value: '', label: `Tous` }];
        for (const item of offers) {
          const val = item[fc.field];
          if (val && !seen.has(val)) {
            seen.add(val);
            options.push({ value: val, label: fc.labelMap?.[val] || val });
          }
        }
        return { ...fc, resolvedOptions: options };
      }
      return { ...fc };
    });
  }, [offers]);

  // Action handler for Header dispatched actions
  const handleAction = useCallback((action) => {
    if (action === 'create') {
      navigate('/partner-portal/job-offers/new');
    }
  }, [navigate]);

  // Register with datasetUIStore on mount
  useEffect(() => {
    registeredRef.current = true;
    register({
      config: JOB_OFFERS_HEADER_CONFIG,
      filterConfigs: resolvedFilterConfigs,
      totalCount: offers.length,
      filteredCount: filteredOffers.length,
      onAction: handleAction,
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []);

  // Update counts and filter configs when data changes
  useEffect(() => {
    if (!registeredRef.current) return;
    update({
      totalCount: offers.length,
      filteredCount: filteredOffers.length,
      filterConfigs: resolvedFilterConfigs,
    });
  }, [offers, filteredOffers.length, resolvedFilterConfigs]);

  const handleDelete = async (id) => {
    try {
      await apiService.delete(`/partner-portal/job-offers/${id}`);
      setOffers(prev => prev.filter(o => o._id !== id));
      setDeletingId(null);
      showToast('Offre supprimee', 'success');
    } catch (error) {
      showToast(error.response?.data?.error || 'Erreur lors de la suppression', 'error');
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <Page fillHeight>
        <Flex justify="center" align="center" className="h-full">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  return (
    <Page>
      {/* No PageHeader — Header renders search, filters, and "Nouvelle offre" action via datasetUIStore */}

      {filteredOffers.length === 0 && offers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Aucune offre d'emploi"
          description="Publiez votre premiere offre pour qu'elle soit visible par les etudiants."
          action={
            <Button variant="primary" icon={Plus} onClick={() => navigate('/partner-portal/job-offers/new')}>
              Creer une offre
            </Button>
          }
        />
      ) : filteredOffers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Aucun resultat"
          description="Aucune offre ne correspond a vos criteres de recherche."
        />
      ) : (
        <Stack gap={3}>
          {filteredOffers.map(offer => {
            const statusCfg = STATUS_CONFIG[offer.status] || STATUS_CONFIG.draft;
            const canEdit = offer.status !== 'published';
            const canDelete = offer.status !== 'published';

            return (
              <Card key={offer._id}>
                <CardContent>
                  <Flex justify="between" align="start" gap={4}>
                    <Stack gap={2} className="flex-1 min-w-0">
                      <Flex align="center" gap={2}>
                        <Text variant="value" className="truncate">{offer.title}</Text>
                        <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                      </Flex>

                      <Flex gap={3} wrap>
                        {offer.type && (
                          <Muted className="text-xs">{TYPE_LABELS[offer.type] || offer.type}</Muted>
                        )}
                        {offer.location && (
                          <Muted className="text-xs">{offer.location}</Muted>
                        )}
                        {offer.salary && (
                          <Muted className="text-xs">{offer.salary}</Muted>
                        )}
                        {offer.deadline && (
                          <Muted className="text-xs">Expire le {formatDate(offer.deadline)}</Muted>
                        )}
                      </Flex>

                      {offer.description && (
                        <Text className="text-sm line-clamp-2">{offer.description}</Text>
                      )}

                      {offer.status === 'rejected' && offer.reviewNotes && (
                        <Card className="bg-red-50 border-red-200">
                          <CardContent className="p-2 text-sm text-red-700">
                            <Text><strong>Motif du refus :</strong> {offer.reviewNotes}</Text>
                          </CardContent>
                        </Card>
                      )}

                      {(offer.requirements || []).length > 0 && (
                        <ProfileMatches offerId={offer._id} />
                      )}

                      <Muted className="text-xs">
                        Creee le {formatDate(offer.createdAt)}
                        {offer.applications > 0 && ` · ${offer.applications} candidature${offer.applications > 1 ? 's' : ''}`}
                      </Muted>
                    </Stack>

                    <Flex gap={1} className="shrink-0">
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Edit2}
                          onClick={() => navigate(`/partner-portal/job-offers/${offer._id}/edit`)}
                        >
                          Modifier
                        </Button>
                      )}
                      {canDelete && (
                        deletingId === offer._id ? (
                          <ConfirmInline
                            message="Supprimer ?"
                            onConfirm={() => handleDelete(offer._id)}
                            onCancel={() => setDeletingId(null)}
                          />
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={Trash2}
                            className="text-red-500 hover:text-red-700"
                            onClick={() => setDeletingId(offer._id)}
                          />
                        )
                      )}
                    </Flex>
                  </Flex>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      {toastProps && <Toast {...toastProps} />}
    </Page>
  );
}
