import React, { useState, useEffect } from 'react';
import { Bell, Loader2, CheckCircle, XCircle, AlertCircle, X, Globe, Code, RefreshCw } from 'lucide-react';
import { testRemindersService } from '../../../../services/testRemindersService';
import { Button, IconButton } from '../../../../components/ui';

/**
 * Bouton pour declencher manuellement le traitement des relances
 * Affiche egalement les statistiques et le nombre de relances en attente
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

      // Masquer les details apres 10 secondes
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
        className={`relative flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-colors ${
          pendingCount > 0
            ? 'bg-amber-600 text-white hover:bg-amber-700'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
        } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
        title={
          pendingCount > 0
            ? `${pendingCount} relance(s) en attente`
            : 'Aucune relance en attente'
        }
      >
        {processing ? (
          <>
            <Loader2 size={18} strokeWidth={1.75} className="animate-spin" />
            <span>Envoi...</span>
          </>
        ) : (
          <>
            <Bell size={18} strokeWidth={1.75} />
            <span>Relances auto</span>
            {pendingCount > 0 && (
              <span className="bg-amber-500/10 text-amber-600 rounded-full px-3 py-1 text-xs font-medium">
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

      {/* Resultats detailles */}
      {showDetails && result && (
        <div className="absolute top-full right-0 mt-2 w-96 bg-white rounded-2xl z-50 overflow-hidden">
          <div className="p-4 bg-gray-50 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Bell size={18} strokeWidth={1.75} className="text-amber-600" />
                Resultat des relances
              </h3>
              <IconButton
                icon={X}
                variant="ghost"
                size="sm"
                onClick={() => setShowDetails(false)}
              />
            </div>
          </div>

          <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
            {/* Relances envoyees */}
            {result.sent.length > 0 && (
              <div className="bg-emerald-500/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle size={18} strokeWidth={1.75} className="text-emerald-600" />
                  <span className="font-semibold text-gray-900">
                    {result.sent.length} relance(s) envoyee(s)
                  </span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {result.sent.map((item, i) => (
                    <div key={i} className="bg-white rounded-xl p-3">
                      <p className="font-medium text-gray-900">
                        {item.candidate.firstName} {item.candidate.lastName}
                      </p>
                      <p className="text-gray-500 text-xs flex items-center gap-2 mt-1">
                        {item.testType === 'english' ? (
                          <Globe size={14} strokeWidth={1.75} />
                        ) : (
                          <Code size={14} strokeWidth={1.75} />
                        )}
                        <span>
                          {item.testType === 'english' ? "Test d'Anglais" : 'Test Technique'}
                        </span>
                        <span className="text-gray-400">-</span>
                        <span>{item.delay.label}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Echecs */}
            {result.failed.length > 0 && (
              <div className="bg-red-500/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle size={18} strokeWidth={1.75} className="text-red-600" />
                  <span className="font-semibold text-gray-900">
                    {result.failed.length} echec(s)
                  </span>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {result.failed.map((item, i) => (
                    <div key={i} className="bg-white rounded-xl p-3">
                      <p className="font-medium text-gray-900">
                        {item.candidate?.firstName || 'Erreur'} {item.candidate?.lastName || ''}
                      </p>
                      <p className="text-red-600 text-xs mt-1">{item.error}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ignores */}
            {result.skipped.length > 0 && (
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} strokeWidth={1.75} className="text-gray-500" />
                  <span className="font-semibold text-gray-900">
                    {result.skipped.length} candidat(s) ignore(s)
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Tests deja completes ou aucune relance necessaire
                </p>
              </div>
            )}

            {/* Aucune relance */}
            {result.sent.length === 0 && result.failed.length === 0 && (
              <div className="text-center py-6">
                <AlertCircle size={32} strokeWidth={1.75} className="mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-500">Aucune relance n'a ete envoyee</p>
                <p className="text-xs text-gray-400 mt-1">
                  Tous les candidats ont complete leurs tests ou ne necessitent pas encore de relance
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 bg-gray-50 rounded-b-2xl flex items-center justify-between">
            <span className="text-xs text-gray-500">
              Traite il y a quelques secondes
            </span>
            <button
              onClick={() => {
                setShowDetails(false);
                loadPendingCount();
              }}
              className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium transition-colors"
            >
              <RefreshCw size={14} strokeWidth={1.75} />
              Actualiser
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
