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
  Trophy,
  Globe,
  Code,
} from 'lucide-react';
import { moodleService, admissionTestWorkflow, TEST_STATUS } from '../../../../services/moodleService';
import { useMoodleStore } from '../../../../store/moodleStore';
import { Card, Button, IconButton, Badge, Alert, ProgressBar, LoadingSpinner } from '../../../../components/ui';

/**
 * Affiche le statut des tests Moodle pour un candidat
 * et les actions possibles (envoyer, relancer, voir resultats)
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
        alert('Invitations envoyees avec succes !');
        // Mettre a jour le candidat avec les infos Moodle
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
      // Utiliser le template de relance configure
      const config = useMoodleStore.getState();
      const template = config.emailTemplates.testReminder;

      // Remplacer les variables
      const emailBody = template.body
        .replace(/{{firstName}}/g, candidate.firstName)
        .replace(/{{pendingTests}}/g, testType === 'english' ? 'Test d\'Anglais' : 'Test Technique')
        .replace(/{{testLinks}}/g, candidate.testLinks?.[testType]?.url || '');

      console.log('[Reminder] Email envoye (simulation):', {
        to: candidate.email,
        subject: template.subject,
        body: emailBody,
      });

      alert(`Relance envoyee a ${candidate.firstName} ${candidate.lastName}`);
    } catch (error) {
      console.error('[Reminder] Erreur:', error);
      alert('Erreur lors de l\'envoi de la relance');
    }
  };

  if (!moodleConfigured) {
    return (
      <Alert variant="warning" title="Configuration Moodle requise">
        Veuillez configurer l'integration Moodle dans Parametres &gt; Integrations
      </Alert>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Candidat n'a pas encore recu les tests
  if (!candidate.moodleUserId) {
    return (
      <div className="space-y-4">
        <Alert variant="info">
          Ce candidat n'a pas encore recu ses invitations aux tests d'admission.
        </Alert>
        <Button
          variant="primary"
          icon={Send}
          loading={sending}
          onClick={handleSendTests}
          className="w-full justify-center"
        >
          {sending ? 'Envoi en cours...' : 'Envoyer les invitations aux tests'}
        </Button>
      </div>
    );
  }

  // Afficher le statut des tests
  return (
    <div className="space-y-6">
      {/* En-tete avec action refresh */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <TestTube size={20} strokeWidth={1.75} className="text-primary-600" />
          Tests d'Admission
        </h3>
        <IconButton
          icon={RefreshCw}
          variant="ghost"
          onClick={handleRefresh}
          disabled={refreshing}
          title="Rafraichir"
          className={refreshing ? '[&>svg]:animate-spin' : ''}
        />
      </div>

      {/* Statut global */}
      {testStatus && (
        <div className="grid grid-cols-2 gap-4">
          {/* Test Anglais */}
          <TestCard
            test={testStatus.english}
            type="english"
            icon={Globe}
            label="Test d'Anglais"
            candidate={candidate}
            onSendReminder={() => handleSendReminder('english')}
          />

          {/* Test Technique */}
          <TestCard
            test={testStatus.technical}
            type="technical"
            icon={Code}
            label="Test Technique"
            candidate={candidate}
            onSendReminder={() => handleSendReminder('technical')}
          />
        </div>
      )}

      {/* Resume et action suivante */}
      {testStatus && (
        <Card className={
          testStatus.passed
            ? 'bg-emerald-500/10'
            : testStatus.completed
            ? 'bg-red-500/10'
            : ''
        }>
          <div className="flex items-start gap-3">
            {testStatus.passed ? (
              <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600 mt-0.5" />
            ) : testStatus.completed ? (
              <XCircle size={20} strokeWidth={1.75} className="text-red-600 mt-0.5" />
            ) : (
              <Clock size={20} strokeWidth={1.75} className="text-gray-500 mt-0.5" />
            )}
            <div className="flex-1">
              <p className={`font-semibold ${
                testStatus.passed
                  ? 'text-emerald-700'
                  : testStatus.completed
                  ? 'text-red-700'
                  : 'text-gray-900'
              }`}>
                {testStatus.nextAction.message}
              </p>
              <p className={`text-sm mt-1 ${
                testStatus.passed
                  ? 'text-emerald-600'
                  : testStatus.completed
                  ? 'text-red-600'
                  : 'text-gray-500'
              }`}>
                Action recommandee : {getActionLabel(testStatus.nextAction.action)}
              </p>
            </div>
            <Badge
              variant={
                testStatus.nextAction.priority === 'high'
                  ? 'error'
                  : testStatus.nextAction.priority === 'medium'
                  ? 'warning'
                  : 'default'
              }
              size="lg"
            >
              Priorite {testStatus.nextAction.priority}
            </Badge>
          </div>
        </Card>
      )}
    </div>
  );
}

