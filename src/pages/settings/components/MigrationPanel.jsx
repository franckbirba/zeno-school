import React, { useState, useEffect } from 'react';
import { Database, RefreshCw, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { migrationManager } from '../../../utils/migrationManager';
import {
  Card, CardHeader, CardTitle, CardContent,
  Button,
  Badge,
  Alert,
  LoadingState, LoadingSpinner,
  Toast, useToast,
  ConfirmDialog, useConfirmDialog,
  Heading, Strong, Text, Muted,
} from '../../../components/ui';

export default function MigrationPanel() {
  const [migrationStatus, setMigrationStatus] = useState(null);
  const [migrationInProgress, setMigrationInProgress] = useState(false);
  const [migrationResults, setMigrationResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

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

  const handleMigrate = () => {
    showConfirm({
      title: 'Lancer la migration',
      message: 'Voulez-vous lancer la migration des donnees vers MongoDB ?\n\nCela copiera toutes les donnees de localStorage vers la base de donnees.\nLes donnees localStorage ne seront PAS supprimees.',
      variant: 'danger',
      onConfirm: async () => {
        setMigrationInProgress(true);
        setMigrationResults(null);

        try {
          const results = await migrationManager.migrateAll();
          setMigrationResults(results);
          await loadStatus();
          showToast('Migration terminee avec succes !', 'success');
        } catch (error) {
          console.error('Erreur migration:', error);
          showToast(`Erreur pendant la migration: ${error.message}`, 'error');
        } finally {
          setMigrationInProgress(false);
        }
      },
    });
  };

  if (loading) {
    return <LoadingState message="Chargement du statut de migration..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-primary-500 to-violet-600 text-white">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0">
            <Database size={28} strokeWidth={1.75} />
          </div>
          <div className="flex-1">
            <Heading level={2} className="text-white mb-2">Migration vers MongoDB</Heading>
            <Text className="text-white/90">
              Copiez vos donnees depuis le localStorage du navigateur vers la base de donnees MongoDB.
              Les donnees localStorage seront conservees pour permettre un rollback si necessaire.
            </Text>
          </div>
        </div>
      </Card>

      {/* Statut de la migration */}
      {migrationStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database size={20} strokeWidth={1.75} className="text-primary-600" />
              Etat des donnees
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Candidats */}
              <div className="space-y-3">
                <Strong className="block">Candidats</Strong>
                <div className="flex items-center justify-between p-4 bg-primary-500/10 rounded-xl">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">localStorage</div>
                    <div className="text-2xl font-bold text-primary-600">{migrationStatus.localStorage.candidates}</div>
                  </div>
                  <ArrowRight size={20} strokeWidth={1.75} className="text-gray-400" />
                  <div>
                    <div className="text-xs text-gray-500 mb-1">MongoDB</div>
                    <div className="text-2xl font-bold text-emerald-600">{migrationStatus.mongodb.candidates}</div>
                  </div>
                </div>
              </div>

              {/* Formulaires */}
              <div className="space-y-3">
                <Strong className="block">Formulaires</Strong>
                <div className="flex items-center justify-between p-4 bg-violet-500/10 rounded-xl">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">localStorage</div>
                    <div className="text-2xl font-bold text-violet-600">{migrationStatus.localStorage.forms}</div>
                  </div>
                  <ArrowRight size={20} strokeWidth={1.75} className="text-gray-400" />
                  <div>
                    <div className="text-xs text-gray-500 mb-1">MongoDB</div>
                    <div className="text-2xl font-bold text-emerald-600">{migrationStatus.mongodb.forms}</div>
                  </div>
                </div>
              </div>

              {/* Integrations */}
              <div className="space-y-3">
                <Strong className="block">Integrations</Strong>
                <div className="flex items-center justify-between p-4 bg-amber-500/10 rounded-xl">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">localStorage</div>
                    <div className="text-2xl font-bold text-amber-600">{migrationStatus.localStorage.integrations}</div>
                  </div>
                  <ArrowRight size={20} strokeWidth={1.75} className="text-gray-400" />
                  <div>
                    <div className="text-xs text-gray-500 mb-1">MongoDB</div>
                    <div className="text-2xl font-bold text-emerald-600">{migrationStatus.mongodb.integrations}</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Button
              onClick={handleMigrate}
              disabled={migrationInProgress}
              loading={migrationInProgress}
              icon={Database}
              size="lg"
            >
              {migrationInProgress ? 'Migration en cours...' : 'Lancer la migration'}
            </Button>

            <Button
              onClick={loadStatus}
              disabled={migrationInProgress}
              variant="secondary"
              icon={RefreshCw}
              size="lg"
            >
              Actualiser le statut
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resultats de la migration */}
      {migrationResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600" />
              Resultats de la migration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Candidats */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <Strong className="block">Candidats</Strong>
                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="success" size="lg">
                      <CheckCircle size={14} strokeWidth={1.75} className="mr-1" />
                      {migrationResults.candidates.success} reussis
                    </Badge>
                    {migrationResults.candidates.errors > 0 && (
                      <Badge variant="error" size="lg">
                        <AlertCircle size={14} strokeWidth={1.75} className="mr-1" />
                        {migrationResults.candidates.errors} erreurs
                      </Badge>
                    )}
                  </div>
                </div>
                {migrationResults.candidates.details.length > 0 && (
                  <details className="text-sm text-gray-500 mt-2">
                    <summary className="cursor-pointer hover:text-gray-900">
                      Voir les details ({migrationResults.candidates.details.length})
                    </summary>
                    <div className="mt-2 max-h-48 overflow-y-auto space-y-1">
                      {migrationResults.candidates.details.map((detail, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          {detail.status === 'success' ? (
                            <CheckCircle size={14} strokeWidth={1.75} className="text-emerald-600" />
                          ) : detail.status === 'skipped' ? (
                            <AlertCircle size={14} strokeWidth={1.75} className="text-amber-600" />
                          ) : (
                            <AlertCircle size={14} strokeWidth={1.75} className="text-red-600" />
                          )}
                          <Muted>{detail.email} - {detail.status} {detail.reason && `(${detail.reason})`}</Muted>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              {/* Formulaires */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <Strong className="block">Formulaires</Strong>
                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="success" size="lg">
                      <CheckCircle size={14} strokeWidth={1.75} className="mr-1" />
                      {migrationResults.forms.success} reussis
                    </Badge>
                    {migrationResults.forms.errors > 0 && (
                      <Badge variant="error" size="lg">
                        <AlertCircle size={14} strokeWidth={1.75} className="mr-1" />
                        {migrationResults.forms.errors} erreurs
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Integrations */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <Strong className="block">Integrations</Strong>
                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="success" size="lg">
                      <CheckCircle size={14} strokeWidth={1.75} className="mr-1" />
                      {migrationResults.integrations.success} reussis
                    </Badge>
                    {migrationResults.integrations.errors > 0 && (
                      <Badge variant="error" size="lg">
                        <AlertCircle size={14} strokeWidth={1.75} className="mr-1" />
                        {migrationResults.integrations.errors} erreurs
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Avertissement */}
      <Alert variant="warning" title="Important">
        <ul className="list-disc list-inside space-y-1">
          <li>Les donnees localStorage ne sont PAS supprimees apres la migration</li>
          <li>Vous pouvez relancer la migration en cas de probleme</li>
          <li>Les doublons sont automatiquement detectes et ignores</li>
          <li>Apres une migration reussie, l'application utilisera MongoDB par defaut</li>
        </ul>
      </Alert>

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </div>
  );
}
