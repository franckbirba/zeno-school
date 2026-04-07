import { useState, useEffect } from 'react';
import { useURLTab } from '../../../hooks/useURLState';
import { useApiStore } from '../../../store/apiStore';
import { useAdmissionsStore } from '../../../store/admissionsStore';
import { useAuthStore } from '../../../store/authStore';
import { useEntityDetail } from '../../../hooks';
import { useTranslation } from '../../../i18n';
import { PROGRAMS, SOURCES } from '../../../constants/admissionsConstants';
import { apiUrl } from '../../../config/api';
import { formatPhone } from '../../../utils/format';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Stack,
  Flex,
  LabelValue,
  Badge,
  Button,
  Avatar,
  LoadingState,
  Tabs,
  Tab,
  TabPanel,
  Text,
  Strong,
} from '../../../components/ui';
import {
  Edit2,
  Trash2,
  Users,
  Code,
  Calendar,
  FileSignature,
  History,
  MessageCircle,
  Clock,
  FileText,
} from 'lucide-react';

// Reuse tab components from CandidateModal
import DocumentUpload from '../../shared/DocumentUpload';
import InfoTab from '../pipeline/components/CandidateModal/InfoTab';
import TestsTab from '../pipeline/components/CandidateModal/TestsTab';
import InterviewsTab from '../pipeline/components/CandidateModal/InterviewsTab';
import ContractsTab from '../pipeline/components/CandidateModal/ContractsTab';
import InteractionsTab from '../pipeline/components/CandidateModal/InteractionsTab';
import { CandidateJourney } from '../../analytics';

// Action modals
import WhatsAppModal from '../pipeline/components/WhatsAppModal';
import ContractTemplateSelectModal from '../pipeline/components/ContractTemplateSelectModal';
import { SendContractModal } from '../pipeline/components';
import SendEmailModal from '../../crm/templates/components/SendEmailModal';

