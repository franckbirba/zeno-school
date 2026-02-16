import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLTab } from '../../../hooks';
import { Dataset } from '../../../components/dataset';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Tabs,
  Tab,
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
  Settings,
  Plus,
  Trash2,
  ChevronRight,
} from 'lucide-react';

// ============================================
// TIG Types Configuration Tab
// ============================================
function TIGTypesConfig({ tigTypes, onDelete, showConfirm }) {
  const navigate = useNavigate();

  const handleDelete = async (typeId) => {
    showConfirm({
      title: 'Supprimer',
      message: 'Supprimer ce type de TIG ?',
      variant: 'danger',
      onConfirm: () => {
        onDelete(typeId);
      }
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
  );
}

// ============================================
// Main TIG Dataset Component
// ============================================
export default function TIGDataset() {
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const [activeTab, setActiveTab] = useURLTab('tracking');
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

  return (
    <Page>
      <PageHeader
        title="Gestion des TIG"
        subtitle="Travaux d'Interet General"
        actions={
          activeTab === 'tracking' && (
            <Button icon={Plus} onClick={() => navigate('/tig-management/new')}>
              Assigner un TIG
            </Button>
          )
        }
      />

      <Tabs value={activeTab} onChange={setActiveTab} className="mb-6">
        <Tab value="tracking" icon={ClipboardCheck}>Suivi des TIG</Tab>
        <Tab value="config" icon={Settings}>Types de TIG</Tab>
      </Tabs>

      {activeTab === 'tracking' && (
        <Dataset configId="tigs" embedded />
      )}

      {activeTab === 'config' && (
        <TIGTypesConfig
          tigTypes={tigTypes}
          onDelete={handleDeleteType}
          showConfirm={showConfirm}
        />
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
