import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toast, useToast } from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { Dataset } from '../../../components/dataset/Dataset';

// Modal components
import PlanningView from './components/PlanningView';
import CSVCandidateImport from '../candidates/components/CSVCandidateImport';

export default function Admissions() {
  const navigate = useNavigate();

  // === STORES ===
  const {
    fetchCandidates,
    updateCandidate: updateCandidateApi,
  } = useApiStore();

  const { toastProps, showToast } = useToast();

  // === MODAL STATE ===
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);

  // === AIRTABLE SYNC LOGIC ===
  const INTAKE_AIRTABLE_CONFIG = useMemo(() => ({
    'default': {
      tableId: 'tbl0nMwHqrgWB1y0u',
      label: 'Tous les candidats',
      promotionId: null,
      year: null
    }
  }), []);

  const handleSyncAirtable = async () => {
    const { useIntegrationsStore } = await import('../../../store/integrationsStore');
    const integrationsStore = useIntegrationsStore.getState();

    if (!integrationsStore.airtable.baseId || !integrationsStore.airtable.apiKey) {
      const missing = [];
      if (!integrationsStore.airtable.baseId) missing.push('Base ID');
      if (!integrationsStore.airtable.apiKey) missing.push('Personal Access Token');
      showToast(`Configuration Airtable incomplete. Manquant : ${missing.join(', ')}. Allez dans Parametres > Integrations > Airtable pour configurer la connexion.`, 'warning');
      return;
    }

    setSyncLoading(true);
    try {
      const { fetchCandidatesFromAirtable } = await import('../../../services/integrations');
      await fetchCandidates();
      let currentCandidates = useApiStore.getState().candidates;

      let totalCandidates = 0;
      let totalSynced = 0;
      let totalUpdated = 0;

      for (const intakeKey of Object.keys(INTAKE_AIRTABLE_CONFIG)) {
        const intakeConfig = INTAKE_AIRTABLE_CONFIG[intakeKey];
        if (!intakeConfig) continue;

        const airtableCandidates = await fetchCandidatesFromAirtable(intakeConfig.tableId);
        totalCandidates += airtableCandidates.length;

        let syncedToMongo = 0;
        let updatedCount = 0;

        const transformCandidateForMongo = (candidate) => {
          const transformed = { ...candidate };

          const sourceMapping = {
            'Site web': 'website',
            'Recommandation': 'referral',
            'Événement': 'event',
            'Réseaux sociaux': 'social',
            'Réseaux sociaux (Facebook, WhatsApp)': 'social',
            'Partenaire': 'partner',
            'Journée portes ouvertes d\'Epitech Africa': 'event',
            'Séance d\'information dans votre lycée/établissement': 'event',
          };

          if (transformed.source) {
            const matchedSource = Object.keys(sourceMapping).find(key =>
              transformed.source.toLowerCase().includes(key.toLowerCase())
            );
            transformed.source = matchedSource ? sourceMapping[matchedSource] : 'other';
          } else {
            transformed.source = 'other';
          }

          if (transformed.notes) {
            if (typeof transformed.notes === 'string') {
              transformed.notes = [{ content: transformed.notes, author: 'Airtable Import', createdAt: new Date() }];
            } else if (Array.isArray(transformed.notes)) {
              transformed.notes = transformed.notes.map(note =>
                typeof note === 'string' ? { content: note, author: 'Airtable Import', createdAt: new Date() } : note
              );
            } else {
              transformed.notes = [{ content: String(transformed.notes), author: 'Airtable Import', createdAt: new Date() }];
            }
          } else {
            transformed.notes = [];
          }

          if (!transformed.firstName && transformed.lastName) {
            const parts = transformed.lastName.trim().split(' ');
            if (parts.length > 1) {
              transformed.firstName = parts[0];
              transformed.lastName = parts.slice(1).join(' ');
            } else {
              transformed.firstName = transformed.lastName;
              transformed.lastName = '';
            }
          } else if (!transformed.firstName) {
            transformed.firstName = 'Prenom';
          }
          if (!transformed.lastName) transformed.lastName = 'Nom';
          if (!transformed.phone) transformed.phone = 'Non renseigne';

          let stage = 'lead';
          if (transformed.inscription === 'Inscrit' || transformed.inscription === true) {
            stage = 'admitted';
          } else if (transformed.decision) {
            const decision = transformed.decision.toLowerCase();
            if (decision.includes('admis') && !decision.includes('non')) stage = 'admitted';
            else if (decision.includes('non admis') || decision.includes('refus') || decision.includes('perdu') || decision.includes('abandon')) stage = 'rejected';
          } else if (transformed.workflow) {
            const workflow = transformed.workflow.toUpperCase();
            if (workflow.includes('ÉTAPE 3') || workflow.includes('ETAPE 3') || workflow.includes('ADMISSION')) stage = 'admitted';
            else if (workflow.includes('ÉTAPE 2') || workflow.includes('ETAPE 2') || workflow.includes('ENTRETIEN')) stage = 'interview';
            else if (workflow.includes('ÉTAPE 1') || workflow.includes('ETAPE 1') || workflow.includes('TEST')) {
              if (transformed.testStatus && transformed.testStatus.toLowerCase().includes('succès')) stage = 'tests_passed';
              else if (transformed.testStatus && (transformed.testStatus.toLowerCase().includes('échec') || transformed.testStatus.toLowerCase().includes('echoué'))) stage = 'tests_failed';
              else stage = 'tests_sent';
            }
          } else if (transformed.recruitmentStatus) {
            stage = transformed.recruitmentStatus.toLowerCase() === 'done' ? 'preregistered' : 'lead';
          }
          transformed.stage = stage;
          transformed.decision = candidate.decision;
          transformed.testDate = candidate.testDate;
          transformed.interviewLink = candidate.interviewLink;
          transformed.testLink = candidate.testLink;
          transformed.interviewDate = candidate.interviewDate;

          if (transformed.status && !transformed.stage) transformed.stage = transformed.status;
          delete transformed.id;
          delete transformed.status;
          delete transformed.workflow;
          delete transformed.testStatus;
          delete transformed.inscription;
          delete transformed.recruitmentStatus;

          return transformed;
        };

        for (const candidate of airtableCandidates) {
          try {
            const transformedCandidate = transformCandidateForMongo(candidate);
            transformedCandidate.intake = intakeKey;
            const candidateEmail = (transformedCandidate.email || '').toLowerCase().trim();
            const contactId = candidateEmail || `${transformedCandidate.firstName}_${transformedCandidate.lastName}`.toLowerCase();
            transformedCandidate.contactId = contactId;

            const existingApplication = currentCandidates.find(c => {
              if (candidate.airtableId && c.airtableId === candidate.airtableId) return true;
              const existingEmail = (c.email || '').toLowerCase().trim();
              return candidateEmail && existingEmail === candidateEmail && c.program === transformedCandidate.program;
            });

            const contactApplications = candidateEmail
              ? currentCandidates.filter(c => (c.email || '').toLowerCase().trim() === candidateEmail)
              : [];
            const allPrograms = new Set(contactApplications.map(c => c.program).filter(Boolean));
            if (transformedCandidate.program) allPrograms.add(transformedCandidate.program);
            transformedCandidate.programs = Array.from(allPrograms);

            if (existingApplication) {
              const stageOrder = ['lead', 'preregistered', 'tests_sent', 'tests_passed', 'tests_failed', 'interview', 'admitted', 'rejected'];
              const existingStageIndex = stageOrder.indexOf(existingApplication.stage);
              const newStageIndex = stageOrder.indexOf(transformedCandidate.stage);
              const finalStage = (existingApplication.stage === 'rejected' || existingApplication.stage === 'tests_failed')
                ? existingApplication.stage
                : (newStageIndex > existingStageIndex ? transformedCandidate.stage : existingApplication.stage);

              await useApiStore.getState().updateCandidate(existingApplication._id, {
                stage: finalStage,
                programs: transformedCandidate.programs,
                contactId,
                decision: transformedCandidate.decision,
                intake: intakeKey,
                testDate: transformedCandidate.testDate,
                interviewLink: transformedCandidate.interviewLink,
                testLink: transformedCandidate.testLink,
                interviewDate: transformedCandidate.interviewDate,
                airtableId: transformedCandidate.airtableId,
              });
              updatedCount++;
              currentCandidates = useApiStore.getState().candidates;
            } else {
              await useApiStore.getState().addCandidate(transformedCandidate);
              syncedToMongo++;
              currentCandidates = useApiStore.getState().candidates;
              for (const app of contactApplications) {
                await useApiStore.getState().updateCandidate(app._id, { programs: transformedCandidate.programs, contactId });
              }
            }
          } catch (error) {
            // Skip failed candidate
          }
        }

        totalSynced += syncedToMongo;
        totalUpdated += updatedCount;
      }

      await fetchCandidates();
      showToast(`Synchronisation reussie ! ${totalCandidates} candidat(s) importe(s) depuis Airtable, ${totalSynced} nouveau(x) ajoute(s), ${totalUpdated} mis a jour`, 'success');
    } catch (error) {
      showToast(`Erreur de synchronisation : ${error.message}`, 'error');
    } finally {
      setSyncLoading(false);
    }
  };

  // === CUSTOM VIEWS ===
  const customViews = useMemo(() => ({
    PlanningView: (props) => <PlanningView {...props} />,
  }), []);

  // === DATASET ACTION HANDLER ===
  const handleAction = useCallback((actionId, payload) => {
    switch (actionId) {
      case 'addCandidate':
        navigate('/admissions/candidates/new');
        break;
      case 'importCSV':
        setShowCSVImport(true);
        break;
      case 'syncAirtable':
        handleSyncAirtable();
        break;
      case 'showAnalytics':
        navigate('/admissions/analytics');
        break;
      case 'showSettings':
        navigate('/admissions/process-templates');
        break;
      case 'updateField':
        // Drag-and-drop stage change from KanbanView
        if (payload?.field === 'stage' && payload?.id) {
          updateCandidateApi(payload.id, { stage: payload.value });
        }
        break;
      default:
        break;
    }
  }, [updateCandidateApi]);

  // === RENDER ===
  return (
    <>
      <Dataset
        configId="candidates"
        onAction={handleAction}
        customViews={customViews}
      />

      {/* === MODALS === */}
      {showCSVImport && (
        <CSVCandidateImport
          onClose={() => setShowCSVImport(false)}
          onImportComplete={() => setShowCSVImport(false)}
        />
      )}

      <Toast {...toastProps} />
    </>
  );
}
