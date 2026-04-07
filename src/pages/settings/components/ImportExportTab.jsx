import React, { useState, useRef } from 'react';
import {
  Stack,
  Flex,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  SectionHeader,
  Button,
  Label,
  Alert,
  Toast,
  useToast,
  Muted,
} from '../../../components/ui';
import {
  Database,
  Upload,
  Download,
  Trash2,
  Server,
} from 'lucide-react';
import { exportAllData, importAllData, clearAllData } from '../../../utils/dataManager';
import { apiUrl } from '../../../config/api';
import { useAuthStore } from '../../../store/authStore';

export default function ImportExportTab() {
  const { toastProps, showToast } = useToast();
  const dataImportRef = useRef(null);
  const dbImportRef = useRef(null);
  const [dataImportSuccess, setDataImportSuccess] = useState(false);

  const handleDataImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await importAllData(file);
      setDataImportSuccess(true);
      showToast('Donnees importees avec succes !', 'success');
    } catch (error) {
      showToast(`Erreur d'import: ${error.message}`, 'error');
    }
  };

  return (
    <Stack gap={6}>
      <SectionHeader
        title="Sauvegarde & Restauration"
        subtitle="Exportez ou importez une sauvegarde complete des donnees de l'application"
      />

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Database size={18} className="text-violet-600" />
            <Stack gap={0}>
              <CardTitle>Sauvegarde Complete</CardTitle>
              <CardDescription>Exportez ou importez toutes les donnees de l'application</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={4}>
            <Alert variant="warning" title="Synchronisation entre navigateurs">
              Les donnees sont stockees localement dans votre navigateur.
            </Alert>

            <Flex gap={4} wrap>
              <Button variant="primary" icon={Download} onClick={exportAllData}>
                Exporter toutes les donnees
              </Button>

              <Label className="cursor-pointer">
                <Button variant="secondary" icon={Upload} as="span">
                  Importer les donnees
                </Button>
                <input
                  type="file"
                  ref={dataImportRef}
                  accept=".json"
                  onChange={handleDataImport}
                  className="hidden"
                />
              </Label>

              <Button variant="danger" icon={Trash2} onClick={clearAllData}>
                Effacer toutes les donnees
              </Button>
            </Flex>

            {dataImportSuccess && (
              <Alert variant="success">
                Import reussi ! La page va se recharger...
              </Alert>
            )}

            <Alert variant="info" title="Import de donnees specifiques">
              Pour importer des cursus (JSON), des notes (Tesseract CSV), ou des contacts (Fillout CSV),
              utilisez le bouton "Importer" directement depuis la page du module concerne
              (Cursus, Notes, Contacts, etc.)
            </Alert>
          </Stack>
        </CardContent>
      </Card>
      {/* Database Export/Import */}
      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Server size={18} className="text-emerald-600" />
            <Stack gap={0}>
              <CardTitle>Base de données complète</CardTitle>
              <CardDescription>Exporter ou importer toutes les données MongoDB (étudiants, notes, promotions, enseignants, etc.)</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={4}>
            <Alert variant="info" title="Migration entre serveurs">
              Utilisez cette fonction pour copier les données d'un environnement à un autre (dev → préprod → prod).
              L'import utilise upsert — les doublons sont ignorés.
            </Alert>

            <Flex gap={4} wrap>
              <Button
                variant="primary"
                icon={Download}
                onClick={async () => {
                  try {
                    showToast('Export en cours...', 'info');
                    const res = await fetch(apiUrl('settings/export-db'), {
                      headers: useAuthStore.getState().getAuthHeader(),
                    });
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `zeno-db-export-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    showToast('Export terminé', 'success');
                  } catch (err) {
                    showToast('Erreur export: ' + err.message, 'error');
                  }
                }}
              >
                Exporter la base de données
              </Button>

              <Button variant="secondary" icon={Upload} onClick={() => dbImportRef.current?.click()}>
                Importer un export JSON
              </Button>
              <input
                ref={dbImportRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    showToast('Import en cours...', 'info');
                    const text = await file.text();
                    const data = JSON.parse(text);
                    const res = await fetch(apiUrl('settings/import-db'), {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        ...useAuthStore.getState().getAuthHeader(),
                      },
                      body: JSON.stringify(data),
                    });
                    const result = await res.json();
                    showToast(result.message, 'success');
                  } catch (err) {
                    showToast('Erreur import: ' + err.message, 'error');
                  }
                  e.target.value = '';
                }}
              />
            </Flex>

            <Muted>
              L'export inclut toutes les collections sauf les événements de tracking et les sessions.
              L'import n'écrase pas les données existantes (upsert par _id).
            </Muted>
          </Stack>
        </CardContent>
      </Card>

      <Toast {...toastProps} />
    </Stack>
  );
}
