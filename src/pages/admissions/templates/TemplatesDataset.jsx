import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import TemplateManager from './components/TemplateManager';
import { getApiUrl } from '../../../config/api';
import {
  Page,
  LoadingSpinner,
  PageHeader,
  Stack,
  Center,
  Flex,
  Text,
  Button,
} from '../../../components/ui';

/**
 * TemplatesDataset - Dataset wrapper for message templates management
 * Uses the existing TemplateManager component for full CRUD operations
 */
export default function TemplatesDataset() {
  const { token } = useAuthStore();
  const [messageTemplates, setMessageTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load templates from API
  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${getApiUrl()}/message-templates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMessageTemplates(data.templates || []);
      } else {
        setError('Failed to load templates');
        console.error('Failed to load templates');
      }
    } catch (err) {
      setError('Error loading templates');
      console.error('Error loading templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (templateData, existingId) => {
    try {
      const method = existingId ? 'PUT' : 'POST';
      const url = existingId
        ? `${getApiUrl()}/message-templates/${existingId}`
        : `${getApiUrl()}/message-templates`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(templateData)
      });

      if (response.ok) {
        await loadTemplates(); // Reload templates
      } else {
        const err = await response.json();
        alert(`Erreur: ${err.message || 'Impossible de sauvegarder'}`);
      }
    } catch (err) {
      console.error('Error saving template:', err);
      alert('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (templateId) => {
    try {
      const response = await fetch(`${getApiUrl()}/message-templates/${templateId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        await loadTemplates();
      } else {
        const err = await response.json();
        alert(`Erreur: ${err.message || 'Impossible de supprimer'}`);
      }
    } catch (err) {
      console.error('Error deleting template:', err);
      alert('Erreur lors de la suppression');
    }
  };

  const handleDuplicate = async (template) => {
    try {
      const response = await fetch(`${getApiUrl()}/message-templates/${template.id}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        await loadTemplates();
      } else {
        const err = await response.json();
        alert(`Erreur: ${err.message || 'Impossible de dupliquer'}`);
      }
    } catch (err) {
      console.error('Error duplicating template:', err);
      alert('Erreur lors de la duplication');
    }
  };

  if (loading) {
    return (
      <Page>
        <Center className="h-full">
          <Stack gap={4} className="items-center">
            <LoadingSpinner />
            <Text muted>Chargement des templates...</Text>
          </Stack>
        </Center>
      </Page>
    );
  }

  if (error) {
    return (
      <Page>
        <Center className="h-full">
          <Stack gap={4} className="py-4 text-center max-w-md">
            <Text color="error" className="text-lg">!</Text>
            <Text variant="h4">Erreur de chargement</Text>
            <Text muted className="mb-4">{error}</Text>
            <Button variant="ghost" onClick={loadTemplates}>
              Reessayer
            </Button>
          </Stack>
        </Center>
      </Page>
    );
  }

  return (
    <Page>
      <Stack className="h-full">
        <PageHeader
          title="Templates"
          subtitle="Gestion des modeles de documents"
        />
        <Flex className="flex-1 mt-6">
          <TemplateManager
            templates={messageTemplates}
            onSave={handleSave}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
          />
        </Flex>
      </Stack>
    </Page>
  );
}