/**
 * Carte pour un test individuel
 */
function TestCard({ test, type, icon: Icon, label, candidate, onSendReminder }) {
  const getCardClass = () => {
    switch (test.status) {
      case TEST_STATUS.COMPLETED:
        return test.passed ? 'bg-emerald-500/10' : 'bg-red-500/10';
      case TEST_STATUS.IN_PROGRESS:
        return 'bg-primary-500/10';
      case TEST_STATUS.NOT_STARTED:
      default:
        return 'bg-gray-50';
    }
  };

  const getStatusIcon = () => {
    switch (test.status) {
      case TEST_STATUS.COMPLETED:
        return test.passed ? (
          <CheckCircle size={18} strokeWidth={1.75} className="text-emerald-600" />
        ) : (
          <XCircle size={18} strokeWidth={1.75} className="text-red-600" />
        );
      case TEST_STATUS.IN_PROGRESS:
        return <Clock size={18} strokeWidth={1.75} className="text-primary-600" />;
      case TEST_STATUS.NOT_STARTED:
      default:
        return <AlertCircle size={18} strokeWidth={1.75} className="text-gray-400" />;
    }
  };

  const getStatusLabel = () => {
    switch (test.status) {
      case TEST_STATUS.COMPLETED:
        return test.passed ? 'Reussi' : 'Echoue';
      case TEST_STATUS.IN_PROGRESS:
        return 'En cours';
      case TEST_STATUS.NOT_STARTED:
      default:
        return 'Non demarre';
    }
  };

  const getStatusBadgeVariant = () => {
    switch (test.status) {
      case TEST_STATUS.COMPLETED:
        return test.passed ? 'success' : 'error';
      case TEST_STATUS.IN_PROGRESS:
        return 'info';
      case TEST_STATUS.NOT_STARTED:
      default:
        return 'default';
    }
  };

  return (
    <div className={`rounded-2xl p-6 ${getCardClass()}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/60 rounded-xl">
            <Icon size={20} strokeWidth={1.75} className="text-gray-700" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">{label}</p>
            <p className="text-xs text-gray-500">{test.questions} questions - {test.duration} min</p>
          </div>
        </div>
        {getStatusIcon()}
      </div>

      {/* Score si complete */}
      {test.status === TEST_STATUS.COMPLETED && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-500">Score</span>
            <span className="font-semibold text-gray-900">
              {test.score}/{test.maxScore}
            </span>
          </div>
          <ProgressBar
            value={test.score}
            max={test.maxScore}
            color={test.passed ? 'success' : 'danger'}
            size="md"
          />
          <p className="text-xs text-gray-500 mt-2">
            Seuil de reussite : {test.passingScore}%
            {test.completedAt && ` - Complete le ${new Date(test.completedAt).toLocaleDateString('fr-FR')}`}
          </p>
        </div>
      )}

      {/* Statut */}
      <div className="flex items-center justify-between">
        <Badge variant={getStatusBadgeVariant()} size="lg">
          {getStatusLabel()}
        </Badge>

        {/* Bouton d'action */}
        {test.status === TEST_STATUS.NOT_STARTED && (
          <Button
            variant="primary"
            size="sm"
            icon={Mail}
            onClick={onSendReminder}
          >
            Relancer
          </Button>
        )}

        {test.status === TEST_STATUS.IN_PROGRESS && (
          <Badge variant="info-solid" size="lg" className="flex items-center gap-1">
            <Clock size={14} strokeWidth={1.75} />
            En cours...
          </Badge>
        )}

        {test.status === TEST_STATUS.COMPLETED && test.passed && (
          <Trophy size={18} strokeWidth={1.75} className="text-emerald-600" />
        )}
      </div>

      {/* Lien test */}
      {candidate.testLinks?.[type]?.url && test.status !== TEST_STATUS.COMPLETED && (
        <div className="mt-4 pt-4 border-t border-gray-200/50">
          <a
            href={candidate.testLinks[type].url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 transition-colors"
          >
            <Eye size={16} strokeWidth={1.75} />
            Voir le lien du test
          </a>
        </div>
      )}
    </div>
  );
}

/**
 * Helper pour afficher le libelle de l'action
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
