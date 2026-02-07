import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import TemplateManager from './components/TemplateManager';
import { getApiUrl } from '../../../config/api';
import { LoadingSpinner, PageHeader, Stack, Center, Flex, Text, Button } from '../../../components/ui';

export default function Templates() {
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
    } catch (error) {
      setError('Error loading templates');
      console.error('Error loading templates:', error);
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
        const error = await response.json();
        alert(`Erreur: ${error.message || 'Impossible de sauvegarder'}`);
      }
    } catch (error) {
      console.error('Error saving template:', error);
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
        const error = await response.json();
        alert(`Erreur: ${error.message || 'Impossible de supprimer'}`);
      }
    } catch (error) {
      console.error('Error deleting template:', error);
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
        const error = await response.json();
        alert(`Erreur: ${error.message || 'Impossible de dupliquer'}`);
      }
    } catch (error) {
      console.error('Error duplicating template:', error);
      alert('Erreur lors de la duplication');
    }
  };

  if (loading) {
    return (
      <Center className="h-full">
        <Stack gap={4} className="items-center">
          <LoadingSpinner />
          <Text muted>Chargement des templates...</Text>
        </Stack>
      </Center>
    );
  }

  if (error) {
    return (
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
    );
  }

  return (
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
  );
}
