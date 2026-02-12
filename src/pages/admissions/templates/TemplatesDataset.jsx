import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import TemplateManager from './components/TemplateManager';
import { getApiUrl } from '../../../config/api';
import {
  Page,
  PageHeader,
  LoadingState,
  Alert,
  Button,
} from '../../../components/ui';
import { RefreshCw } from 'lucide-react';

/**
 * TemplatesDataset - Page wrapper for message templates management
 */
export default function TemplatesDataset() {
  const { token } = useAuthStore();
  const [messageTemplates, setMessageTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
        setError('Impossible de charger les templates');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
      console.error('Error loading templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (templateData, existingId) => {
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

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Impossible de sauvegarder');
    }
    await loadTemplates();
  };

  const handleDelete = async (templateId) => {
    const response = await fetch(`${getApiUrl()}/message-templates/${templateId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Impossible de supprimer');
    }
    await loadTemplates();
  };

  const handleDuplicate = async (template) => {
    const response = await fetch(`${getApiUrl()}/message-templates/${template.id}/duplicate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Impossible de dupliquer');
    }
    await loadTemplates();
  };

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement des templates..." />
      </Page>
    );
  }

  if (error) {
    return (
      <Page>
        <PageHeader title="Templates" subtitle="Gestion des modeles de messages" />
        <Alert variant="error">{error}</Alert>
        <Button variant="ghost" icon={RefreshCw} onClick={loadTemplates}>
          Reessayer
        </Button>
      </Page>
    );
  }

  return (
    <Page>
      <TemplateManager
        templates={messageTemplates}
        onSave={handleSave}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
      />
    </Page>
  );
}
