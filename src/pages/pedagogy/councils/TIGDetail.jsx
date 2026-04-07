import React from 'react';
import {
  ClipboardCheck, Calendar, Clock, User, FileText, CheckCircle, AlertTriangle, Edit2
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks';
import { useURLTab } from '../../../hooks/useURLState';
import {
  Page, PageHeader, Card, Stack, Badge, Text, Muted,
  LoadingState, EmptyState, ContentGrid, ContentRow,
  Tabs, Tab, TabPanel, Button, Divider, EntityLink, Inline,
  ProgressBar, MiniDatasetSection
} from '../../../components/ui';

const STATUS_MAP = {
  assigned: { label: 'Assigne', variant: 'info' },
  in_progress: { label: 'En cours', variant: 'warning' },
  completed: { label: 'Termine', variant: 'success' },
  cancelled: { label: 'Annule', variant: 'default' },
};

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function TIGDetail() {
  const { entity: tig, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'tigs',
    fetchAction: 'fetchTIGs',
  });

  const [tab, setTab] = useURLTab('overview');

  if (loading || !tig) {
    return <Page><LoadingState message="Chargement du TIG..." /></Page>;
  }

  const statusCfg = STATUS_MAP[tig.status] || { label: tig.status, variant: 'default' };
  const progress = tig.hoursRequired > 0
    ? Math.round((tig.hoursCompleted || 0) / tig.hoursRequired * 100)
    : 0;

  return (
    <Page>
      <PageHeader
        title={`TIG - ${tig.studentName || 'Étudiant'}`}
        subtitle={tig.reason}
        backAction={() => navigate(-1)}
        actions={
          <Button icon={Edit2} onClick={() => navigate(`/tig-management/${id}/edit`)}>
            Modifier
          </Button>
        }
      />

      <Card>
        <Tabs value={tab} onChange={setTab}>
          <Tab value="overview" icon={ClipboardCheck}>Vue generale</Tab>
          <Tab value="activities" icon={CheckCircle}>
            Activites
          </Tab>
        </Tabs>
      </Card>

      {tab === 'overview' && (
        <Stack gap={4}>
          <Card>
            <Stack gap={4}>
              <Inline gap={2}>
                <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                {tig.tigType && <Badge variant="default">{tig.tigType}</Badge>}
              </Inline>

              <ContentGrid cols={2}>
                <ContentRow label="Étudiant" icon={User}>
                  {tig.studentId ? (
                    <EntityLink type="student" id={tig.studentId} label={tig.studentName} />
                  ) : (
                    <Text>{tig.studentName || '-'}</Text>
                  )}
                </ContentRow>
                <ContentRow label="Matricule">
                  <Text>{tig.studentMatricule || '-'}</Text>
                </ContentRow>
                <ContentRow label="Motif" icon={FileText}>
                  <Text>{tig.reason || '-'}</Text>
                </ContentRow>
                <ContentRow label="Assigne par">
                  <Text>{tig.assignedBy || '-'}</Text>
                </ContentRow>
                <ContentRow label="Date de debut" icon={Calendar}>
                  <Text>{formatDate(tig.startDate)}</Text>
                </ContentRow>
                <ContentRow label="Echeance" icon={AlertTriangle}>
                  <Text>{formatDate(tig.deadline)}</Text>
                </ContentRow>
              </ContentGrid>

              <Divider />

              <ContentGrid cols={2}>
                <ContentRow label="Heures requises" icon={Clock}>
                  <Text>{tig.hoursRequired || 0}h</Text>
                </ContentRow>
                <ContentRow label="Heures effectuees">
                  <Text>{tig.hoursCompleted || 0}h</Text>
                </ContentRow>
              </ContentGrid>

              <ContentRow label="Progression">
                <ProgressBar value={progress} max={100} />
              </ContentRow>

              {tig.notes && (
                <>
                  <Divider />
                  <ContentRow label="Notes">
                    <Text>{tig.notes}</Text>
                  </ContentRow>
                </>
              )}
            </Stack>
          </Card>
        </Stack>
      )}

      {tab === 'activities' && (
        <Card>
          <MiniDatasetSection
            title="Activités TIG"
            icon={CheckCircle}
            emptyTitle="Aucune activité enregistrée"
            emptyDescription="Les activités effectuées dans le cadre du TIG apparaîtront ici."
            data={tig.activities || []}
            renderItem={(activity) => (
              <Stack gap={1}>
                <Inline gap={2}>
                  <Text>{activity.description || activity.activity || 'Activité'}</Text>
                  <Muted>{activity.hours ? `${activity.hours}h` : ''}</Muted>
                </Inline>
                <Muted>{formatDate(activity.date)}</Muted>
              </Stack>
            )}
          />
        </Card>
      )}
    </Page>
  );
}
