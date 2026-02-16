import React, { useState, useRef, useEffect } from 'react';
import {
  Stack,
  Flex,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  SectionHeader,
  FormField,
  SearchableSelect,
  Button,
  Label,
  Alert,
  LabelValue,
  Muted,
  LoadingSpinner,
  Toast,
  useToast,
} from '../../../components/ui';
import {
  Database,
  Upload,
  Download,
  Trash2,
  FileJson,
} from 'lucide-react';
import { validateCurriculumData } from '../../../utils/importCurriculum';
import { importCurriculumToAPI, exportCurriculumFromAPI, fetchAllCursus } from '../../../utils/importCurriculumAPI';
import { exportAllData, importAllData, clearAllData } from '../../../utils/dataManager';

export default function ImportExportTab() {
  const { toastProps, showToast } = useToast();
  const fileInputRef = useRef(null);
  const dataImportRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState(null);
  const [selectedCursusForExport, setSelectedCursusForExport] = useState('');
  const [dataImportSuccess, setDataImportSuccess] = useState(false);
  const [cursusList, setCursusList] = useState([]);

  useEffect(() => {
    const loadCursus = async () => {
      const cursus = await fetchAllCursus();
      setCursusList(cursus);
    };
    loadCursus();
  }, [importResult]);

  const handleDataImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await importAllData(file);
      setDataImportSuccess(true);
      showToast('Donnees importees avec succes !', 'success');
      // Re-fetch cursus list to reflect imported data
      const cursus = await fetchAllCursus();
      setCursusList(cursus);
    } catch (error) {
      showToast(`Erreur d'import: ${error.message}`, 'error');
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);
    setImportError(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const validatedData = validateCurriculumData(data);
      const result = await importCurriculumToAPI(validatedData);
      setImportResult(result);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('ERROR in handleFileSelect:', error);
      setImportError(error.message);
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    if (!selectedCursusForExport) {
      return;
    }

    try {
      const data = await exportCurriculumFromAPI(selectedCursusForExport);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const filename = data.cursus.name?.replace(/\s+/g, '_') || 'cursus';
      a.download = `${filename}_curriculum.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Erreur d'export: ${error.message}`, error);
    }
  };

  const handleDownloadSchema = () => {
    window.open('/curriculum-schema-example.json', '_blank');
  };

  return (
    <Stack gap={6}>
      <SectionHeader
        title="Import / Export de Cursus"
        subtitle="Importez des cursus complets au format JSON ou exportez vos cursus existants"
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
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Upload size={14} className="text-green-600" />
            <Stack gap={0}>
              <CardTitle>Importer un cursus</CardTitle>
              <CardDescription>Importez un cursus complet avec ses modules et phases depuis un fichier JSON</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={4}>
            <Alert variant="info" title="Comment ca fonctionne ?">
              <ol className="list-decimal list-inside space-y-1 mt-2">
                <li>Telechargez le schema JSON exemple ci-dessous</li>
                <li>Creez votre fichier JSON en suivant le format documente</li>
                <li>Importez le fichier ici</li>
                <li>Assignez les pedagogues via la page Modules</li>
                <li>Creez une promotion et associez-la au cursus</li>
                <li>Lancez la planification automatique</li>
              </ol>
              <Button
                variant="primary"
                icon={Download}
                size="sm"
                onClick={handleDownloadSchema}
                className="mt-3"
              >
                Telecharger le schema JSON exemple
              </Button>
            </Alert>

            <FormField label="Fichier JSON">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="hidden"
                id="curriculum-file-input"
              />
              <Label
                htmlFor="curriculum-file-input"
                className={`flex items-center justify-center gap-2 px-4 py-3 border border-dashed rounded-lg cursor-pointer transition-all ${
                  importing
                    ? 'border-gray-200 bg-gray-50'
                    : 'border-gray-200 hover:border-primary-500'
                }`}
              >
                {importing ? (
                  <Flex gap={2}>
                    <LoadingSpinner size="sm" />
                    <Muted>Import en cours...</Muted>
                  </Flex>
                ) : (
                  <Flex gap={2}>
                    <FileJson size={14} className="text-gray-400" />
                    <Muted>Cliquez pour selectionner un fichier JSON</Muted>
                  </Flex>
                )}
              </Label>
            </FormField>

            {importResult && (
              <Alert variant="success" title="Import reussi !">
                <Stack gap={2} className="mt-2">
                  <LabelValue label="Cursus" value={`${importResult.cursus.name} (${importResult.cursus.code})`} />
                  <LabelValue label="Modules importes" value={importResult.modulesCount} />
                  <Card className="max-h-32 overflow-y-auto">
                    <Muted>Details des modules:</Muted>
                    <ul className="text-xs text-gray-500 space-y-0.5 mt-1">
                      {importResult.summary.modulesImported.map((m, idx) => (
                        <li key={idx}>- {m.code} - {m.name} ({m.phasesCount} phase{m.phasesCount > 1 ? 's' : ''})</li>
                      ))}
                    </ul>
                  </Card>
                  <Muted className="text-sm">
                    Prochaine etape: Allez dans <strong>Modules</strong> pour assigner les pedagogues
                  </Muted>
                </Stack>
              </Alert>
            )}

            {importError && (
              <Alert variant="error" title="Erreur d'import">
                <pre className="text-xs text-red-600 mt-2 overflow-x-auto whitespace-pre-wrap">
                  {importError}
                </pre>
              </Alert>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Download size={14} className="text-blue-600" />
            <Stack gap={0}>
              <CardTitle>Exporter un cursus</CardTitle>
              <CardDescription>Exportez un cursus existant au format JSON pour sauvegarde ou partage</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner un cursus a exporter">
              <SearchableSelect
                fullWidth
                value={selectedCursusForExport}
                onChange={(val) => setSelectedCursusForExport(val)}
                options={cursusList.map(c => ({
                  value: c._id,
                  label: `${c.name} (${c.level || 'N/A'})`,
                }))}
                placeholder="-- Choisir un cursus --"
                searchPlaceholder="Rechercher un cursus..."
              />
            </FormField>

            <Button
              variant="primary"
              icon={Download}
              onClick={handleExport}
              disabled={!selectedCursusForExport}
            >
              Exporter au format JSON
            </Button>
          </Stack>
        </CardContent>
      </Card>
      <Toast {...toastProps} />
    </Stack>
  );
}
