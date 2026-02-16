import React from 'react';
import {
  Mail, Phone, Edit2, Calendar, DollarSign, Star, FileText, Clock,
  Plus, BookOpen, Briefcase, Trash2,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useURLTab } from '../../../hooks/useURLState';
import { useEntityDetail } from '../../../hooks';
import { formatPhone } from '../../../utils/format';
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
  InfoRow,
  Muted,
  Strong,
  Badge,
  Button,
  IconButton,
  Avatar,
  LoadingState,
  Inline,
  Tabs,
  Tab,
  TabPanel,
  DataTable,
  EmptyState,
} from '../../../components/ui';

const CONTRACT_CONFIG = {
  vacation: { label: 'Vacation', variant: 'info' },
  cdi: { label: 'CDI', variant: 'purple' },
  cdd: { label: 'CDD', variant: 'info' },
  freelance: { label: 'Freelance', variant: 'purple' },
};

const AVAILABILITY_CONFIG = {
  available: { label: 'Disponible', variant: 'success' },
  busy: { label: 'Occupé', variant: 'warning' },
  unavailable: { label: 'Indisponible', variant: 'error' },
};

const STATUS_CONFIG = {
  active: { label: 'Actif', variant: 'success' },
  inactive: { label: 'Inactif', variant: 'default' },
};

const INTERVENTION_STATUS = {
  planned: { label: 'Planifié', variant: 'info' },
  in_progress: { label: 'En cours', variant: 'warning' },
  completed: { label: 'Terminé', variant: 'success' },
  cancelled: { label: 'Annulé', variant: 'error' },
};

