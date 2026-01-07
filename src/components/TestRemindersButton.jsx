import React, { useState, useEffect } from 'react';
import { Bell, Loader, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { testRemindersService } from '../services/testRemindersService';

/**
 * Bouton pour déclencher manuellement le traitement des relances
 * Affiche également les statistiques et le nombre de relances en attente
 */
export default function TestRemindersButton() {
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(false);

  // Charger le nombre de relances en attente
  useEffect(() => {
    loadPendingCount();
  }, []);

  const loadPendingCount = async () => {
    setLoading(true);
    try {
      const pending = await testRemindersService.getCandidatesPendingReminders();
      setPendingCount(pending.length);
    } catch (error) {
      console.error('[Reminders Button] Erreur chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessReminders = async () => {
    if (!confirm(`Voulez-vous traiter les ${pendingCount} relance(s) en attente ?`)) {
      return;
    }

    setProcessing(true);
    setResult(null);

    try {
      const res = await testRemindersService.processAllReminders();
      setResult(res);
      setShowDetails(true);

      // Recharger le compteur
      await loadPendingCount();

      // Masquer les détails après 10 secondes
      setTimeout(() => {
        setShowDetails(false);
      }, 10000);
    } catch (error) {
      console.error('[Reminders Button] Erreur:', error);
      setResult({
        sent: [],
        failed: [{ error: error.message }],
        skipped: [],
      });
      setShowDetails(true);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="relative">
      {/* Bouton principal */}
      <button
        onClick={handleProcessReminders}
        disabled={processing || pendingCount === 0 || loading}
        className={`relative flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
          pendingCount > 0
            ? 'bg-amber-600 text-white hover:bg-amber-700'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
        } ${processing ? 'opacity-75' : ''}`}
        title={
          pendingCount > 0
            ? `${pendingCount} relance(s) en attente`
            : 'Aucune relance en attente'
        }
      >
        {processing ? (
          <>
            <Loader size={18} className="animate-spin" />
            Envoi...
          </>
        ) : (
          <>
            <Bell size={18} />
            Relances auto
            {pendingCount > 0 && (
              <span className="ml-1 px-2 py-0.5 bg-white/20 rounded-full text-xs font-bold">
                {pendingCount}
              </span>
            )}
          </>
        )}
      </button>

      {/* Badge notification */}
      {pendingCount > 0 && !processing && (
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">{pendingCount}</span>
        </div>
      )}

      {/* Résultats détaillés */}
      {showDetails && result && (
        <div className="absolute top-full right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
          <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Bell size={18} className="text-amber-600" />
                Résultat des relances
              </h3>
              <button
                onClick={() => setShowDetails(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
            {/* Relances envoyées */}
            {result.sent.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={18} className="text-green-600" />
                  <span className="font-semibold text-green-900">
                    {result.sent.length} relance(s) envoyée(s)
                  </span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {result.sent.map((item, i) => (
                    <div key={i} className="text-sm bg-white rounded p-2">
                      <p className="font-medium text-gray-900">
                        {item.candidate.firstName} {item.candidate.lastName}
                      </p>
                      <p className="text-gray-600 text-xs">
                        {item.testType === 'english' ? '🇬🇧 Test d\'Anglais' : '💻 Test Technique'}
                        {' • '}
                        {item.delay.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Échecs */}
            {result.failed.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle size={18} className="text-red-600" />
                  <span className="font-semibold text-red-900">
                    {result.failed.length} échec(s)
                  </span>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {result.failed.map((item, i) => (
                    <div key={i} className="text-sm bg-white rounded p-2">
                      <p className="font-medium text-gray-900">
                        {item.candidate?.firstName || 'Erreur'} {item.candidate?.lastName || ''}
                      </p>
                      <p className="text-red-600 text-xs">{item.error}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ignorés */}
            {result.skipped.length > 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} className="text-gray-600" />
                  <span className="font-semibold text-gray-900">
                    {result.skipped.length} candidat(s) ignoré(s)
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Tests déjà complétés ou aucune relance nécessaire
                </p>
              </div>
            )}

            {/* Aucune relance */}
            {result.sent.length === 0 && result.failed.length === 0 && (
              <div className="text-center py-6 text-gray-500">
                <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aucune relance n'a été envoyée</p>
                <p className="text-xs mt-1">
                  Tous les candidats ont complété leurs tests ou ne nécessitent pas encore de relance
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <span className="text-xs text-gray-600">
              Traité il y a quelques secondes
            </span>
            <button
              onClick={() => {
                setShowDetails(false);
                loadPendingCount();
              }}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              Actualiser
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
