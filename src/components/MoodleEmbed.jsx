import React, { useState, useEffect } from 'react';
import { ExternalLink, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { useIntegrationsStore } from '../store/integrationsStore';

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
    // Écouter les messages de l'iframe pour détecter la complétion du quiz
    const handleMessage = (event) => {
      // Vérifier l'origine pour la sécurité
      if (event.origin !== new URL(moodle.baseUrl).origin) {
        return;
      }

      // Moodle peut envoyer des événements personnalisés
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
      <div className={`bg-amber-50 border border-amber-200 rounded-xl p-6 ${className}`}>
        <div className="flex items-start gap-3">
          <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h4 className="font-semibold text-amber-900 mb-1">
              Moodle non configuré
            </h4>
            <p className="text-sm text-amber-700">
              L'intégration Moodle n'est pas encore configurée. Veuillez contacter l'administration.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!embedUrl) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-xl p-6 ${className}`}>
        <div className="flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h4 className="font-semibold text-red-900 mb-1">
              Erreur de configuration
            </h4>
            <p className="text-sm text-red-700">
              Impossible de charger le test Moodle. URL invalide.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <div className={`bg-emerald-50 border border-emerald-200 rounded-xl p-6 ${className}`}>
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <CheckCircle className="text-emerald-600" size={24} />
          </div>
          <div>
            <h4 className="font-semibold text-emerald-900 mb-1">
              Test complété !
            </h4>
            <p className="text-sm text-emerald-700">
              Vous avez terminé le test d'évaluation. Vos résultats sont en cours de traitement.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-violet-600 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18c-4.41-1.08-7-5.94-7-10V8.3l7-3.11 7 3.11V10c0 4.06-2.59 8.92-7 10z"/>
              <path d="M10 12l-2 2 4 4 6-6-2-2-4 4-2-2z"/>
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-white">Test d'évaluation Moodle</h3>
            <p className="text-xs text-white/80">Plateforme d'apprentissage</p>
          </div>
        </div>

        <a
          href={embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg text-white text-sm font-medium transition-all"
        >
          <ExternalLink size={16} />
          Ouvrir en plein écran
        </a>
      </div>

      {/* Iframe container */}
      <div className="relative" style={{ height: '600px' }}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Loader2 className="mx-auto mb-3 text-primary-600 animate-spin" size={32} />
              <p className="text-sm text-gray-600">Chargement du test...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-50 p-6">
            <div className="text-center max-w-md">
              <AlertCircle className="mx-auto mb-3 text-red-600" size={32} />
              <h4 className="font-semibold text-red-900 mb-2">Erreur de chargement</h4>
              <p className="text-sm text-red-700">{error}</p>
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
            setError('Impossible de charger le test Moodle. Veuillez réessayer plus tard.');
          }}
        />
      </div>

      {/* Footer info */}
      <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <span>⏱️ Durée estimée : 30 minutes</span>
            <span>📝 Questions : Variable</span>
          </div>
          <span className="text-gray-500">Powered by Moodle</span>
        </div>
      </div>
    </div>
  );
}
