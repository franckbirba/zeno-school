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
  Filter,
  Download,
  BarChart3,
  PieChart,
} from 'lucide-react';

// Dashboard pour analyser les abandons d'inscription
// Affiche les statistiques, raisons d'abandon, et candidats à risque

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

  // Candidats à risque (> 48h sans activité sur inscription)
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

  // Regroupement des abandons par étape
  const abandonmentsByStep = abandonments.reduce((acc, abandon) => {
    const step = `Étape ${abandon.currentStep}`;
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
    payment_issue: 'Problème de paiement',
    changed_mind: 'Changement d\'avis',
    technical_issue: 'Problème technique',
    accepted_elsewhere: 'Accepté ailleurs',
    financial_difficulty: 'Difficultés financières',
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
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Inscriptions totales</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Users className="text-indigo-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">En cours</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.inProgress}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Clock className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Abandons</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.abandoned}</p>
              <p className="text-xs text-red-500 mt-1">
                {stats.abandonmentRate}% du total
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <TrendingDown className="text-red-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">À risque</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">{atRiskCandidates.length}</p>
              <p className="text-xs text-amber-600 mt-1">
                &gt;48h sans activité
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="text-amber-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Alerte candidats à risque */}
      {atRiskCandidates.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="text-amber-600 flex-shrink-0" size={24} />
            <div>
              <h3 className="font-bold text-amber-900">
                ⚠️ {atRiskCandidates.length} candidat{atRiskCandidates.length > 1 ? 's' : ''} à risque d'abandon
              </h3>
              <p className="text-amber-700 text-sm mt-1">
                Ces candidats n'ont pas mis à jour leur inscription depuis plus de 48h
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {atRiskCandidates.map(candidate => (
              <div
                key={candidate.id}
                className="bg-white rounded-lg p-4 border border-amber-200"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {candidate.firstName} {candidate.lastName}
                    </p>
                    <p className="text-sm text-gray-600">{candidate.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Progression</p>
                    <p className="font-semibold text-amber-600">
                      {candidate.progressPercentage || 0}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => onContactCandidate(candidate, 'email')}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm"
                  >
                    <Mail size={14} />
                    Email
                  </button>
                  <button
                    onClick={() => onContactCandidate(candidate, 'phone')}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm"
                  >
                    <Phone size={14} />
                    Appeler
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analyses */}
      <div className="grid grid-cols-2 gap-6">
        {/* Abandons par raison */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Raisons d'abandon</h3>
            <PieChart size={20} className="text-gray-400" />
          </div>

          {Object.keys(abandonmentsByReason).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(abandonmentsByReason)
                .sort((a, b) => b[1] - a[1])
                .map(([reason, count]) => {
                  const percentage = Math.round((count / abandonments.length) * 100);
                  return (
                    <div key={reason}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-700">
                          {REASON_LABELS[reason] || reason}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-500 transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Aucun abandon enregistré</p>
          )}

          {abandonments.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Temps moyen avant abandon</span>
                <span className="font-semibold text-gray-900">
                  {avgTimeBeforeAbandon} minutes
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Abandons par étape */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Étapes d'abandon</h3>
            <BarChart3 size={20} className="text-gray-400" />
          </div>

          {Object.keys(abandonmentsByStep).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(abandonmentsByStep)
                .sort((a, b) => parseInt(a[0].split(' ')[1]) - parseInt(b[0].split(' ')[1]))
                .map(([step, count]) => {
                  const percentage = Math.round((count / abandonments.length) * 100);
                  return (
                    <div key={step}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-700">{step}</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Aucun abandon enregistré</p>
          )}

          {abandonments.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-xs text-gray-600">
                💡 Conseil : Les étapes avec le plus d'abandons nécessitent une simplification
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Liste des inscriptions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900">Suivi des inscriptions</h3>
            <div className="flex items-center gap-3">
              {/* Filtres */}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">Toutes ({enrollments.length})</option>
                <option value="incomplete">En cours ({stats.inProgress})</option>
                <option value="abandoned">Abandonnées ({stats.abandoned})</option>
                <option value="at_risk">À risque ({atRiskCandidates.length})</option>
              </select>

              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                <Download size={16} />
                Exporter
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Candidat
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Progression
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Étape actuelle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Dernière activité
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredEnrollments.map(enrollment => {
                const isAbandoned = abandonments.some(a => a.candidateId === enrollment.candidateId);
                const isAtRisk = atRiskCandidates.some(c => c.id === enrollment.id);
                const lastActivity = new Date(enrollment.lastSavedAt || enrollment.startedAt);
                const hoursSinceActivity = Math.floor((new Date() - lastActivity) / 1000 / 60 / 60);

                return (
                  <tr key={enrollment.id} className="hover:bg-gray-50">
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
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              isAbandoned ? 'bg-red-500' : enrollment.progressPercentage === 100 ? 'bg-green-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${enrollment.progressPercentage || 0}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-700 min-w-[40px]">
                          {enrollment.progressPercentage || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700">
                        Étape {enrollment.currentStep || 1}/5
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm text-gray-700">
                          {lastActivity.toLocaleDateString('fr-FR')}
                        </p>
                        <p className="text-xs text-gray-500">
                          Il y a {hoursSinceActivity}h
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isAbandoned ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          Abandonné
                        </span>
                      ) : isAtRisk ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                          À risque
                        </span>
                      ) : enrollment.progressPercentage === 100 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          Complété
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          En cours
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Voir détails"
                        >
                          <Eye size={16} className="text-gray-600" />
                        </button>
                        {!isAbandoned && (
                          <>
                            <button
                              onClick={() => onContactCandidate(enrollment, 'email')}
                              className="p-2 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Envoyer email"
                            >
                              <Mail size={16} className="text-indigo-600" />
                            </button>
                            <button
                              onClick={() => onContactCandidate(enrollment, 'phone')}
                              className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                              title="Appeler"
                            >
                              <Phone size={16} className="text-green-600" />
                            </button>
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
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Aucune inscription trouvée</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
