import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import TemplateManager from '../components/TemplateManager';
import { getApiUrl } from '../config/api';
import { LoadingSpinner } from '../components/ui';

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
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <LoadingSpinner />
          <p className="text-gray-500 text-sm">Chargement des templates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="py-4 border-b border-gray-100 text-center max-w-md">
          <div className="mb-4">
            <span className="text-red-600 text-lg">!</span>
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-2">Erreur de chargement</h3>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={loadTemplates}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Reessayer
          </button>
        </div>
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
