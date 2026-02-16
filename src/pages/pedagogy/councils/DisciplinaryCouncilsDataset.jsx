import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Dataset } from '../../../components/dataset';
import { Page, PageHeader, Flex, Button, Toast, useToast } from '../../../components/ui';
import { Plus } from 'lucide-react';

export default function DisciplinaryCouncilsDataset() {
  const navigate = useNavigate();
  const { toastProps } = useToast();

  return (
    <Page>
      <PageHeader
        title="Conseils de Discipline"
        subtitle="Gestion des incidents et procedures disciplinaires"
      />
      <Flex justify="end" className="mb-4">
        <Button icon={Plus} onClick={() => navigate('/disciplinary-councils/new')}>
          Signaler un incident
        </Button>
      </Flex>
      <Dataset configId="disciplinaryCouncils" embedded />
      <Toast {...toastProps} />
    </Page>
  );
}
