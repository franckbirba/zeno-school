import { useEffect, useState } from 'react';

/**
 * FormbricksForm Component
 * Embeds a Formbricks survey using iframe (Link Survey)
 *
 * @param {string} surveyId - The survey ID to display
 * @param {string} userId - Optional user identifier
 * @param {Object} attributes - Optional user attributes for personalization
 * @param {Function} onComplete - Callback when survey is completed
 * @param {Function} onClose - Callback when survey is closed
 */
const FormbricksForm = ({
  surveyId,
  userId = null,
  attributes = {},
  onComplete = null,
  onClose = null,
  className = '',
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Construire l'URL de l'iframe Formbricks
  const getFormbricksUrl = () => {
    if (!surveyId) {
      return null;
    }

    const formbricksUrl = import.meta.env.VITE_FORMBRICKS_URL || 'http://localhost:3002';
    const baseUrl = formbricksUrl.replace(/\/$/, ''); // Enlever le slash final

    // Construire l'URL avec les paramètres
    let url = `${baseUrl}/s/${surveyId}?embed=true`;

    // Ajouter userId si fourni
    if (userId) {
      url += `&userId=${encodeURIComponent(userId)}`;
    }

    // Ajouter attributes si fournis
    if (attributes && Object.keys(attributes).length > 0) {
      Object.entries(attributes).forEach(([key, value]) => {
        url += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
      });
    }

    return url;
  };

  useEffect(() => {
    // Écouter les messages de l'iframe pour détecter la complétion
    const handleMessage = (event) => {
      // Vérifier l'origine pour la sécurité
      const formbricksUrl = import.meta.env.VITE_FORMBRICKS_URL || 'http://localhost:3002';
      const formbricksOrigin = new URL(formbricksUrl).origin;

      if (event.origin !== formbricksOrigin) {
        return;
      }

      // Formbricks envoie des événements via postMessage
      if (event.data) {
        console.log('Formbricks message:', event.data);

        // Détecter la complétion du survey (plusieurs formats possibles)
        const isCompleted =
          event.data.type === 'formbricks-survey-completed' ||
          event.data.type === 'formbricksSurveyCompleted' ||
          event.data.action === 'completed' ||
          event.data === 'formbricksSurveyCompleted';

        if (isCompleted) {
          console.log('Survey completed!');
          if (onComplete) {
            onComplete(event.data);
          }
        }

        // Détecter la fermeture du survey
        if (event.data.type === 'formbricks-survey-closed' || event.data.action === 'closed') {
          console.log('Survey closed');
          if (onClose) {
            onClose(event.data);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onComplete, onClose]);

  const embedUrl = getFormbricksUrl();

  if (!surveyId) {
    return (
      <div className={`bg-amber-50 border border-amber-200 rounded-lg p-6 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-amber-800">Survey ID manquant</h3>
            <p className="text-sm text-amber-700 mt-1">
              Veuillez configurer le Survey ID dans Settings → Integrations → Formbricks
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-6 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-red-800">Erreur de chargement</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ height: '80dvh', minHeight: '600px' }}>
      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="inline-block w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-sm text-gray-600">Chargement du formulaire...</p>
          </div>
        </div>
      )}

      {/* Formbricks iframe */}
      <iframe
        src={embedUrl}
        className="w-full h-full border-0 rounded-lg"
        title="Formbricks Survey"
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setError('Impossible de charger le formulaire. Veuillez réessayer.');
        }}
        allow="clipboard-write"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
      />
    </div>
  );
};

export default FormbricksForm;