export default function CandidateProfile() {
  const { entity: storeCandidate, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'candidates',
    fetchAction: 'fetchCandidates',
  });
  const { token } = useAuthStore();
  const { updateCandidate: updateCandidateApi } = useApiStore();
  const { deleteCandidate, scheduleInterview, updateCandidate } = useAdmissionsStore();
  const { getStatusInfo } = useTranslation();

  // Local candidate state (can be refreshed independently of store)
  const [candidate, setCandidate] = useState(null);
  const [editedCandidate, setEditedCandidate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useURLTab('info');

  // Modal state
  const [whatsappCandidate, setWhatsappCandidate] = useState(null);
  const [testCandidate, setTestCandidate] = useState(null);
  const [contractCandidate, setContractCandidate] = useState(null);
  const [contractTemplate, setContractTemplate] = useState(null);
  const [emailCandidate, setEmailCandidate] = useState(null);

  // Dynamic programs
  const [dynamicPrograms, setDynamicPrograms] = useState(PROGRAMS);

  // Sync local state from store entity
  useEffect(() => {
    if (storeCandidate && !candidate) {
      setCandidate(storeCandidate);
      setEditedCandidate(storeCandidate);
    }
  }, [storeCandidate, candidate]);

  useEffect(() => {
    const fetchCursus = async () => {
      try {
        const response = await fetch(apiUrl('cursus/public'));
        if (response.ok) {
          const cursusData = await response.json();
          const programsFromCursus = cursusData.map(c => ({
            id: c.name,
            label: c.name,
            description: c.description,
            level: c.level,
          }));
          if (programsFromCursus.length > 0) {
            setDynamicPrograms(programsFromCursus);
          }
        }
      } catch (error) {
        // Keep fallback PROGRAMS
      }
    };
    fetchCursus();
  }, []);

  const refreshCandidate = async () => {
    try {
      const response = await fetch(apiUrl(`api/candidates/${id}`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setCandidate(data);
      setEditedCandidate(data);
    } catch (error) {
      // Silently handle
    }
  };

  const handleSave = async () => {
    const candidateId = editedCandidate._id || editedCandidate.id;
    try {
      const result = await updateCandidateApi(candidateId, editedCandidate);
      setCandidate(result);
      setEditedCandidate(result);
      setIsEditing(false);
    } catch (error) {
      // Error handled
    }
  };

  const handleDelete = async () => {
    const candidateId = candidate._id || candidate.id;
    await deleteCandidate(candidateId);
    navigate('/admissions');
  };

  if (loading || !candidate) {
    return (
      <Page>
        <LoadingState message="Chargement du candidat..." />
      </Page>
    );
  }

  const stage = getStatusInfo(candidate.stage || candidate.status);
  const stageVariant = stage.label === 'Admis' ? 'success'
    : stage.label === 'Refusés' ? 'error'
    : stage.label === 'Entretien' ? 'warning'
    : 'info';

  const tabs = [
    { id: 'info', label: 'Informations', icon: Users },
    { id: 'tests', label: 'Tests', icon: Code },
    { id: 'interviews', label: 'Entretiens', icon: Calendar },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'contracts', label: 'Contrats', icon: FileSignature },
    { id: 'interactions', label: 'Historique', icon: History },
    { id: 'journey', label: 'Parcours', icon: Clock },
  ];

  return (
    <Page>
      <PageHeader
        title={`${candidate.firstName} ${candidate.lastName}`}
        subtitle={
          <Flex gap={2} align="center">
            <Text>{candidate.email}</Text>
            {candidate.phone && (
              <>
                <Text>·</Text>
                <Text>{formatPhone(candidate.phone)}</Text>
              </>
            )}
          </Flex>
        }
        backAction={() => navigate(-1)}
        actions={
          <Flex gap={2}>
            <Button variant="secondary" icon={MessageCircle} onClick={() => setWhatsappCandidate(candidate)}>
              WhatsApp
            </Button>
            <Button variant="secondary" icon={Edit2} onClick={() => { setIsEditing(!isEditing); setActiveTab('info'); }}>
              {isEditing ? 'Annuler' : 'Modifier'}
            </Button>
            <Button variant="danger-ghost" icon={Trash2} onClick={handleDelete}>
              Supprimer
            </Button>
          </Flex>
        }
      />

      {/* Identity Card */}
      <Card>
        <CardContent>
          <Flex gap={4} align="start">
            <Avatar firstName={candidate.firstName} lastName={candidate.lastName} size="lg" shape="square" />
            <Stack gap={3} className="flex-1">
              <div><Badge variant={stageVariant} dot>{stage.label}</Badge></div>
              <Flex gap={6}>
                <LabelValue
                  label="Programme"
                  value={dynamicPrograms.find(p => p.id === candidate.program)?.label || candidate.program || '—'}
                />
                <LabelValue
                  label="Source"
                  value={SOURCES.find(s => s.id === candidate.source)?.label || candidate.source || '—'}
                />
                <LabelValue
                  label="Persona"
                  value={
                    candidate.persona
                      ? { student: 'Etudiant', parent: 'Parent', b2b: 'Entreprise B2B', partner: 'Partenaire' }[candidate.persona] || candidate.persona
                      : '—'
                  }
                />
                <LabelValue
                  label="Date de candidature"
                  value={new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString('fr-FR', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                />
                {candidate.testScore && (
                  <LabelValue
                    label="Score test"
                    value={<Strong className="text-primary-600">{candidate.testScore}%</Strong>}
                  />
                )}
              </Flex>
            </Stack>
          </Flex>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <CardContent>
          <Stack gap={4}>
            <Tabs value={activeTab} onChange={setActiveTab}>
              {tabs.map(tab => (
                <Tab key={tab.id} value={tab.id} icon={tab.icon}>
                  {tab.label}
                </Tab>
              ))}
            </Tabs>

            <TabPanel value="info" activeValue={activeTab}>
              <InfoTab
                candidate={editedCandidate}
                isEditing={isEditing}
                onChange={setEditedCandidate}
                onSave={handleSave}
                onCancel={() => { setIsEditing(false); setEditedCandidate(candidate); }}
                onSendWhatsApp={setWhatsappCandidate}
                programs={dynamicPrograms}
              />
            </TabPanel>
            <TabPanel value="documents" activeValue={activeTab}>
              <DocumentUpload
                entityId={candidate._id || candidate.id}
                entityType="candidate"
                documents={candidate.documents || []}
                onUpload={refreshCandidate}
                onRefresh={refreshCandidate}
              />
            </TabPanel>
            <TabPanel value="tests" activeValue={activeTab}>
              <TestsTab candidate={candidate} />
            </TabPanel>
            <TabPanel value="interviews" activeValue={activeTab}>
              <InterviewsTab candidate={candidate} onSchedule={scheduleInterview} onRefresh={refreshCandidate} />
            </TabPanel>
            <TabPanel value="contracts" activeValue={activeTab}>
              <ContractsTab candidate={candidate} onSend={setContractCandidate} />
            </TabPanel>
            <TabPanel value="interactions" activeValue={activeTab}>
              <InteractionsTab candidate={candidate} />
            </TabPanel>
            <TabPanel value="journey" activeValue={activeTab}>
              <CandidateJourney candidateId={candidate._id || candidate.id} />
            </TabPanel>
          </Stack>
        </CardContent>
      </Card>

      {/* Action Modals */}
      {whatsappCandidate && (
        <WhatsAppModal
          candidate={whatsappCandidate}
          onClose={() => setWhatsappCandidate(null)}
          programs={dynamicPrograms}
        />
      )}

      {contractCandidate && !contractTemplate && (
        <ContractTemplateSelectModal
          isOpen={true}
          onClose={() => setContractCandidate(null)}
          onSelect={(template) => setContractTemplate(template)}
        />
      )}

      {contractCandidate && contractTemplate && (
        <SendContractModal
          isOpen={true}
          template={{
            ...contractTemplate,
            id: contractTemplate.docusealId || contractTemplate.id,
          }}
          prefillData={{ candidate: contractCandidate }}
          source={{ type: 'admissions', candidateId: contractCandidate.id }}
          onClose={() => { setContractCandidate(null); setContractTemplate(null); }}
          onSuccess={() => {
            updateCandidate(contractCandidate.id, {
              contractSent: true,
              contractSentAt: new Date().toISOString(),
            });
            setContractCandidate(null);
            setContractTemplate(null);
          }}
        />
      )}
    </Page>
  );
}
