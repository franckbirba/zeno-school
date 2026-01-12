import React, { useState, useEffect } from 'react';
import { Database, RefreshCw, CheckCircle, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { migrationManager } from '../utils/migrationManager';

export default function MigrationPanel() {
  const [migrationStatus, setMigrationStatus] = useState(null);
  const [migrationInProgress, setMigrationInProgress] = useState(false);
  const [migrationResults, setMigrationResults] = useState(null);
  const [loading, setLoading] = useState(true);

  // Charger le statut au montage
  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    setLoading(true);
    try {
      const status = await migrationManager.checkMigrationStatus();
      setMigrationStatus(status);
    } catch (error) {
      console.error('Erreur chargement statut:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMigrate = async () => {
    if (!confirm('⚠️ Voulez-vous lancer la migration des données vers MongoDB?\n\nCela copiera toutes les données de localStorage vers la base de données.\nLes données localStorage ne seront PAS supprimées.')) {
      return;
    }

    setMigrationInProgress(true);
    setMigrationResults(null);

    try {
      const results = await migrationManager.migrateAll();
      setMigrationResults(results);
      await loadStatus(); // Recharger le statut
      alert('✅ Migration terminée avec succès !');
    } catch (error) {
      console.error('Erreur migration:', error);
      alert(`❌ Erreur pendant la migration: ${error.message}`);
    } finally {
      setMigrationInProgress(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="text-primary-600 animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-violet-600 rounded-2xl p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0">
            <Database size={28} />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">Migration vers MongoDB</h2>
            <p className="text-white/90">
              Copiez vos données depuis le localStorage du navigateur vers la base de données MongoDB.
              Les données localStorage seront conservées pour permettre un rollback si nécessaire.
            </p>
          </div>
        </div>
      </div>

      {/* Statut de la migration */}
      {migrationStatus && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Database className="text-primary-600" size={20} />
            État des données
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Candidats */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                Candidats
              </h4>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                <div>
                  <div className="text-xs text-gray-600 mb-1">localStorage</div>
                  <div className="text-2xl font-bold text-blue-600">{migrationStatus.localStorage.candidates}</div>
                </div>
                <ArrowRight className="text-gray-400" size={20} />
                <div>
                  <div className="text-xs text-gray-600 mb-1">MongoDB</div>
                  <div className="text-2xl font-bold text-green-600">{migrationStatus.mongodb.candidates}</div>
                </div>
              </div>
            </div>

            {/* Formulaires */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                Formulaires
              </h4>
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl">
                <div>
                  <div className="text-xs text-gray-600 mb-1">localStorage</div>
                  <div className="text-2xl font-bold text-purple-600">{migrationStatus.localStorage.forms}</div>
                </div>
                <ArrowRight className="text-gray-400" size={20} />
                <div>
                  <div className="text-xs text-gray-600 mb-1">MongoDB</div>
                  <div className="text-2xl font-bold text-green-600">{migrationStatus.mongodb.forms}</div>
                </div>
              </div>
            </div>

            {/* Intégrations */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                Intégrations
              </h4>
              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl">
                <div>
                  <div className="text-xs text-gray-600 mb-1">localStorage</div>
                  <div className="text-2xl font-bold text-orange-600">{migrationStatus.localStorage.integrations}</div>
                </div>
                <ArrowRight className="text-gray-400" size={20} />
                <div>
                  <div className="text-xs text-gray-600 mb-1">MongoDB</div>
                  <div className="text-2xl font-bold text-green-600">{migrationStatus.mongodb.integrations}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">Actions</h3>

        <div className="flex items-center gap-4">
          <button
            onClick={handleMigrate}
            disabled={migrationInProgress}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white rounded-xl font-medium transition-colors"
          >
            {migrationInProgress ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Migration en cours...
              </>
            ) : (
              <>
                <Database size={20} />
                Lancer la migration
              </>
            )}
          </button>

          <button
            onClick={loadStatus}
            disabled={migrationInProgress}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 text-gray-700 rounded-xl font-medium transition-colors"
          >
            <RefreshCw size={20} />
            Actualiser le statut
          </button>
        </div>
      </div>

      {/* Résultats de la migration */}
      {migrationResults && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="text-green-600" size={20} />
            Résultats de la migration
          </h3>

          <div className="space-y-4">
            {/* Candidats */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Candidats</h4>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-green-600">✓ {migrationResults.candidates.success} réussis</span>
                  {migrationResults.candidates.errors > 0 && (
                    <span className="text-red-600">✗ {migrationResults.candidates.errors} erreurs</span>
                  )}
                </div>
              </div>
              {migrationResults.candidates.details.length > 0 && (
                <details className="text-sm text-gray-600 mt-2">
                  <summary className="cursor-pointer hover:text-gray-900">
                    Voir les détails ({migrationResults.candidates.details.length})
                  </summary>
                  <div className="mt-2 max-h-48 overflow-y-auto space-y-1">
                    {migrationResults.candidates.details.map((detail, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        {detail.status === 'success' ? (
                          <CheckCircle className="text-green-600" size={14} />
                        ) : detail.status === 'skipped' ? (
                          <AlertCircle className="text-yellow-600" size={14} />
                        ) : (
                          <AlertCircle className="text-red-600" size={14} />
                        )}
                        <span>{detail.email} - {detail.status} {detail.reason && `(${detail.reason})`}</span>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>

            {/* Formulaires */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Formulaires</h4>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-green-600">✓ {migrationResults.forms.success} réussis</span>
                  {migrationResults.forms.errors > 0 && (
                    <span className="text-red-600">✗ {migrationResults.forms.errors} erreurs</span>
                  )}
                </div>
              </div>
            </div>

            {/* Intégrations */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Intégrations</h4>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-green-600">✓ {migrationResults.integrations.success} réussis</span>
                  {migrationResults.integrations.errors > 0 && (
                    <span className="text-red-600">✗ {migrationResults.integrations.errors} erreurs</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Avertissement */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
          <div className="text-sm text-amber-800">
            <p className="font-medium mb-1">Important</p>
            <ul className="list-disc list-inside space-y-1 text-amber-700">
              <li>Les données localStorage ne sont PAS supprimées après la migration</li>
              <li>Vous pouvez relancer la migration en cas de problème</li>
              <li>Les doublons sont automatiquement détectés et ignorés</li>
              <li>Après une migration réussie, l'application utilisera MongoDB par défaut</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
