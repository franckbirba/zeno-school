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
} from './ui';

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
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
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
      </div>

      {/* Alerte candidats a risque */}
      {atRiskCandidates.length > 0 && (
        <Alert
          variant="warning"
          title={`${atRiskCandidates.length} candidat${atRiskCandidates.length > 1 ? 's' : ''} a risque d'abandon`}
          icon={AlertTriangle}
        >
          <p className="mb-4">
            Ces candidats n'ont pas mis a jour leur inscription depuis plus de 48h
          </p>

          <div className="grid grid-cols-2 gap-3">
            {atRiskCandidates.map(candidate => (
              <div
                key={candidate.id}
                className="bg-white/60 rounded-xl p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {candidate.firstName} {candidate.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{candidate.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Progression</p>
                    <p className="font-semibold text-amber-600">
                      {candidate.progressPercentage || 0}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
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
                </div>
              </div>
            ))}
          </div>
        </Alert>
      )}

      {/* Analyses */}
      <div className="grid grid-cols-2 gap-6">
        {/* Abandons par raison */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Raisons d'abandon</CardTitle>
              <PieChart size={18} strokeWidth={1.75} className="text-gray-400" />
            </div>
          </CardHeader>
          <CardContent>
            {Object.keys(abandonmentsByReason).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(abandonmentsByReason)
                  .sort((a, b) => b[1] - a[1])
                  .map(([reason, count]) => {
                    const percentage = Math.round((count / abandonments.length) * 100);
                    return (
                      <div key={reason}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-600">
                            {REASON_LABELS[reason] || reason}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <ProgressBar value={percentage} color="danger" size="sm" />
                      </div>
                    );
                  })}

                {abandonments.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Temps moyen avant abandon</span>
                      <span className="font-medium text-gray-900">
                        {avgTimeBeforeAbandon} minutes
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Aucun abandon enregistre</p>
            )}
          </CardContent>
        </Card>

        {/* Abandons par etape */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Etapes d'abandon</CardTitle>
              <BarChart3 size={18} strokeWidth={1.75} className="text-gray-400" />
            </div>
          </CardHeader>
          <CardContent>
            {Object.keys(abandonmentsByStep).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(abandonmentsByStep)
                  .sort((a, b) => parseInt(a[0].split(' ')[1]) - parseInt(b[0].split(' ')[1]))
                  .map(([step, count]) => {
                    const percentage = Math.round((count / abandonments.length) * 100);
                    return (
                      <div key={step}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-600">{step}</span>
                          <span className="text-sm font-medium text-gray-900">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <ProgressBar value={percentage} color="warning" size="sm" />
                      </div>
                    );
                  })}

                {abandonments.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      Conseil : Les etapes avec le plus d'abandons necessitent une simplification
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Aucun abandon enregistre</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Liste des inscriptions */}
      <Card className="p-0">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Suivi des inscriptions</h3>
            <div className="flex items-center gap-3">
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
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Candidat
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Progression
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Etape actuelle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Derniere activite
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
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
                  <tr key={enrollment.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {enrollment.firstName} {enrollment.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{enrollment.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <ProgressBar
                            value={enrollment.progressPercentage || 0}
                            color={getProgressColor()}
                            size="sm"
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-600 min-w-[40px]">
                          {enrollment.progressPercentage || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        Etape {enrollment.currentStep || 1}/5
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm text-gray-600">
                          {lastActivity.toLocaleDateString('fr-FR')}
                        </p>
                        <p className="text-xs text-gray-500">
                          Il y a {hoursSinceActivity}h
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isAbandoned ? (
                        <Badge variant="error" size="lg">Abandonne</Badge>
                      ) : isAtRisk ? (
                        <Badge variant="warning" size="lg">A risque</Badge>
                      ) : enrollment.progressPercentage === 100 ? (
                        <Badge variant="success" size="lg">Complete</Badge>
                      ) : (
                        <Badge variant="info" size="lg">En cours</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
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
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredEnrollments.length === 0 && (
            <EmptyState
              icon={FileText}
              title="Aucune inscription trouvee"
              description="Aucune inscription ne correspond aux criteres selectionnes"
              className="m-6"
            />
          )}
        </div>
      </Card>
    </div>
  );
}
