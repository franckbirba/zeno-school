/**
 * ImportPage - Generic URL-routed CSV/JSON import page
 *
 * Route: /:entity/import (e.g. /students/import)
 * Reads importConfig from the dataset config and provides a 4-step import flow:
 * 1. Upload CSV (or JSON) file
 * 2. Preview & validate mapped data (+ importParams form if configured)
 * 3. Importing (progress)
 * 4. Results summary
 */
import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Upload, Download, ArrowLeft, FileJson,
} from 'lucide-react';
import {
  Page, PageHeader, PageBreadcrumb,
  Card, CardContent,
  Stack, Flex,
  Button,
  Stepper,
  FileDropzone,
  Alert,
  Badge,
  Text, Strong, Code, Muted, Caption,
  Table, TableHead, TableBody, TableRow, TableHeader, TableCell,
  ProgressBar,
  EmptyState,
  FormField, Input, Select,
} from '../../components/ui';
import useImport from '../../hooks/useImport';
import ImportResult from './ImportResult';
import ImportFieldInfo from '../../components/dataset/ImportFieldInfo';

const STEPS = [
  { label: 'Fichier' },
  { label: 'Apercu' },
  { label: 'Import' },
  { label: 'Resultats' },
];

const STEP_INDEX = { upload: 0, preview: 1, importing: 2, results: 3 };

export default function ImportPage({ entity: entityProp }) {
  const params = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Derive entity from prop, route param, or URL path (segment before "import")
  const entity = entityProp || params.entity || (() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const idx = segments.lastIndexOf('import');
    return idx > 0 ? segments[idx - 1] : null;
  })();

  const {
    config,
    importConfig,
    step,
    file,
    preview,
    result,
    progress,
    importParams,
    handleFile,
    executeImport,
    downloadTemplate,
    downloadJsonTemplate,
    reset,
    setImportParams,
  } = useImport(entity);

  // No importConfig → entity not configured for import
  if (!importConfig) {
    return (
      <Page>
        <EmptyState
          icon={Upload}
          title="Import non disponible"
          description={`L'entite "${entity}" ne supporte pas l'import`}
          action={() => navigate(-1)}
          actionLabel="Retour"
        />
      </Page>
    );
  }

  const entityLabel = config?.labelPlural || config?.label || entity;
  const basePath = config?.basePath || `/${entity}`;
  const supportsJson = !!importConfig.jsonHandler;
  const formatLabel = supportsJson ? 'CSV / JSON' : 'CSV';

  return (
    <Page>
      <PageBreadcrumb items={[
        { label: entityLabel, path: basePath },
        { label: `Import ${formatLabel}` },
      ]} />

      <PageHeader
        title={`Importer des ${entityLabel.toLowerCase()}`}
        subtitle={supportsJson
          ? 'Importez des donnees depuis un fichier CSV ou JSON'
          : 'Importez des donnees en masse depuis un fichier CSV'
        }
        backAction={() => navigate(basePath)}
      />

      {/* Stepper */}
      <Card>
        <CardContent>
          <Stepper
            steps={STEPS}
            currentStep={STEP_INDEX[step] ?? 0}
          />
        </CardContent>
      </Card>

      {/* Step content */}
      <Stack gap={4}>
        {step === 'upload' && (
          <UploadStep
            importConfig={importConfig}
            onFile={handleFile}
            onDownloadTemplate={downloadTemplate}
            onDownloadJsonTemplate={downloadJsonTemplate}
            file={file}
            supportsJson={supportsJson}
          />
        )}

        {step === 'preview' && preview && (
          <PreviewStep
            preview={preview}
            importConfig={importConfig}
            importParams={importParams}
            onParamChange={setImportParams}
            onImport={executeImport}
            onBack={reset}
          />
        )}

        {step === 'importing' && (
          <ImportingStep progress={progress} />
        )}

        {step === 'results' && (
          <ResultsStep
            result={result}
            entityLabel={entityLabel}
            onReset={reset}
            onNavigate={() => navigate(basePath)}
          />
        )}
      </Stack>
    </Page>
  );
}

