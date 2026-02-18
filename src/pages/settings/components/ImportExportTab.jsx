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
} from '../../../components/ui';
import {
  Database,
  Upload,
  Download,
  Trash2,
} from 'lucide-react';
import { exportAllData, importAllData, clearAllData } from '../../../utils/dataManager';

export default function ImportExportTab() {
  const { toastProps, showToast } = useToast();
  const dataImportRef = useRef(null);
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
            <Database size={14} className="text-violet-600" />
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
      <Toast {...toastProps} />
    </Stack>
  );
}
