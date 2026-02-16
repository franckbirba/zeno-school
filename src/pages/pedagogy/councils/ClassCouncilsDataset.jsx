import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Dataset } from '../../../components/dataset';
import { Page, PageHeader, Flex, Button, Toast, useToast } from '../../../components/ui';
import { Plus } from 'lucide-react';

export default function ClassCouncilsDataset() {
  const navigate = useNavigate();
  const { toastProps } = useToast();

  return (
    <Page>
      <PageHeader
        title="Conseils de Classe"
        subtitle="Gestion des sessions de conseil de classe"
      />
      <Flex justify="end" className="mb-4">
        <Button icon={Plus} onClick={() => navigate('/class-councils/new')}>
          Planifier un conseil
        </Button>
      </Flex>
      <Dataset configId="classCouncils" embedded />
      <Toast {...toastProps} />
    </Page>
  );
}
