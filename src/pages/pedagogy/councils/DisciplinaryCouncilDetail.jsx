import React, { useEffect } from 'react';
import {
  Gavel, Calendar, MapPin, User, FileText, Edit2, AlertOctagon, Users, Shield, Play
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks';
import { useURLTab } from '../../../hooks/useURLState';
import {
  Page, PageHeader, Card, Stack, Badge, Text, Muted,
  LoadingState, ContentGrid, ContentRow,
  Tabs, Tab, Button, Divider, EntityLink, Inline,
  MiniDatasetSection
} from '../../../components/ui';

const STATUS_MAP = {
  incident_reported: { label: 'Incident signale', variant: 'error' },
  scheduled: { label: 'Planifie', variant: 'info' },
  convocations_sent: { label: 'Convocations envoyees', variant: 'purple' },
  in_progress: { label: 'En cours', variant: 'warning' },
  deliberation: { label: 'Deliberation', variant: 'warning' },
  decided: { label: 'Decision prise', variant: 'success' },
  appealed: { label: 'En appel', variant: 'purple' },
  closed: { label: 'Cloture', variant: 'default' },
};

const CATEGORY_MAP = {
  violence: { label: 'Violence', variant: 'error' },
  cheating: { label: 'Fraude', variant: 'warning' },
  harassment: { label: 'Harcelement', variant: 'error' },
  theft: { label: 'Vol', variant: 'warning' },
  insubordination: { label: 'Insubordination', variant: 'purple' },
  absence: { label: 'Absences', variant: 'info' },
  misconduct: { label: 'Mauvaise conduite', variant: 'default' },
  other: { label: 'Autre', variant: 'default' },
};

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function DisciplinaryCouncilDetail() {
  const { entity: council, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'disciplinaryCouncils',
    fetchAction: 'fetchDisciplinaryCouncils',
  });

  // Force-refresh on every mount so status is always fresh
  const fetchDisciplinaryCouncils = useApiStore(s => s.fetchDisciplinaryCouncils);
  useEffect(() => {
    fetchDisciplinaryCouncils({ force: true });
  }, [fetchDisciplinaryCouncils]);

  const [tab, setTab] = useURLTab('overview');

  if (loading || !council) {
    return <Page><LoadingState message="Chargement du conseil de discipline..." /></Page>;
  }

  const statusCfg = STATUS_MAP[council.status] || { label: council.status, variant: 'default' };
  const categoryCfg = CATEGORY_MAP[council.incident?.category] || { label: council.incident?.category || '-', variant: 'default' };
  const commission = council.commission || council.committee || [];
  const witnesses = council.witnesses || [];
  const sanctions = council.sanctions || [];

  return (
    <Page>
      <PageHeader
        title={council.sessionCode || 'Conseil de Discipline'}
        subtitle={council.student?.name || ''}
        backAction={() => navigate(-1)}
        actions={
          <>
            {council.status === 'scheduled' && (
              <Button
                icon={Play}
                variant="primary"
                onClick={() => navigate(`/disciplinary-councils/${id}/session`)}
              >
                Démarrer
              </Button>
            )}
            {council.status === 'in_progress' && (
              <Button
                icon={Play}
                variant="primary"
                onClick={() => navigate(`/disciplinary-councils/${id}/session`)}
              >
                Reprendre la séance
              </Button>
            )}
            <Button icon={Edit2} onClick={() => navigate(`/disciplinary-councils/${id}/edit`)}>
              Modifier
            </Button>
          </>
        }
      />

      <Card>
        <Tabs value={tab} onChange={setTab}>
          <Tab value="overview" icon={Gavel}>Vue generale</Tab>
          <Tab value="incident" icon={AlertOctagon}>Incident</Tab>
          <Tab value="commission" icon={Users} count={commission.length}>Commission</Tab>
          <Tab value="decision" icon={Shield}>Decision</Tab>
        </Tabs>
      </Card>

      {tab === 'overview' && (
        <Stack gap={4}>
          <Card>
            <Stack gap={4}>
              <Inline gap={2}>
                <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                <Badge variant={categoryCfg.variant}>{categoryCfg.label}</Badge>
              </Inline>

              <ContentGrid cols={2}>
                <ContentRow label="Code dossier">
                  <Text>{council.sessionCode || '-'}</Text>
                </ContentRow>
                <ContentRow label="Étudiant" icon={User}>
                  {council.student?.id || council.student?._id ? (
                    <EntityLink
                      type="student"
                      id={council.student.id || council.student._id}
                      label={council.student.name}
                    />
                  ) : (
                    <Text>{council.student?.name || '-'}</Text>
                  )}
                </ContentRow>
                <ContentRow label="Matricule">
                  <Text>{council.student?.matricule || '-'}</Text>
                </ContentRow>
                <ContentRow label="Date du conseil" icon={Calendar}>
                  <Text>{formatDate(council.scheduledDate)}</Text>
                </ContentRow>
                <ContentRow label="Lieu" icon={MapPin}>
                  <Text>{council.location || '-'}</Text>
                </ContentRow>
              </ContentGrid>
            </Stack>
          </Card>
        </Stack>
      )}

      {tab === 'incident' && (
        <Stack gap={4}>
          <Card>
            <Stack gap={4}>
              <ContentGrid cols={2}>
                <ContentRow label="Catégorie">
                  <Badge variant={categoryCfg.variant}>{categoryCfg.label}</Badge>
                </ContentRow>
                <ContentRow label="Date de l'incident" icon={Calendar}>
                  <Text>{formatDate(council.incident?.date)}</Text>
                </ContentRow>
                <ContentRow label="Lieu de l'incident">
                  <Text>{council.incident?.location || '-'}</Text>
                </ContentRow>
              </ContentGrid>

              <Divider />

              <ContentRow label="Description" icon={FileText}>
                <Text>{council.incident?.description || '-'}</Text>
              </ContentRow>

              {witnesses.length > 0 && (
                <>
                  <Divider />
                  <MiniDatasetSection
                    title="Temoins"
                    icon={User}
                    emptyTitle="Aucun temoin"
                    data={witnesses}
                    renderItem={(w) => (
                      <Inline gap={2}>
                        <Text>{w.name || 'Temoin'}</Text>
                        {w.role && <Muted>{w.role}</Muted>}
                      </Inline>
                    )}
                  />
                </>
              )}
            </Stack>
          </Card>
        </Stack>
      )}

      {tab === 'commission' && (
        <Card>
          <MiniDatasetSection
            title="Membres de la commission"
            icon={Users}
            emptyTitle="Aucun membre enregistre"
            emptyDescription="Les membres du conseil disciplinaire apparaitront ici."
            data={commission}
            renderItem={(member) => (
              <Inline gap={2}>
                <Text>{member.name || `${member.firstName || ''} ${member.lastName || ''}`.trim() || 'Membre'}</Text>
                {member.role && <Badge variant="default">{member.role}</Badge>}
              </Inline>
            )}
          />
        </Card>
      )}

      {tab === 'decision' && (
        <Stack gap={4}>
          <Card>
            <Stack gap={4}>
              <ContentRow label="Statut">
                <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
              </ContentRow>

              {council.decision && (
                <Stack gap={2}>
                  <ContentRow label="Type de decision" icon={Gavel}>
                    <Badge variant="warning">{council.decision.type || '-'}</Badge>
                  </ContentRow>
                  {council.decision.details && (
                    <ContentRow label="Details">
                      <Text>{council.decision.details}</Text>
                    </ContentRow>
                  )}
                  {council.decision.duration && (
                    <ContentRow label="Duree">
                      <Text>{council.decision.duration}</Text>
                    </ContentRow>
                  )}
                  {council.decision.tigHours > 0 && (
                    <ContentRow label="TIG">
                      <Text>{council.decision.tigHours}h — {council.decision.tigType || 'A definir'}</Text>
                    </ContentRow>
                  )}
                  {council.decision.conditions?.length > 0 && (
                    <ContentRow label="Conditions">
                      <Stack gap={1}>
                        {council.decision.conditions.map((c, i) => (
                          <Text key={i}>• {c}</Text>
                        ))}
                      </Stack>
                    </ContentRow>
                  )}
                  {council.decision.votingResult && (
                    <ContentRow label="Vote">
                      <Inline gap={2}>
                        <Badge variant="success">Pour: {council.decision.votingResult.for || 0}</Badge>
                        <Badge variant="error">Contre: {council.decision.votingResult.against || 0}</Badge>
                        <Badge variant="default">Abstention: {council.decision.votingResult.abstain || 0}</Badge>
                      </Inline>
                    </ContentRow>
                  )}
                  {council.decision.decidedAt && (
                    <ContentRow label="Date de decision">
                      <Text>{formatDate(council.decision.decidedAt)}</Text>
                    </ContentRow>
                  )}
                </Stack>
              )}

              {council.deliberation && (
                <Stack gap={2}>
                  {council.deliberation.studentStatement && (
                    <ContentRow label="Declaration de l'etudiant" icon={FileText}>
                      <Text>{council.deliberation.studentStatement}</Text>
                    </ContentRow>
                  )}
                  {council.deliberation.parentStatement && (
                    <ContentRow label="Declaration du parent">
                      <Text>{council.deliberation.parentStatement}</Text>
                    </ContentRow>
                  )}
                  {council.deliberation.discussionSummary && (
                    <ContentRow label="Resume des deliberations">
                      <Text>{council.deliberation.discussionSummary}</Text>
                    </ContentRow>
                  )}
                  {council.deliberation.mitigatingFactors?.length > 0 && (
                    <ContentRow label="Circonstances attenuantes">
                      <Stack gap={1}>
                        {council.deliberation.mitigatingFactors.map((f, i) => (
                          <Text key={i}>• {f}</Text>
                        ))}
                      </Stack>
                    </ContentRow>
                  )}
                  {council.deliberation.aggravatingFactors?.length > 0 && (
                    <ContentRow label="Circonstances aggravantes">
                      <Stack gap={1}>
                        {council.deliberation.aggravatingFactors.map((f, i) => (
                          <Text key={i}>• {f}</Text>
                        ))}
                      </Stack>
                    </ContentRow>
                  )}
                </Stack>
              )}

              {sanctions.length > 0 && (
                <>
                  <Divider />
                  <MiniDatasetSection
                    title="Sanctions"
                    icon={AlertOctagon}
                    emptyTitle="Aucune sanction"
                    data={sanctions}
                    renderItem={(s) => (
                      <Stack gap={1}>
                        <Text>{s.type || s.label || s.description || 'Sanction'}</Text>
                        {s.duration && <Muted>Duree: {s.duration}</Muted>}
                        {s.startDate && <Muted>A partir du {formatDate(s.startDate)}</Muted>}
                      </Stack>
                    )}
                  />
                </>
              )}

              {council.appeal && (
                <>
                  <Divider />
                  <ContentRow label="Appel possible" icon={FileText}>
                    <Badge variant={council.appeal.requested ? 'warning' : 'default'}>
                      {council.appeal.requested ? 'Appel demande' : council.appeal.eligible ? 'Eligible — Delai: ' + formatDate(council.appeal.deadline) : 'Non eligible'}
                    </Badge>
                  </ContentRow>
                </>
              )}
            </Stack>
          </Card>
        </Stack>
      )}
    </Page>
  );
}
