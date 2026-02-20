import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  BookOpen, Users,
} from 'lucide-react';
import { useURLTab } from '../../../hooks/useURLState';
import { Dataset } from '../../../components/dataset/Dataset';
import {
  Page,
  PageHeader,
  Flex,
  Inline,
  Button,
  TabList,
  TabItem,
  Text,
  Toast,
  useToast
} from '../../../components/ui';

// ─── Main Grades Page ─────────────────────────────────────

export default function Grades() {
  const navigate = useNavigate();
  const { toastProps } = useToast();
  const [activeView, setActiveView] = useURLTab('modules');

  const handleModuleAction = (action, payload) => {
    if (action === 'openDetail') {
      const moduleId = payload._id || payload.id;
      if (payload.competencyTargets?.length > 0) {
        navigate(`/grades/modules/${moduleId}/competency-entry`);
      } else {
        navigate(`/grades/modules/${moduleId}/entry`);
      }
    }
  };

  const handleStudentAction = (action, payload) => {
    if (action === 'openDetail') {
      const studentId = payload._id || payload.id;
      navigate(`/grades/students/${studentId}`);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Gestion des Notes"
        subtitle="Saisie et consultation des resultats academiques"
        actions={
          <Flex gap={3} align="center">
            <TabList value={activeView} onChange={setActiveView}>
              <TabItem value="modules">
                <Inline gap={1}>
                  <BookOpen size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Par Module</Text>
                </Inline>
              </TabItem>
              <TabItem value="students">
                <Inline gap={1}>
                  <Users size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Par Etudiant</Text>
                </Inline>
              </TabItem>
            </TabList>
            <Button variant="primary-solid" icon={Download}>
              Exporter
            </Button>
          </Flex>
        }
      />

      {activeView === 'modules' && (
        <Dataset
          configId="gradeModules"
          embedded
          onAction={handleModuleAction}
        />
      )}

      {activeView === 'students' && (
        <Dataset
          configId="gradeStudents"
          embedded
          onAction={handleStudentAction}
        />
      )}

      <Toast {...toastProps} />
    </Page>
  );
}
