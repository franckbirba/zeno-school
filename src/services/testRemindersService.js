/**
 * Service de gestion des relances automatiques pour les tests Moodle
 *
 * Fonctionnalités :
 * - Détection des candidats à relancer
 * - Envoi automatique des emails de relance
 * - Tracking des relances envoyées
 * - Respect des délais configurés dans moodleStore
 */

import { useAppStore } from '../store/appStore';
import { useMoodleStore } from '../store/moodleStore';
import { admissionTestWorkflow, TEST_STATUS } from './moodleService';

export class TestRemindersService {
  /**
   * Traiter toutes les relances en attente
   * Cette méthode doit être appelée régulièrement (cron job en production)
   */
  async processAllReminders() {
    console.log('[Reminders] Traitement des relances...');

    const { candidates } = useAppStore.getState();
    const moodleStore = useMoodleStore.getState();
    const remindersConfig = moodleStore.reminderConfig;

    if (!remindersConfig.autoSend) {
      console.log('[Reminders] Envoi automatique désactivé');
      return { sent: 0, skipped: candidates.length };
    }

    const results = {
      sent: [],
      failed: [],
      skipped: [],
    };

    // Filtrer les candidats qui ont un compte Moodle
    const candidatesWithMoodle = candidates.filter(c => c.moodleUserId);

    for (const candidate of candidatesWithMoodle) {
      try {
        const reminderResult = await this.checkAndSendReminder(candidate);

        if (reminderResult.sent) {
          results.sent.push({
            candidate,
            testType: reminderResult.testType,
            delay: reminderResult.delay,
          });
        } else if (reminderResult.skipped) {
          results.skipped.push(candidate);
        }
      } catch (error) {
        console.error('[Reminders] Erreur pour', candidate.email, error);
        results.failed.push({ candidate, error: error.message });
      }
    }

    console.log('[Reminders] Traitement terminé:', results);
    return results;
  }

  /**
   * Vérifier si un candidat doit recevoir une relance et l'envoyer
   */
  async checkAndSendReminder(candidate) {
    if (!candidate.moodleUserId || !candidate.testLinks) {
      return { sent: false, skipped: true, reason: 'Pas de compte Moodle' };
    }

    // Récupérer le statut des tests
    try {
      const progress = await admissionTestWorkflow.checkCandidateProgress(
        candidate.id,
        candidate.moodleUserId
      );

      const config = useMoodleStore.getState();
      const delays = config.reminderConfig.delays;

      // Initialiser le tracking des relances si inexistant
      if (!candidate.remindersSent) {
        candidate.remindersSent = {
          english: [],
          technical: [],
        };
      }

      // Vérifier si le test d'anglais nécessite une relance
      if (progress.english.status === TEST_STATUS.NOT_STARTED) {
        const shouldSend = this.shouldSendReminder(
          candidate.testLinks.english.createdAt || candidate.createdAt,
          candidate.remindersSent.english,
          delays
        );

        if (shouldSend) {
          await this.sendReminder(candidate, 'english', shouldSend.delayIndex);
          candidate.remindersSent.english.push({
            sentAt: new Date().toISOString(),
            delayIndex: shouldSend.delayIndex,
            delay: delays[shouldSend.delayIndex],
          });

          // Mettre à jour le candidat dans le store
          useAppStore.getState().updateCandidate(candidate.id, candidate);

          return {
            sent: true,
            testType: 'english',
            delay: delays[shouldSend.delayIndex],
          };
        }
      }

      // Vérifier si le test technique nécessite une relance
      if (progress.technical.status === TEST_STATUS.NOT_STARTED) {
        const shouldSend = this.shouldSendReminder(
          candidate.testLinks.technical.createdAt || candidate.createdAt,
          candidate.remindersSent.technical,
          delays
        );

        if (shouldSend) {
          await this.sendReminder(candidate, 'technical', shouldSend.delayIndex);
          candidate.remindersSent.technical.push({
            sentAt: new Date().toISOString(),
            delayIndex: shouldSend.delayIndex,
            delay: delays[shouldSend.delayIndex],
          });

          // Mettre à jour le candidat dans le store
          useAppStore.getState().updateCandidate(candidate.id, candidate);

          return {
            sent: true,
            testType: 'technical',
            delay: delays[shouldSend.delayIndex],
          };
        }
      }

      return { sent: false, skipped: true, reason: 'Aucune relance nécessaire' };
    } catch (error) {
      console.error('[Reminders] Erreur vérification:', error);
      throw error;
    }
  }

  /**
   * Déterminer si une relance doit être envoyée
   * @param {string} invitationDate - Date d'envoi de l'invitation
   * @param {Array} remindersSent - Liste des relances déjà envoyées
   * @param {Array} delays - Configuration des délais
   * @returns {Object|null} - {delayIndex} si relance nécessaire, null sinon
   */
  shouldSendReminder(invitationDate, remindersSent, delays) {
    const now = new Date();
    const sentDate = new Date(invitationDate);
    const hoursSinceSent = (now - sentDate) / (1000 * 60 * 60);

    // Parcourir les délais configurés
    for (let i = 0; i < delays.length; i++) {
      const delay = delays[i];
      const targetHours = delay.hours;

      // Vérifier si ce délai est atteint
      if (hoursSinceSent >= targetHours) {
        // Vérifier si cette relance n'a pas déjà été envoyée
        const alreadySent = remindersSent.some(r => r.delayIndex === i);

        if (!alreadySent) {
          return { delayIndex: i };
        }
      }
    }

    return null;
  }

