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
      <div className="h-full flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="bg-gray-50 rounded-2xl p-6">
            <LoadingSpinner />
          </div>
          <p className="text-gray-500 text-sm font-medium">Chargement des templates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <div className="bg-gray-50 rounded-2xl p-8 text-center max-w-md">
          <div className="bg-red-500/10 rounded-2xl p-4 inline-block mb-4">
            <span className="text-red-600 text-2xl font-semibold">!</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Erreur de chargement</h3>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <button
            onClick={loadTemplates}
            className="btn-primary px-6 py-2.5 rounded-xl text-sm font-medium"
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
