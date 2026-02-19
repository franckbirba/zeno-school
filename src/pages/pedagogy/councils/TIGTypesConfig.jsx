import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Flex,
  Inline,
  Stack,
  Text,
  Muted,
  Button,
  IconButton,
  Badge,
  MiniDatasetSection,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../components/ui';
import {
  ClipboardCheck,
  Trash2,
  ChevronRight,
} from 'lucide-react';

export default function TIGTypesConfig() {
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const [tigTypes, setTigTypes] = useState([]);

  useEffect(() => {
    fetchTigTypes();
  }, []);

  const fetchTigTypes = async () => {
    try {
      const data = await apiService.getSettings();
      setTigTypes(data.tigTypes || []);
    } catch (error) {
      console.error('Error fetching TIG types:', error);
    }
  };

  const handleDeleteType = async (typeId) => {
    try {
      const updatedTypes = tigTypes.filter(t => t.id !== typeId);
      await apiService.updateSettings({ tigTypes: updatedTypes });
      setTigTypes(updatedTypes);
    } catch (error) {
      console.error('Error deleting TIG type:', error);
      showToast('Erreur lors de la suppression', 'error');
    }
  };

  const handleDelete = (typeId) => {
    showConfirm({
      title: 'Supprimer',
      message: 'Supprimer ce type de TIG ?',
      variant: 'danger',
      onConfirm: () => handleDeleteType(typeId),
    });
  };

  const renderTypeItem = (type) => (
    <Flex justify="between" align="center">
      <Button
        variant="ghost"
        onClick={() => navigate(`/tig-management/types/${type.id}`)}
        className="flex-1 text-left justify-start"
      >
        <Inline gap={3}>
          <Stack gap={0}>
            <Inline gap={2}>
              <Text>{type.label}</Text>
              <Badge variant="default" size="sm">{type.id}</Badge>
              {!type.active && <Badge variant="warning" size="sm">Inactif</Badge>}
            </Inline>
            <Muted>{type.description || `${type.defaultHours}h par defaut`}</Muted>
          </Stack>
        </Inline>
      </Button>
      <Inline gap={2}>
        <IconButton
          icon={Trash2}
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(type.id);
          }}
          className="text-[var(--accent-error)]"
        />
        <ChevronRight size={14} className="text-[var(--text-muted)]" />
      </Inline>
    </Flex>
  );

  return (
    <Page>
      <PageHeader
        title="Types de TIG"
        subtitle="Configuration des types de travaux d'interet general"
        backPath="/tig-management"
      />

      <MiniDatasetSection
        title={`Types de TIG (${tigTypes.length})`}
        icon={ClipboardCheck}
        emptyTitle="Aucun type de TIG configure"
        emptyDescription="Ajoutez des types pour categoriser les travaux d'interet general"
        data={tigTypes}
        renderItem={renderTypeItem}
        addPath="/tig-management/types/new"
        addLabel="Ajouter un type"
        showAddButton={true}
      />

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