  /**
   * Envoyer un email de relance
   */
  async sendReminder(candidate, testType, delayIndex) {
    const config = useMoodleStore.getState();
    const template = config.emailTemplates.testReminder;
    const delay = config.reminderConfig.delays[delayIndex];

    const testName = testType === 'english' ? 'Test d\'Anglais' : 'Test Technique';
    const testLink = candidate.testLinks?.[testType]?.url || '';

    // Remplacer les variables dans le template
    const emailBody = template.body
      .replace(/{{firstName}}/g, candidate.firstName)
      .replace(/{{pendingTests}}/g, testName)
      .replace(/{{testLinks}}/g, testLink);

    const emailData = {
      to: candidate.email,
      subject: template.subject,
      body: emailBody,
      type: 'reminder',
      testType,
      delayIndex,
      delay: delay.label,
    };

    console.log('[Reminders] Email envoyé (simulation):', emailData);

    // En production, intégrer avec votre service d'email
    // await sendEmail(emailData);

    return {
      success: true,
      sentAt: new Date().toISOString(),
      messageId: `REMINDER_${Date.now()}`,
    };
  }

  /**
   * Obtenir les statistiques des relances
   */
  getRemindersStats() {
    const { candidates } = useAppStore.getState();
    const candidatesWithReminders = candidates.filter(c => c.remindersSent);

    const stats = {
      totalCandidates: candidates.length,
      candidatesWithMoodle: candidates.filter(c => c.moodleUserId).length,
      totalRemindersSent: 0,
      remindersByTest: {
        english: 0,
        technical: 0,
      },
      remindersByDelay: {},
    };

    candidatesWithReminders.forEach(candidate => {
      if (candidate.remindersSent.english) {
        stats.totalRemindersSent += candidate.remindersSent.english.length;
        stats.remindersByTest.english += candidate.remindersSent.english.length;
      }
      if (candidate.remindersSent.technical) {
        stats.totalRemindersSent += candidate.remindersSent.technical.length;
        stats.remindersByTest.technical += candidate.remindersSent.technical.length;
      }
    });

    return stats;
  }

  /**
   * Obtenir la liste des candidats qui nécessitent une relance
   * (utile pour affichage dans le dashboard)
   */
  async getCandidatesPendingReminders() {
    const { candidates } = useAppStore.getState();
    const candidatesWithMoodle = candidates.filter(c => c.moodleUserId);
    const pending = [];

    for (const candidate of candidatesWithMoodle) {
      try {
        const progress = await admissionTestWorkflow.checkCandidateProgress(
          candidate.id,
          candidate.moodleUserId
        );

        const config = useMoodleStore.getState();
        const delays = config.reminderConfig.delays;

        let needsReminder = false;
        let testType = null;

        if (progress.english.status === TEST_STATUS.NOT_STARTED) {
          const shouldSend = this.shouldSendReminder(
            candidate.testLinks?.english?.createdAt || candidate.createdAt,
            candidate.remindersSent?.english || [],
            delays
          );
          if (shouldSend) {
            needsReminder = true;
            testType = 'english';
          }
        }

        if (!needsReminder && progress.technical.status === TEST_STATUS.NOT_STARTED) {
          const shouldSend = this.shouldSendReminder(
            candidate.testLinks?.technical?.createdAt || candidate.createdAt,
            candidate.remindersSent?.technical || [],
            delays
          );
          if (shouldSend) {
            needsReminder = true;
            testType = 'technical';
          }
        }

        if (needsReminder) {
          pending.push({
            candidate,
            testType,
            progress,
          });
        }
      } catch (error) {
        console.error('[Reminders] Erreur check pending:', error);
      }
    }

    return pending;
  }
}

// Export singleton
export const testRemindersService = new TestRemindersService();

/**
 * Hook pour utiliser le service de relances dans les composants React
 */
export function useTestReminders() {
  const [processing, setProcessing] = React.useState(false);
  const [result, setResult] = React.useState(null);

  const processReminders = async () => {
    setProcessing(true);
    try {
      const res = await testRemindersService.processAllReminders();
      setResult(res);
      return res;
    } catch (error) {
      console.error('[Reminders Hook] Erreur:', error);
      throw error;
    } finally {
      setProcessing(false);
    }
  };

  const getStats = () => {
    return testRemindersService.getRemindersStats();
  };

  const getPendingCount = async () => {
    const pending = await testRemindersService.getCandidatesPendingReminders();
    return pending.length;
  };

  return {
    processReminders,
    getStats,
    getPendingCount,
    processing,
    result,
  };
}
