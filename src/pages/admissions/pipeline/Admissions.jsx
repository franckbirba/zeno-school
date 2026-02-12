import { useState, useCallback, useMemo } from 'react';
import { useApiStore } from '../../../store/apiStore';
import { useAdmissionsStore } from '../../../store/admissionsStore';
import { Dataset } from '../../../components/dataset/Dataset';

// Modal components
import AddCandidateModal from './components/AddCandidateModal';
import PlanningView from './components/PlanningView';
import ProcessTemplatesListModal from './components/ProcessTemplatesListModal';
import CampaignModal from './components/CampaignModal';
import AnalyticsDashboardModal from './components/AnalyticsDashboardModal';
import CSVCandidateImport from '../candidates/components/CSVCandidateImport';

export default function Admissions() {
  // === STORES ===
  const {
    candidates: apiCandidates,
    fetchCandidates,
    addCandidate: addCandidateApi,
    updateCandidate: updateCandidateApi,
  } = useApiStore();

  const {
    addCampaign,
    getConversionRateByStage,
    getAverageTimePerStage,
    getStatsBySource,
    getPredictedAcceptances,
  } = useAdmissionsStore();

  const candidates = apiCandidates;

  // === MODAL STATE ===
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [showAnalyticsDashboard, setShowAnalyticsDashboard] = useState(false);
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
      alert(`Configuration Airtable incomplete.\n\nManquant : ${missing.join(', ')}\n\nAllez dans Parametres > Integrations > Airtable pour configurer la connexion.`);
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
      alert(`Synchronisation reussie !\n\n${totalCandidates} candidat(s) importe(s) depuis Airtable\n${totalSynced} nouveau(x) candidat(s) ajoute(s)\n${totalUpdated} candidat(s) mis a jour`);
    } catch (error) {
      alert(`Erreur de synchronisation :\n\n${error.message}`);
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
        setShowAddModal(true);
        break;
      case 'importCSV':
        setShowCSVImport(true);
        break;
      case 'syncAirtable':
        handleSyncAirtable();
        break;
      case 'showAnalytics':
        setShowAnalyticsDashboard(true);
        break;
      case 'showSettings':
        setShowProcessModal(true);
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
      {showAddModal && (
        <AddCandidateModal
          onClose={() => setShowAddModal(false)}
          onAdd={addCandidateApi}
        />
      )}

      {showCSVImport && (
        <CSVCandidateImport
          onClose={() => setShowCSVImport(false)}
          onImportComplete={() => setShowCSVImport(false)}
        />
      )}

      {showCampaignModal && (
        <CampaignModal
          onClose={() => setShowCampaignModal(false)}
          onSave={(campaignData) => {
            addCampaign(campaignData);
            setShowCampaignModal(false);
          }}
        />
      )}

      {showProcessModal && (
        <ProcessTemplatesListModal
          onClose={() => setShowProcessModal(false)}
        />
      )}

      {showAnalyticsDashboard && (
        <AnalyticsDashboardModal
          onClose={() => setShowAnalyticsDashboard(false)}
          getConversionRateByStage={getConversionRateByStage}
          getAverageTimePerStage={getAverageTimePerStage}
          getStatsBySource={getStatsBySource}
          getPredictedAcceptances={getPredictedAcceptances}
          candidates={candidates}
        />
      )}

    </>
  );
}
