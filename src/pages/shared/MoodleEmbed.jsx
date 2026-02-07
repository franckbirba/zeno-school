import React, { useState, useEffect } from 'react';
import { ExternalLink, AlertCircle, CheckCircle, Clock, FileText } from 'lucide-react';
import { useIntegrationsStore } from '../../store/integrationsStore';
import { Card, Alert, LoadingSpinner } from '../../components/ui';

export default function MoodleEmbed({
  quizId,
  userId,
  onComplete = null,
  className = ''
}) {
  const { moodle } = useIntegrationsStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Construire l'URL d'embed Moodle
  const getMoodleEmbedUrl = () => {
    if (!moodle.configured || !moodle.baseUrl) {
      return null;
    }

    // URL pour intégrer un quiz Moodle
    // Format: http://localhost:8082/mod/quiz/view.php?id=QUIZ_ID
    const baseUrl = moodle.baseUrl.replace(/\/$/, ''); // Enlever le slash final

    // Pour l'instant, utiliser l'URL standard
    // TODO: Implémenter l'auto-login via token Moodle pour éviter la session admin
    return `${baseUrl}/mod/quiz/view.php?id=${quizId}`;
  };

  useEffect(() => {
    // Ecouter les messages de l'iframe pour detecter la completion du quiz
    const handleMessage = (event) => {
      // Verifier l'origine pour la securite
      if (event.origin !== new URL(moodle.baseUrl).origin) {
        return;
      }

      // Moodle peut envoyer des evenements personnalises
      if (event.data && event.data.type === 'quiz_completed') {
        setQuizCompleted(true);
        if (onComplete) {
          onComplete(event.data);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [moodle.baseUrl, onComplete]);

  const embedUrl = getMoodleEmbedUrl();

  if (!moodle.configured) {
    return (
      <Alert
        variant="warning"
        title="Moodle non configure"
        className={className}
      >
        L'integration Moodle n'est pas encore configuree. Veuillez contacter l'administration.
      </Alert>
    );
  }

  if (!embedUrl) {
    return (
      <Alert
        variant="error"
        title="Erreur de configuration"
        className={className}
      >
        Impossible de charger le test Moodle. URL invalide.
      </Alert>
    );
  }

  if (quizCompleted) {
    return (
      <Card className={className}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <CheckCircle className="text-emerald-600" size={20} strokeWidth={1.75} />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              Test complete
            </h4>
            <p className="text-sm text-gray-500">
              Vous avez termine le test d'evaluation. Vos resultats sont en cours de traitement.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`overflow-hidden !p-0 ${className}`}>
      {/* Header */}
      <div className="bg-gray-100 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-primary-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18c-4.41-1.08-7-5.94-7-10V8.3l7-3.11 7 3.11V10c0 4.06-2.59 8.92-7 10z"/>
              <path d="M10 12l-2 2 4 4 6-6-2-2-4 4-2-2z"/>
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Test d'evaluation Moodle</h3>
            <p className="text-xs text-gray-500">Plateforme d'apprentissage</p>
          </div>
        </div>

        <a
          href={embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary rounded-xl inline-flex items-center gap-2"
        >
          <ExternalLink size={16} strokeWidth={1.75} />
          Ouvrir en plein ecran
        </a>
      </div>

      {/* Iframe container */}
      <div className="relative" style={{ height: '600px' }}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <LoadingSpinner size="lg" className="mx-auto mb-3" />
              <p className="text-sm text-gray-500">Chargement du test...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 p-6">
            <div className="text-center max-w-md">
              <AlertCircle className="mx-auto mb-3 text-red-600" size={20} strokeWidth={1.75} />
              <h4 className="font-semibold text-gray-900 mb-2">Erreur de chargement</h4>
              <p className="text-sm text-gray-500">{error}</p>
            </div>
          </div>
        )}

        <iframe
          src={embedUrl}
          className="w-full h-full border-0"
          title="Test Moodle"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setError('Impossible de charger le test Moodle. Veuillez reessayer plus tard.');
          }}
        />
      </div>

      {/* Footer info */}
      <div className="bg-gray-100 px-4 py-3">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Clock size={14} strokeWidth={1.75} />
              Duree estimee : 30 minutes
            </span>
            <span className="flex items-center gap-1.5">
              <FileText size={14} strokeWidth={1.75} />
              Questions : Variable
            </span>
          </div>
          <span>Powered by Moodle</span>
        </div>
      </div>
    </Card>
  );
}
