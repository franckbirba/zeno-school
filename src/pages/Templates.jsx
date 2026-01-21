import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import TemplateManager from '../components/TemplateManager';
import { getApiUrl } from '../config/api';

export default function Templates() {
  const { token } = useAuthStore();
  const [messageTemplates, setMessageTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load templates from API
  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${getApiUrl()}/api/message-templates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMessageTemplates(data.templates || []);
      } else {
        console.error('Failed to load templates');
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (templateData, existingId) => {
    try {
      const method = existingId ? 'PUT' : 'POST';
      const url = existingId
        ? `${getApiUrl()}/api/message-templates/${existingId}`
        : `${getApiUrl()}/api/message-templates`;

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
      const response = await fetch(`${getApiUrl()}/api/message-templates/${templateId}`, {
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
      const response = await fetch(`${getApiUrl()}/api/message-templates/${template.id}/duplicate`, {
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
      <div className="h-full flex items-center justify-center">
        <div className="text-gray-500">Chargement des templates...</div>
      </div>
    );
  }

  return (
    <TemplateManager
      templates={messageTemplates}
      onSave={handleSave}
      onDelete={handleDelete}
      onDuplicate={handleDuplicate}
    />
  );
}
