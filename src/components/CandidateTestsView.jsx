import React, { useState, useEffect } from 'react';
import {
  TestTube,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Send,
  Mail,
  Eye,
  RefreshCw,
  Loader,
  Trophy,
  TrendingUp,
} from 'lucide-react';
import { moodleService, admissionTestWorkflow, TEST_STATUS } from '../services/moodleService';
import { useMoodleStore } from '../store/moodleStore';

/**
 * Affiche le statut des tests Moodle pour un candidat
 * et les actions possibles (envoyer, relancer, voir résultats)
 */
export default function CandidateTestsView({ candidate }) {
  const [testStatus, setTestStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { getConfigStatus } = useMoodleStore();
  const moodleConfigured = getConfigStatus().configured;

  // Charger le statut des tests
  useEffect(() => {
    if (candidate.moodleUserId && moodleConfigured) {
      loadTestStatus();
    }
  }, [candidate.id, moodleConfigured]);

  const loadTestStatus = async () => {
    setLoading(true);
    try {
      const progress = await admissionTestWorkflow.checkCandidateProgress(
        candidate.id,
        candidate.moodleUserId
      );
      setTestStatus(progress);
    } catch (error) {
      console.error('[Tests] Erreur chargement statut:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendTests = async () => {
    setSending(true);
    try {
      const result = await admissionTestWorkflow.initiateCandidateTesting(candidate);
      if (result.success) {
        alert('Invitations envoyées avec succès !');
        // Mettre à jour le candidat avec les infos Moodle
        candidate.moodleUserId = result.moodleUser.id;
        candidate.testLinks = result.testLinks;
        loadTestStatus();
      } else {
        alert('Erreur lors de l\'envoi: ' + result.error);
      }
    } catch (error) {
      console.error('[Tests] Erreur envoi:', error);
      alert('Erreur lors de l\'envoi des tests');
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadTestStatus();
    } finally {
      setRefreshing(false);
    }
  };

  const handleSendReminder = async (testType) => {
    try {
      // Utiliser le template de relance configuré
      const config = useMoodleStore.getState();
      const template = config.emailTemplates.testReminder;

      // Remplacer les variables
      const emailBody = template.body
        .replace(/{{firstName}}/g, candidate.firstName)
        .replace(/{{pendingTests}}/g, testType === 'english' ? 'Test d\'Anglais' : 'Test Technique')
        .replace(/{{testLinks}}/g, candidate.testLinks?.[testType]?.url || '');

      console.log('[Reminder] Email envoyé (simulation):', {
        to: candidate.email,
        subject: template.subject,
        body: emailBody,
      });

      alert(`Relance envoyée à ${candidate.firstName} ${candidate.lastName}`);
    } catch (error) {
      console.error('[Reminder] Erreur:', error);
      alert('Erreur lors de l\'envoi de la relance');
    }
  };

  if (!moodleConfigured) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle size={20} className="text-amber-600 mt-0.5" />
        <div>
          <p className="font-medium text-amber-900">Configuration Moodle requise</p>
          <p className="text-sm text-amber-700 mt-1">
            Veuillez configurer l'intégration Moodle dans Paramètres &gt; Intégrations
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader size={24} className="animate-spin text-primary-600" />
      </div>
    );
  }

  // Candidat n'a pas encore reçu les tests
  if (!candidate.moodleUserId) {
    return (
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-700">
            Ce candidat n'a pas encore reçu ses invitations aux tests d'admission.
          </p>
        </div>
        <button
          onClick={handleSendTests}
          disabled={sending}
          className="w-full px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          {sending ? (
            <>
              <Loader size={18} className="animate-spin" />
              Envoi en cours...
            </>
          ) : (
            <>
              <Send size={18} />
              Envoyer les invitations aux tests
            </>
          )}
        </button>
      </div>
    );
  }

  // Afficher le statut des tests
  return (
    <div className="space-y-6">
      {/* En-tête avec action refresh */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <TestTube size={20} className="text-primary-600" />
          Tests d'Admission
        </h3>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="Rafraîchir"
        >
          <RefreshCw size={18} className={`text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Statut global */}
      {testStatus && (
        <div className="grid grid-cols-2 gap-4">
          {/* Test Anglais */}
          <TestCard
            test={testStatus.english}
            type="english"
            icon="🇬🇧"
            label="Test d'Anglais"
            candidate={candidate}
            onSendReminder={() => handleSendReminder('english')}
          />

          {/* Test Technique */}
          <TestCard
            test={testStatus.technical}
            type="technical"
            icon="💻"
            label="Test Technique"
            candidate={candidate}
            onSendReminder={() => handleSendReminder('technical')}
          />
        </div>
      )}

      {/* Résumé et action suivante */}
      {testStatus && (
        <div className={`p-4 rounded-xl border ${
          testStatus.passed
            ? 'bg-green-50 border-green-200'
            : testStatus.completed
            ? 'bg-red-50 border-red-200'
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-start gap-3">
            {testStatus.passed ? (
              <CheckCircle size={24} className="text-green-600 mt-0.5" />
            ) : testStatus.completed ? (
              <XCircle size={24} className="text-red-600 mt-0.5" />
            ) : (
              <Clock size={24} className="text-gray-600 mt-0.5" />
            )}
            <div className="flex-1">
              <p className={`font-semibold ${
                testStatus.passed
                  ? 'text-green-900'
                  : testStatus.completed
                  ? 'text-red-900'
                  : 'text-gray-900'
              }`}>
                {testStatus.nextAction.message}
              </p>
              <p className={`text-sm mt-1 ${
                testStatus.passed
                  ? 'text-green-700'
                  : testStatus.completed
                  ? 'text-red-700'
                  : 'text-gray-700'
              }`}>
                Action recommandée : {getActionLabel(testStatus.nextAction.action)}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              testStatus.nextAction.priority === 'high'
                ? 'bg-red-100 text-red-700'
                : testStatus.nextAction.priority === 'medium'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-gray-100 text-gray-700'
            }`}>
              Priorité {testStatus.nextAction.priority}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Carte pour un test individuel
 */
function TestCard({ test, type, icon, label, candidate, onSendReminder }) {
  const getStatusColor = () => {
    switch (test.status) {
      case TEST_STATUS.COMPLETED:
        return test.passed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200';
      case TEST_STATUS.IN_PROGRESS:
        return 'bg-blue-50 border-blue-200';
      case TEST_STATUS.NOT_STARTED:
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = () => {
    switch (test.status) {
      case TEST_STATUS.COMPLETED:
        return test.passed ? (
          <CheckCircle size={20} className="text-green-600" />
        ) : (
          <XCircle size={20} className="text-red-600" />
        );
      case TEST_STATUS.IN_PROGRESS:
        return <Clock size={20} className="text-blue-600" />;
      case TEST_STATUS.NOT_STARTED:
      default:
        return <AlertCircle size={20} className="text-gray-400" />;
    }
  };

  const getStatusLabel = () => {
    switch (test.status) {
      case TEST_STATUS.COMPLETED:
        return test.passed ? 'Réussi' : 'Échoué';
      case TEST_STATUS.IN_PROGRESS:
        return 'En cours';
      case TEST_STATUS.NOT_STARTED:
      default:
        return 'Non démarré';
    }
  };

  return (
    <div className={`p-4 rounded-xl border ${getStatusColor()}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{icon}</span>
          <div>
            <p className="font-semibold text-gray-900">{label}</p>
            <p className="text-xs text-gray-600">{test.questions} questions • {test.duration} min</p>
          </div>
        </div>
        {getStatusIcon()}
      </div>

      {/* Score si complété */}
      {test.status === TEST_STATUS.COMPLETED && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-600">Score</span>
            <span className="font-semibold text-gray-900">
              {test.score}/{test.maxScore}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                test.passed ? 'bg-green-500' : 'bg-red-500'
              }`}
              style={{ width: `${(test.score / test.maxScore) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-1">
            Seuil de réussite : {test.passingScore}%
            {test.completedAt && ` • Complété le ${new Date(test.completedAt).toLocaleDateString('fr-FR')}`}
          </p>
        </div>
      )}

      {/* Statut */}
      <div className="flex items-center justify-between">
        <span className={`text-sm font-medium ${
          test.status === TEST_STATUS.COMPLETED
            ? test.passed
              ? 'text-green-700'
              : 'text-red-700'
            : test.status === TEST_STATUS.IN_PROGRESS
            ? 'text-blue-700'
            : 'text-gray-600'
        }`}>
          {getStatusLabel()}
        </span>

        {/* Bouton d'action */}
        {test.status === TEST_STATUS.NOT_STARTED && (
          <button
            onClick={onSendReminder}
            className="px-3 py-1 text-xs bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-1"
          >
            <Mail size={14} />
            Relancer
          </button>
        )}

        {test.status === TEST_STATUS.IN_PROGRESS && (
          <span className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg">
            <Clock size={14} className="inline mr-1" />
            En cours...
          </span>
        )}

        {test.status === TEST_STATUS.COMPLETED && test.passed && (
          <Trophy size={18} className="text-green-600" />
        )}
      </div>

      {/* Lien test */}
      {candidate.testLinks?.[type]?.url && test.status !== TEST_STATUS.COMPLETED && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <a
            href={candidate.testLinks[type].url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            <Eye size={14} />
            Voir le lien du test
          </a>
        </div>
      )}
    </div>
  );
}

/**
 * Helper pour afficher le libellé de l'action
 */
function getActionLabel(action) {
  const labels = {
    SEND_REMINDER: 'Envoyer une relance',
    REMINDER_ENGLISH: 'Relancer pour test d\'anglais',
    REMINDER_TECHNICAL: 'Relancer pour test technique',
    SCHEDULE_INTERVIEW: 'Planifier un entretien',
    SEND_REJECTION: 'Envoyer notification de refus',
  };
  return labels[action] || action;
}
