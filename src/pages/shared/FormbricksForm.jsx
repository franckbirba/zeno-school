import { useEffect, useState } from 'react';
import { AlertTriangle, XCircle } from 'lucide-react';
import { Card, LoadingSpinner } from '../../components/ui';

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
      <Card className={`bg-amber-500/10 ${className}`}>
        <div className="flex items-center gap-3">
          <AlertTriangle size={20} strokeWidth={1.75} className="text-amber-600 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Survey ID manquant</h3>
            <p className="text-sm text-gray-500 mt-1">
              Veuillez configurer le Survey ID dans Settings - Integrations - Formbricks
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={`bg-red-500/10 ${className}`}>
        <div className="flex items-center gap-3">
          <XCircle size={20} strokeWidth={1.75} className="text-red-600 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Erreur de chargement</h3>
            <p className="text-sm text-gray-500 mt-1">{error}</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ height: '80dvh', minHeight: '600px' }}>
      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 rounded-2xl">
          <div className="text-center">
            <LoadingSpinner size="lg" className="mx-auto" />
            <p className="mt-4 text-sm text-gray-500">Chargement du formulaire...</p>
          </div>
        </div>
      )}

      {/* Formbricks iframe */}
      <iframe
        src={embedUrl}
        className="w-full h-full rounded-2xl"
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