export default function TeacherDetail() {
  const { entity: teacher, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'teachers',
    fetchAction: 'fetchTeachers',
  });
  const {
    updateTeacherIntervention,
    deleteTeacherIntervention,
    deleteTeacherDocument,
  } = useApiStore();

  const [activeTab, setActiveTab] = useURLTab('info');

  if (loading || !teacher) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const contractConfig = CONTRACT_CONFIG[teacher.contractType] || { label: teacher.contractType, variant: 'default' };
  const availConfig = AVAILABILITY_CONFIG[teacher.availability] || AVAILABILITY_CONFIG.available;
  const statusConfig = STATUS_CONFIG[teacher.status] || STATUS_CONFIG.active;
  const specialties = teacher.specialties || [];
  const interventions = teacher.interventions || [];
  const evaluations = teacher.evaluations || [];
  const documents = teacher.documents || [];

  const stats = [
    { label: 'Note moyenne', value: teacher.averageRating ? `${teacher.averageRating.toFixed(1)}/5` : '—', icon: Star, color: 'amber' },
    { label: 'Heures planifiées', value: teacher.totalHoursPlanned || 0, icon: Clock, color: 'blue' },
    { label: 'Heures réalisées', value: teacher.totalHoursCompleted || 0, icon: Clock, color: 'emerald' },
    { label: 'Taux horaire', value: teacher.hourlyRate ? `${teacher.hourlyRate.toLocaleString()} FCFA` : '—', icon: DollarSign, color: 'violet' },
  ];

  return (
    <Page>
      <PageHeader
        title={`${teacher.firstName} ${teacher.lastName}`}
        subtitle={
          <Inline gap={2}>
            <Badge variant={contractConfig.variant} dot>{contractConfig.label}</Badge>
            <Badge variant={availConfig.variant} dot>{availConfig.label}</Badge>
            <Badge variant={statusConfig.variant} dot>{statusConfig.label}</Badge>
          </Inline>
        }
        backAction={() => navigate('/teachers')}
        actions={
          <Button
            variant="secondary"
            icon={Edit2}
            onClick={() => navigate(`/teachers/${id}/edit`)}
          >
            Modifier
          </Button>
        }
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4">
            <Flex gap={3} align="center">
              <div className={`w-9 h-9 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
                <stat.icon size={18} strokeWidth={1.75} className={`text-${stat.color}-600`} />
              </div>
              <Stack gap={0}>
                <Strong className="text-lg">{stat.value}</Strong>
                <Muted className="text-xs">{stat.label}</Muted>
              </Stack>
            </Flex>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="info" icon={Briefcase}>Informations</Tab>
        <Tab value="interventions" icon={Calendar}>Interventions ({interventions.length})</Tab>
        <Tab value="evaluations" icon={Star}>Évaluations ({evaluations.length})</Tab>
        <Tab value="documents" icon={FileText}>Documents ({documents.length})</Tab>
      </Tabs>

      {/* Info Tab */}
      <TabPanel value="info" activeValue={activeTab}>
        <ContentGrid columns={2}>
          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={3}>
                <InfoRow icon={Mail}>{teacher.email}</InfoRow>
                <InfoRow icon={Phone}>{teacher.phone ? formatPhone(teacher.phone) : '—'}</InfoRow>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Spécialités</CardTitle>
            </CardHeader>
            <CardContent>
              {specialties.length > 0 ? (
                <Inline gap={2} className="flex-wrap">
                  {specialties.map((spec, idx) => (
                    <Badge key={idx} variant="info" size="sm">{spec}</Badge>
                  ))}
                </Inline>
              ) : (
                <Muted>Aucune spécialité renseignée</Muted>
              )}
            </CardContent>
          </Card>

          {teacher.notes && (
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Muted className="text-sm whitespace-pre-line">
                  {teacher.notes}
                </Muted>
              </CardContent>
            </Card>
          )}
        </ContentGrid>
      </TabPanel>

      {/* Interventions Tab */}
      <TabPanel value="interventions" activeValue={activeTab}>
        <Card>
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle icon={Calendar}>Interventions</CardTitle>
              <Button
                variant="secondary"
                icon={Plus}
                size="sm"
                onClick={() => navigate(`/teachers/${id}/interventions/new`)}
              >
                Ajouter
              </Button>
            </Flex>
          </CardHeader>
          <CardContent>
            {interventions.length > 0 ? (
              <DataTable
                columns={[
                  { key: 'moduleName', label: 'Module', width: '25%' },
                  { key: 'type', label: 'Type', width: '15%' },
                  { key: 'date', label: 'Date', width: '15%' },
                  { key: 'hours', label: 'Heures', width: '10%', align: 'center' },
                  {
                    key: 'status', label: 'Statut', width: '15%', align: 'center',
                    render: (val) => {
                      const cfg = INTERVENTION_STATUS[val] || { label: val, variant: 'default' };
                      return <Badge variant={cfg.variant} size="sm">{cfg.label}</Badge>;
                    },
                  },
                  {
                    key: 'actions', label: '', width: '10%', align: 'right',
                    render: (_, row) => (
                      <Inline gap={1}>
                        {row.status === 'planned' && (
                          <IconButton
                            icon={Clock}
                            size="sm"
                            tooltip="Marquer en cours"
                            onClick={() => updateTeacherIntervention(id, row._id || row.id, { status: 'in_progress' })}
                          />
                        )}
                        {row.status === 'in_progress' && (
                          <IconButton
                            icon={Star}
                            size="sm"
                            tooltip="Marquer terminé"
                            onClick={() => updateTeacherIntervention(id, row._id || row.id, { status: 'completed' })}
                          />
                        )}
                        <IconButton
                          icon={Trash2}
                          size="sm"
                          variant="ghost"
                          tooltip="Supprimer"
                          onClick={() => deleteTeacherIntervention(id, row._id || row.id)}
                        />
                      </Inline>
                    ),
                  },
                ]}
                data={interventions}
                pageSize={10}
              />
            ) : (
              <EmptyState
                icon={Calendar}
                title="Aucune intervention"
                description="Ajoutez les interventions planifiées pour cet enseignant"
              />
            )}
          </CardContent>
        </Card>
      </TabPanel>

      {/* Evaluations Tab */}
      <TabPanel value="evaluations" activeValue={activeTab}>
        <Card>
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle icon={Star}>Évaluations</CardTitle>
              <Button
                variant="secondary"
                icon={Plus}
                size="sm"
                onClick={() => navigate(`/teachers/${id}/evaluations/new`)}
              >
                Ajouter
              </Button>
            </Flex>
          </CardHeader>
          <CardContent>
            {evaluations.length > 0 ? (
              <Stack gap={3}>
                {evaluations.map((evaluation) => (
                  <Card key={evaluation._id || evaluation.id} className="p-4 bg-[var(--bg-subtle)]">
                    <Flex justify="between" align="start">
                      <Stack gap={1}>
                        <Flex gap={2} align="center">
                          <Strong className="text-sm">
                            {evaluation.evaluatorName || 'Évaluateur anonyme'}
                          </Strong>
                          <Muted className="text-xs">{evaluation.date}</Muted>
                        </Flex>
                        {evaluation.comment && (
                          <Muted className="text-sm">{evaluation.comment}</Muted>
                        )}
                      </Stack>
                      <Badge variant="warning" size="lg">
                        {evaluation.rating}/5
                      </Badge>
                    </Flex>
                  </Card>
                ))}
              </Stack>
            ) : (
              <EmptyState
                icon={Star}
                title="Aucune évaluation"
                description="Ajoutez des évaluations pour cet enseignant"
              />
            )}
          </CardContent>
        </Card>
      </TabPanel>

      {/* Documents Tab */}
      <TabPanel value="documents" activeValue={activeTab}>
        <Card>
          <CardHeader>
            <CardTitle icon={FileText}>Documents</CardTitle>
          </CardHeader>
          <CardContent>
            {documents.length > 0 ? (
              <DataTable
                columns={[
                  { key: 'name', label: 'Nom', width: '30%' },
                  { key: 'type', label: 'Type', width: '20%' },
                  { key: 'uploadedAt', label: 'Date', width: '20%' },
                  {
                    key: 'actions', label: '', width: '10%', align: 'right',
                    render: (_, row) => (
                      <IconButton
                        icon={Trash2}
                        size="sm"
                        variant="ghost"
                        tooltip="Supprimer"
                        onClick={() => deleteTeacherDocument(id, row._id || row.id)}
                      />
                    ),
                  },
                ]}
                data={documents}
                pageSize={10}
              />
            ) : (
              <EmptyState
                icon={FileText}
                title="Aucun document"
                description="Les contrats, CV et autres documents apparaîtront ici"
              />
            )}
          </CardContent>
        </Card>
      </TabPanel>

    </Page>
  );
}
