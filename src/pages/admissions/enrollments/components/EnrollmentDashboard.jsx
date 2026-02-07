import { useState } from 'react';
import {
  AlertTriangle,
  TrendingDown,
  Clock,
  Users,
  FileText,
  Mail,
  Phone,
  Eye,
  Download,
  BarChart3,
  PieChart,
} from 'lucide-react';
import {
  StatCard,
  StatsGrid,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Button,
  IconButton,
  Alert,
  EmptyState,
  ProgressBar,
  Select,
  Grid,
  Stack,
  Flex,
  Inline,
  Divider,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  Title,
  Muted,
  LabelValue,
} from '../../../../components/ui';

// Dashboard pour analyser les abandons d'inscription
// Affiche les statistiques, raisons d'abandon, et candidats a risque

export default function EnrollmentDashboard({ enrollments, abandonments, onContactCandidate }) {
  const [filter, setFilter] = useState('all'); // all, abandoned, incomplete, at_risk

  // Calcul des statistiques
  const stats = {
    total: enrollments.length,
    completed: enrollments.filter(e => e.status === 'completed').length,
    inProgress: enrollments.filter(e => e.status === 'in_progress').length,
    abandoned: abandonments.length,
    abandonmentRate: enrollments.length > 0
      ? Math.round((abandonments.length / enrollments.length) * 100)
      : 0,
  };

  // Candidats a risque (> 48h sans activite sur inscription)
  const atRiskCandidates = enrollments.filter(e => {
    if (e.status !== 'in_progress') return false;
    const lastActivity = new Date(e.lastSavedAt || e.startedAt);
    const hoursSinceLastActivity = (new Date() - lastActivity) / 1000 / 60 / 60;
    return hoursSinceLastActivity > 48;
  });

  // Regroupement des abandons par raison
  const abandonmentsByReason = abandonments.reduce((acc, abandon) => {
    const reason = abandon.reason || 'unknown';
    acc[reason] = (acc[reason] || 0) + 1;
    return acc;
  }, {});

  // Regroupement des abandons par etape
  const abandonmentsByStep = abandonments.reduce((acc, abandon) => {
    const step = `Etape ${abandon.currentStep}`;
    acc[step] = (acc[step] || 0) + 1;
    return acc;
  }, {});

  // Temps moyen avant abandon
  const avgTimeBeforeAbandon = abandonments.length > 0
    ? Math.round(abandonments.reduce((sum, a) => sum + (a.timeSpent || 0), 0) / abandonments.length)
    : 0;

  const REASON_LABELS = {
    too_complex: 'Formulaire trop complexe',
    missing_documents: 'Documents manquants',
    payment_issue: 'Probleme de paiement',
    changed_mind: 'Changement d\'avis',
    technical_issue: 'Probleme technique',
    accepted_elsewhere: 'Accepte ailleurs',
    financial_difficulty: 'Difficultes financieres',
    other: 'Autre raison',
  };

  const filteredEnrollments = enrollments.filter(e => {
    if (filter === 'all') return true;
    if (filter === 'abandoned') return abandonments.some(a => a.candidateId === e.candidateId);
    if (filter === 'incomplete') return e.status === 'in_progress' && e.progressPercentage < 100;
    if (filter === 'at_risk') return atRiskCandidates.some(c => c.id === e.id);
    return true;
  });

  return (
    <Stack gap={6}>
      {/* Stats Cards */}
      <StatsGrid columns={4}>
        <StatCard
          icon={Users}
          label="Inscriptions totales"
          value={stats.total}
          color="blue"
        />

        <StatCard
          icon={Clock}
          label="En cours"
          value={stats.inProgress}
          color="blue"
        />

        <StatCard
          icon={TrendingDown}
          label="Abandons"
          value={stats.abandoned}
          subValue={`${stats.abandonmentRate}% du total`}
          color="red"
        />

        <StatCard
          icon={AlertTriangle}
          label="A risque"
          value={atRiskCandidates.length}
          subValue=">48h sans activite"
          color="orange"
        />
      </StatsGrid>

      {/* Alerte candidats a risque */}
      {atRiskCandidates.length > 0 && (
        <Alert
          variant="warning"
          title={`${atRiskCandidates.length} candidat${atRiskCandidates.length > 1 ? 's' : ''} a risque d'abandon`}
          icon={AlertTriangle}
        >
          <Stack gap={4}>
            <Muted>
              Ces candidats n'ont pas mis a jour leur inscription depuis plus de 48h
            </Muted>

            <Grid columns={2} gap={3}>
              {atRiskCandidates.map(candidate => (
                <Card key={candidate.id} className="bg-white/60">
                  <CardContent>
                    <Stack gap={3}>
                      <Flex justify="between" align="start">
                        <Stack gap={1}>
                          <Title>
                            {candidate.firstName} {candidate.lastName}
                          </Title>
                          <Muted>{candidate.email}</Muted>
                        </Stack>
                        <Stack gap={1} className="text-right">
                          <Muted>Progression</Muted>
                          <Title className="text-amber-600">
                            {candidate.progressPercentage || 0}%
                          </Title>
                        </Stack>
                      </Flex>

                      <Inline gap={2}>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Mail}
                          onClick={() => onContactCandidate(candidate, 'email')}
                          className="flex-1"
                        >
                          Email
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Phone}
                          onClick={() => onContactCandidate(candidate, 'phone')}
                          className="flex-1"
                        >
                          Appeler
                        </Button>
                      </Inline>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Grid>
          </Stack>
        </Alert>
      )}

      {/* Analyses */}
      <Grid columns={2} gap={6}>
        {/* Abandons par raison */}
        <Card>
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle>Raisons d'abandon</CardTitle>
              <PieChart size={18} strokeWidth={1.75} className="text-gray-400" />
            </Flex>
          </CardHeader>
          <CardContent>
            {Object.keys(abandonmentsByReason).length > 0 ? (
              <Stack gap={4}>
                {Object.entries(abandonmentsByReason)
                  .sort((a, b) => b[1] - a[1])
                  .map(([reason, count]) => {
                    const percentage = Math.round((count / abandonments.length) * 100);
                    return (
                      <Stack key={reason} gap={2}>
                        <Flex justify="between" align="center">
                          <Muted>
                            {REASON_LABELS[reason] || reason}
                          </Muted>
                          <Title>
                            {count} ({percentage}%)
                          </Title>
                        </Flex>
                        <ProgressBar value={percentage} color="danger" size="sm" />
                      </Stack>
                    );
                  })}

                {abandonments.length > 0 && (
                  <Stack gap={0}>
                    <Divider className="my-4" />
                    <LabelValue
                      label="Temps moyen avant abandon"
                      value={`${avgTimeBeforeAbandon} minutes`}
                      horizontal
                    />
                  </Stack>
                )}
              </Stack>
            ) : (
              <Muted className="text-center py-8 block">Aucun abandon enregistre</Muted>
            )}
          </CardContent>
        </Card>

        {/* Abandons par etape */}
        <Card>
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle>Etapes d'abandon</CardTitle>
              <BarChart3 size={18} strokeWidth={1.75} className="text-gray-400" />
            </Flex>
          </CardHeader>
          <CardContent>
            {Object.keys(abandonmentsByStep).length > 0 ? (
              <Stack gap={4}>
                {Object.entries(abandonmentsByStep)
                  .sort((a, b) => parseInt(a[0].split(' ')[1]) - parseInt(b[0].split(' ')[1]))
                  .map(([step, count]) => {
                    const percentage = Math.round((count / abandonments.length) * 100);
                    return (
                      <Stack key={step} gap={2}>
                        <Flex justify="between" align="center">
                          <Muted>{step}</Muted>
                          <Title>
                            {count} ({percentage}%)
                          </Title>
                        </Flex>
                        <ProgressBar value={percentage} color="warning" size="sm" />
                      </Stack>
                    );
                  })}

                {abandonments.length > 0 && (
                  <Stack gap={0}>
                    <Divider className="my-4" />
                    <Muted>
                      Conseil : Les etapes avec le plus d'abandons necessitent une simplification
                    </Muted>
                  </Stack>
                )}
              </Stack>
            ) : (
              <Muted className="text-center py-8 block">Aucun abandon enregistre</Muted>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Liste des inscriptions */}
      <Card className="p-0">
        <CardContent className="p-6 pb-0">
          <Flex justify="between" align="center">
            <Title className="text-lg">Suivi des inscriptions</Title>
            <Inline gap={3}>
              {/* Filtres */}
              <Select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-auto"
              >
                <option value="all">Toutes ({enrollments.length})</option>
                <option value="incomplete">En cours ({stats.inProgress})</option>
                <option value="abandoned">Abandonnees ({stats.abandoned})</option>
                <option value="at_risk">A risque ({atRiskCandidates.length})</option>
              </Select>

              <Button variant="secondary" icon={Download}>
                Exporter
              </Button>
            </Inline>
          </Flex>
        </CardContent>

        <CardContent className="p-0">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Candidat</TableHeader>
                <TableHeader>Progression</TableHeader>
                <TableHeader>Etape actuelle</TableHeader>
                <TableHeader>Derniere activite</TableHeader>
                <TableHeader>Statut</TableHeader>
                <TableHeader>Actions</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredEnrollments.map(enrollment => {
                const isAbandoned = abandonments.some(a => a.candidateId === enrollment.candidateId);
                const isAtRisk = atRiskCandidates.some(c => c.id === enrollment.id);
                const lastActivity = new Date(enrollment.lastSavedAt || enrollment.startedAt);
                const hoursSinceActivity = Math.floor((new Date() - lastActivity) / 1000 / 60 / 60);

                const getProgressColor = () => {
                  if (isAbandoned) return 'danger';
                  if (enrollment.progressPercentage === 100) return 'success';
                  return 'primary';
                };

                return (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      <Stack gap={1}>
                        <Title>
                          {enrollment.firstName} {enrollment.lastName}
                        </Title>
                        <Muted>{enrollment.email}</Muted>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Inline gap={3}>
                        <ProgressBar
                          value={enrollment.progressPercentage || 0}
                          color={getProgressColor()}
                          size="sm"
                          className="flex-1"
                        />
                        <Title className="min-w-[40px]">
                          {enrollment.progressPercentage || 0}%
                        </Title>
                      </Inline>
                    </TableCell>
                    <TableCell>
                      <Muted>
                        Etape {enrollment.currentStep || 1}/5
                      </Muted>
                    </TableCell>
                    <TableCell>
                      <Stack gap={1}>
                        <Muted>
                          {lastActivity.toLocaleDateString('fr-FR')}
                        </Muted>
                        <Muted>
                          Il y a {hoursSinceActivity}h
                        </Muted>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {isAbandoned ? (
                        <Badge variant="error" size="lg">Abandonne</Badge>
                      ) : isAtRisk ? (
                        <Badge variant="warning" size="lg">A risque</Badge>
                      ) : enrollment.progressPercentage === 100 ? (
                        <Badge variant="success" size="lg">Complete</Badge>
                      ) : (
                        <Badge variant="info" size="lg">En cours</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Inline gap={1}>
                        <IconButton
                          icon={Eye}
                          variant="ghost"
                          size="sm"
                          title="Voir details"
                        />
                        {!isAbandoned && (
                          <>
                            <IconButton
                              icon={Mail}
                              variant="ghost"
                              size="sm"
                              onClick={() => onContactCandidate(enrollment, 'email')}
                              title="Envoyer email"
                            />
                            <IconButton
                              icon={Phone}
                              variant="ghost"
                              size="sm"
                              onClick={() => onContactCandidate(enrollment, 'phone')}
                              title="Appeler"
                            />
                          </>
                        )}
                      </Inline>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {filteredEnrollments.length === 0 && (
            <EmptyState
              icon={FileText}
              title="Aucune inscription trouvee"
              description="Aucune inscription ne correspond aux criteres selectionnes"
              className="m-6"
            />
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