// ── Step 1: Upload ──────────────────────────────────────

function UploadStep({ importConfig, onFile, onDownloadTemplate, onDownloadJsonTemplate, file, supportsJson }) {
  const acceptTypes = supportsJson ? '.csv,.json' : '.csv';
  const hasJsonTemplate = !!importConfig.jsonTemplate;

  return (
    <>
      <Card>
        <CardContent>
          <Stack gap={4}>
            <Text variant="value">
              {supportsJson
                ? 'Selectionnez un fichier CSV ou JSON a importer'
                : 'Selectionnez un fichier CSV a importer'
              }
            </Text>
            <FileDropzone
              accept={acceptTypes}
              value={file}
              onChange={onFile}
            />
            {supportsJson && (
              <Muted>
                Formats acceptes : CSV (donnees simples) ou JSON (structure complete avec entites liees)
              </Muted>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Flex gap={3}>
        <Button variant="secondary" icon={Download} onClick={onDownloadTemplate}>
          Telecharger le template CSV
        </Button>
        {hasJsonTemplate && (
          <Button variant="secondary" icon={FileJson} onClick={onDownloadJsonTemplate}>
            Telecharger le template JSON
          </Button>
        )}
      </Flex>

      {/* Field reference table */}
      <Card>
        <CardContent>
          <Stack gap={3}>
            <Text variant="value">Colonnes attendues</Text>
            <div className="overflow-x-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Colonne CSV</TableHeader>
                    <TableHeader>Description</TableHeader>
                    <TableHeader>Exemple</TableHeader>
                    <TableHeader className="text-center">Requis</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {importConfig.fields.map(field => (
                    <TableRow key={field.csvKey}>
                      <TableCell className="align-top">
                        <Code>{field.csvKey}</Code>
                      </TableCell>
                      <TableCell>
                        <ImportFieldInfo field={field} />
                      </TableCell>
                      <TableCell className="align-top">
                        {field.example
                          ? <span className="text-xs text-[var(--text-secondary)] italic">{field.example}</span>
                          : <Muted className="text-xs">-</Muted>
                        }
                      </TableCell>
                      <TableCell className="text-center align-top">
                        {field.required
                          ? <Badge variant="error" size="sm">Obligatoire</Badge>
                          : <Badge variant="default" size="sm">Optionnel</Badge>
                        }
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}

// ── Step 2: Preview ─────────────────────────────────────

function PreviewStep({ preview, importConfig, importParams, onParamChange, onImport, onBack }) {
  const validCount = preview.validRows.length;
  const errorCount = preview.errors.length;
  const totalCount = preview.totalRows;

  // Show first N columns for preview table
  const previewFields = importConfig.fields.slice(0, 6);

  // Check if all required importParams are filled
  const hasImportParams = importConfig.importParams?.length > 0;
  const paramsReady = !hasImportParams || importConfig.importParams.every(
    p => !p.required || (importParams[p.key] && importParams[p.key].trim() !== '')
  );

  const handleParamChange = (key, value) => {
    onParamChange(prev => ({ ...prev, [key]: value }));
  };

  return (
    <>
      {/* Import params form (e.g., Tesseract grades: moduleId, promotionId) */}
      {hasImportParams && (
        <Card>
          <CardContent>
            <Stack gap={4}>
              <Text variant="value">Parametres d'import</Text>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {importConfig.importParams.map(param => (
                  <FormField
                    key={param.key}
                    label={param.label || param.key}
                    required={param.required}
                  >
                    {param.options ? (
                      <Select
                        value={importParams[param.key] || ''}
                        onChange={e => handleParamChange(param.key, e.target.value)}
                      >
                        <option value="">Selectionnez...</option>
                        {param.options.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        value={importParams[param.key] || ''}
                        onChange={e => handleParamChange(param.key, e.target.value)}
                        placeholder={param.placeholder || ''}
                      />
                    )}
                  </FormField>
                ))}
              </div>
              {!paramsReady && (
                <Muted className="text-amber-600">
                  Remplissez tous les parametres requis avant d'importer
                </Muted>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <Flex gap={3}>
        <Badge variant="default">{totalCount} ligne(s) lue(s)</Badge>
        <Badge variant="success">{validCount} valide(s)</Badge>
        {errorCount > 0 && (
          <Badge variant="error">{errorCount} erreur(s)</Badge>
        )}
        {preview.unmappedHeaders.length > 0 && (
          <Badge variant="warning">{preview.unmappedHeaders.length} colonne(s) ignoree(s)</Badge>
        )}
      </Flex>

      {/* Unmapped headers warning */}
      {preview.unmappedHeaders.length > 0 && (
        <Alert variant="warning" title="Colonnes non reconnues">
          Les colonnes suivantes ne correspondent a aucun champ et seront ignorees:{' '}
          {preview.unmappedHeaders.map((h, i) => (
            <Code key={i}>{h}</Code>
          )).reduce((acc, el, i) => i === 0 ? [el] : [...acc, ', ', el], [])}
        </Alert>
      )}

      {/* Validation errors */}
      {errorCount > 0 && (
        <Alert variant="error" title={`${errorCount} ligne(s) avec erreurs`}>
          Ces lignes ne seront pas importees. Corrigez-les dans le CSV et re-importez.
        </Alert>
      )}

      {/* Preview table */}
      <Card>
        <CardContent>
          <div className="overflow-x-auto max-h-96">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>#</TableHeader>
                  {previewFields.map(field => (
                    <TableHeader key={field.modelKey}>{field.label || field.csvKey}</TableHeader>
                  ))}
                  <TableHeader>Statut</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {preview.rows.slice(0, 50).map((row, i) => (
                  <TableRow key={i} className={row._errors.length > 0 ? 'bg-red-50' : ''}>
                    <TableCell>
                      <Muted>{row._lineNumber}</Muted>
                    </TableCell>
                    {previewFields.map(field => (
                      <TableCell key={field.modelKey}>
                        <Caption className="max-w-[200px] truncate block">
                          {row[field.modelKey] || '-'}
                        </Caption>
                      </TableCell>
                    ))}
                    <TableCell>
                      {row._errors.length > 0 ? (
                        <Badge variant="error" size="sm">
                          {row._errors.length} erreur(s)
                        </Badge>
                      ) : (
                        <Badge variant="success" size="sm">OK</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {preview.totalRows > 50 && (
            <Muted className="mt-2">
              Apercu limite a 50 lignes sur {preview.totalRows} au total
            </Muted>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <Flex gap={3} justify="between">
        <Button variant="secondary" icon={ArrowLeft} onClick={onBack}>
          Recommencer
        </Button>
        <Button
          variant="primary-solid"
          icon={Upload}
          onClick={onImport}
          disabled={validCount === 0 || !paramsReady}
        >
          Importer {validCount} enregistrement(s)
        </Button>
      </Flex>
    </>
  );
}

// ── Step 3: Importing ───────────────────────────────────

function ImportingStep({ progress }) {
  return (
    <Card>
      <CardContent>
        <Stack gap={4} className="py-8">
          <Flex justify="center">
            <Stack gap={2} className="text-center">
              <Strong>Import en cours...</Strong>
              <Muted>Veuillez patienter pendant l'import des donnees</Muted>
            </Stack>
          </Flex>
          <ProgressBar value={progress} max={100} />
          <Flex justify="center">
            <Muted>{progress}%</Muted>
          </Flex>
        </Stack>
      </CardContent>
    </Card>
  );
}

// ── Step 4: Results ─────────────────────────────────────

function ResultsStep({ result, entityLabel, onReset, onNavigate }) {
  return (
    <>
      <ImportResult result={result} />

      <Flex gap={3} justify="between">
        <Button variant="secondary" icon={Upload} onClick={onReset}>
          Nouvel import
        </Button>
        <Button variant="primary" onClick={onNavigate}>
          Retour aux {entityLabel.toLowerCase()}
        </Button>
      </Flex>
    </>
  );
}
