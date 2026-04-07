import { useState } from 'react';
import { useAuthStore } from '../../../../../store/authStore';
import { useTranslation } from '../../../../../i18n';
import { useURLTab } from '../../../../../hooks/useURLState';
import { PROGRAMS } from '../../../../../constants/admissionsConstants';
import { apiUrl } from '../../../../../config/api';
import {
  Modal,
  Stack,
  Flex,
  Inline,
  IconButton,
  Badge,
  Avatar,
  Text,
  Tabs,
  Tab,
  TabPanel,
} from '../../../../../components/ui';
import {
  Users,
  Code,
  Calendar,
  FileSignature,
  History,
  Edit,
  Trash2,
} from 'lucide-react';

// Import tab components
import InfoTab from './InfoTab';
import TestsTab from './TestsTab';
import InterviewsTab from './InterviewsTab';
import ContractsTab from './ContractsTab';
import InteractionsTab from './InteractionsTab';

function CandidateModal({ candidate, onClose, onUpdate, onDelete, onSendTest, onScheduleInterview, onSendContract, onSendWhatsApp, programs = PROGRAMS }) {
  const { token } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editedCandidate, setEditedCandidate] = useState(candidate);
  const [currentCandidate, setCurrentCandidate] = useState(candidate);
  const [activeTab, setActiveTab] = useURLTab('info', 'cmtab');

  // Fonction pour rafraichir les donnees du candidat
  const refreshCandidate = async () => {
    try {
      const response = await fetch(apiUrl(`api/candidates/${candidate._id || candidate.id}`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setCurrentCandidate(data);
      setEditedCandidate(data);
    } catch (error) {
      console.error('Error refreshing candidate:', error);
    }
  };

  // Hook de traduction pour obtenir les infos du statut
  const { getStatusInfo } = useTranslation();
  const candidateStage = candidate.stage || candidate.status;
  const stage = getStatusInfo(candidateStage);

  const handleSave = async () => {
    await onUpdate(editedCandidate);
    setIsEditing(false);
  };

  const tabs = [
    { id: 'info', label: 'Informations', icon: Users },
    { id: 'tests', label: 'Tests', icon: Code },
    { id: 'interviews', label: 'Entretiens', icon: Calendar },
    { id: 'contracts', label: 'Contrats', icon: FileSignature },
    { id: 'interactions', label: 'Historique', icon: History },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="full"
      title={
        <Flex gap={3} align="center">
          <Avatar firstName={candidate.firstName} lastName={candidate.lastName} size="md" shape="square" />
          <Stack gap={1}>
            <Text>{candidate.firstName} {candidate.lastName}</Text>
            <Badge variant={stage.color?.includes('emerald') ? 'success' : stage.color?.includes('red') ? 'error' : 'info'} dot>
              {stage.label}
            </Badge>
          </Stack>
        </Flex>
      }
      subtitle={
        <Inline gap={2}>
          <IconButton icon={Edit} variant="ghost" size="sm" onClick={() => setIsEditing(!isEditing)} />
          <IconButton icon={Trash2} variant="danger-ghost" size="sm" onClick={() => { onDelete(candidate.id); onClose(); }} />
        </Inline>
      }
    >
      <Stack gap={4}>
        {/* Tabs */}
        <Tabs value={activeTab} onChange={setActiveTab}>
          {tabs.map(tab => (
            <Tab key={tab.id} value={tab.id} icon={tab.icon}>
              {tab.label}
            </Tab>
          ))}
        </Tabs>

        {/* Tab Panels */}
        <TabPanel value="info" activeValue={activeTab}>
          <InfoTab
            candidate={editedCandidate}
            isEditing={isEditing}
            onChange={setEditedCandidate}
            onSave={handleSave}
            onCancel={() => { setIsEditing(false); setEditedCandidate(candidate); }}
            onSendWhatsApp={onSendWhatsApp}
            programs={programs}
          />
        </TabPanel>
        <TabPanel value="tests" activeValue={activeTab}>
          <TestsTab candidate={currentCandidate} />
        </TabPanel>
        <TabPanel value="interviews" activeValue={activeTab}>
          <InterviewsTab candidate={currentCandidate} onSchedule={onScheduleInterview} onRefresh={refreshCandidate} />
        </TabPanel>
        <TabPanel value="contracts" activeValue={activeTab}>
          <ContractsTab candidate={candidate} onSend={onSendContract} />
        </TabPanel>
        <TabPanel value="interactions" activeValue={activeTab}>
          <InteractionsTab candidate={candidate} />
        </TabPanel>
      </Stack>
    </Modal>
  );
}

export default CandidateModal;
