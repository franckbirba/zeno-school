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
import React, { useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Upload, Download, ArrowLeft, FileJson, Lightbulb, Database, HelpCircle,
} from 'lucide-react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import {
  Page, PageHeader,
  Card, CardContent,
  Stack, Flex,
  Button,
  Stepper,
  FileDropzone,
  Alert,
  Badge,
  Text, Strong, Code, Muted, Caption, Title,
  Table, TableHead, TableBody, TableRow, TableHeader, TableCell,
  ProgressBar,
  EmptyState,
  FormField, Input, Select,
} from '../../components/ui';
import useImport from '../../hooks/useImport';
import ImportResult from './ImportResult';
import { parseFieldMeta } from '../../utils/importFieldMeta';
const STEPS = [
  { label: 'Preparer le CSV' },
  { label: 'Telecharger' },
  { label: 'Confirmer le mapping' },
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
            entityLabel={entityLabel}
            entity={entity}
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

function UploadStep({ importConfig, entityLabel, entity, onFile, onDownloadTemplate, onDownloadJsonTemplate, file, supportsJson }) {
  const acceptTypes = supportsJson ? '.csv,.json' : '.csv';
  const hasJsonTemplate = !!importConfig.jsonTemplate;
  const requiredFields = importConfig.fields.filter(f => f.required);
  const hasEnumFields = importConfig.fields.some(f => {
    const m = parseFieldMeta(f);
    return m.type === 'enum' && m.options.length > 0;
  });

  const startTour = useCallback(() => {
    const steps = [
      {
        element: '#import-dropzone',
        popover: {
          title: 'Deposez votre fichier ici',
          description: 'Glissez-deposez votre fichier CSV ou cliquez pour parcourir. Zeno detecte automatiquement les colonnes et valide le format.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '#import-csv-window',
        popover: {
          title: 'Le format attendu',
          description: 'Votre fichier CSV doit ressembler a ce tableau. La premiere ligne doit contenir les noms de colonnes, les suivantes contiennent vos donnees.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: '#import-csv-headers',
        popover: {
          title: 'Colonnes obligatoires',
          description: `Les colonnes marquees d'un point vert sont obligatoires (${requiredFields.length} au total). Les autres sont facultatives.`,
          side: 'bottom',
          align: 'start',
        },
      },
      ...(hasEnumFields ? [{
        element: '.csv-enum-values',
        popover: {
          title: 'Valeurs autorisees',
          description: 'Les badges violets indiquent les seules valeurs acceptees pour cette colonne. Utilisez exactement ces mots dans votre CSV.',
          side: 'bottom',
          align: 'start',
        },
      }] : []),
      {
        element: '#import-template-btn',
        popover: {
          title: 'Telecharger le template',
          description: 'Le plus simple : telechargez le template pre-rempli, ajoutez vos donnees dans Excel ou Google Sheets, puis re-importez le fichier.',
          side: 'top',
          align: 'center',
        },
      },
    ];

    driver({
      showProgress: true,
      steps,
      nextBtnText: 'Suivant',
      prevBtnText: 'Retour',
      doneBtnText: 'C\'est compris !',
      progressText: '{{current}} / {{total}}',
      popoverClass: 'zeno-driver-popover',
    }).drive();
  }, [requiredFields.length, hasEnumFields]);

  return (
    <>
      {/* Hero + Dropzone — single unified section */}
      <Card>
        <CardContent>
          <Stack gap={6}>
            <div className="text-center pt-4">
              <div className="mx-auto w-20 h-20 rounded-2xl bg-[var(--accent-container)] flex items-center justify-center mb-6">
                <Database className="text-[var(--accent-primary)]" size={32} strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-display font-bold text-[var(--text-primary)] mb-3">
                Vos donnees, parfaitement organisees
              </h2>
              <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
                Importez vos donnees en masse depuis un fichier {supportsJson ? 'CSV ou JSON' : 'CSV'}.
                Zeno valide et mappe automatiquement vos colonnes.
              </p>
            </div>

            <div id="import-dropzone">
              <FileDropzone
                accept={acceptTypes}
                value={file}
                onChange={onFile}
              />
            </div>

            <Flex gap={3} className="justify-center pb-2">
              <Button id="import-template-btn" variant="secondary" icon={Download} onClick={onDownloadTemplate}>
                Telecharger le template
              </Button>
              {hasJsonTemplate && (
                <Button variant="secondary" icon={FileJson} onClick={onDownloadJsonTemplate}>
                  Template JSON
                </Button>
              )}
            </Flex>

            {supportsJson && (
              <Muted className="text-center">
                Formats acceptes : CSV (donnees simples) ou JSON (structure complete avec entites liees)
              </Muted>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Visual CSV Preview — macOS Excel window style */}
      <Stack gap={4}>
        <Flex justify="between" align="center">
          <button
            onClick={startTour}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] transition-colors cursor-pointer"
          >
            <HelpCircle size={16} />
            Comment importer mes donnees ?
          </button>
          {requiredFields.length > 0 && (
            <Muted>{requiredFields.length} colonne{requiredFields.length > 1 ? 's' : ''} obligatoire{requiredFields.length > 1 ? 's' : ''}</Muted>
          )}
        </Flex>

        <div id="import-csv-window" className="rounded-xl overflow-hidden shadow-lg border border-gray-200/80">
          {/* macOS title bar */}
          <div className="bg-gradient-to-b from-gray-100 to-gray-50 border-b border-gray-200 px-4 py-2.5 flex items-center">
            <div className="flex items-center gap-2 mr-4">
              <span className="w-3 h-3 rounded-full bg-[#FF5F57] border border-[#E0443E]" />
              <span className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-[#DEA123]" />
              <span className="w-3 h-3 rounded-full bg-[#28C840] border border-[#1AAB29]" />
            </div>
            <div className="flex-1 flex items-center justify-center gap-2">
              <Database size={14} className="text-green-600" />
              <span className="text-sm font-medium text-gray-600">
                {(entityLabel || entity || 'data').toLowerCase().replace(/\s+/g, '_')}.csv
              </span>
              <span className="text-xs text-gray-400">— CSV</span>
            </div>
            <div className="w-14" />
          </div>

          {/* Formula bar */}
          <div className="bg-gray-50/80 border-b border-gray-200 px-4 py-1.5 flex items-center gap-3">
            <div className="flex-1 bg-white border border-gray-200 rounded px-3 py-1 flex items-center gap-2">
              <span className="text-xs font-mono text-gray-400">fx</span>
              <span className="text-xs font-mono text-gray-500">
                {requiredFields.map(f => f.csvKey).join(', ')}
              </span>
            </div>
          </div>

          {/* Sheet tab */}
          <div className="bg-gray-50/50 border-b border-gray-200 px-4 py-1 flex items-center gap-1">
            <div className="px-3 py-1 bg-white border border-gray-200 border-b-white rounded-t text-xs font-medium text-gray-700 -mb-px">
              {entityLabel || 'Import'}
            </div>
            <div className="px-3 py-1 text-xs text-gray-400">+</div>
          </div>

          {/* Spreadsheet */}
          <div className="overflow-x-auto bg-white">
            <table className="w-full border-collapse">
              <thead>
                {/* Column letters */}
                <tr className="bg-gray-50/80">
                  <th className="px-3 py-1 text-center text-[10px] font-mono text-gray-400 border-r border-b border-gray-200 w-10 bg-gray-50" />
                  {importConfig.fields.map((_, i) => (
                    <th key={`col-${i}`} className="px-3 py-1 text-center text-[10px] font-mono text-gray-400 border-r border-b border-gray-200 last:border-r-0 bg-gray-50">
                      {String.fromCharCode(65 + i)}
                    </th>
                  ))}
                </tr>
                {/* Header row */}
                <tr id="import-csv-headers" className="bg-emerald-50/40">
                  <th className="px-3 py-3 text-center text-xs text-gray-400 border-r border-b border-gray-200 w-10 bg-gray-50">1</th>
                  {importConfig.fields.map(field => {
                    const meta = parseFieldMeta(field);
                    const isEnum = meta.type === 'enum' && meta.options.length > 0;
                    return (
                      <th key={field.csvKey} className="px-4 py-3 text-left border-r border-b border-gray-200 last:border-r-0 align-top">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-gray-800">{field.csvKey}</span>
                          {field.required && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                        </div>
                        {isEnum && (
                          <div className="csv-enum-values flex flex-wrap items-center gap-1 mt-2">
                            <span className="text-[10px] font-semibold text-violet-500 uppercase tracking-wider mr-0.5">Valeurs :</span>
                            {meta.options.map(opt => (
                              <span key={opt} className="text-[10px] px-1.5 py-0.5 rounded bg-violet-100/80 text-violet-600 border border-violet-200/60">{opt}</span>
                            ))}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {/* Example data row */}
                <tr className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-3 py-3 text-center text-xs text-gray-400 border-r border-b border-gray-200 bg-gray-50">2</td>
                  {importConfig.fields.map(field => (
                    <td key={field.csvKey} className="px-4 py-3 border-r border-b border-gray-200 last:border-r-0">
                      {field.example
                        ? <span className="text-sm text-gray-600">{field.example}</span>
                        : <span className="text-sm text-gray-300">—</span>
                      }
                    </td>
                  ))}
                </tr>
                {/* Skeleton rows */}
                <tr className="opacity-30">
                  <td className="px-3 py-3 text-center text-xs text-gray-400 border-r border-b border-gray-200 bg-gray-50">3</td>
                  {importConfig.fields.map(field => (
                    <td key={field.csvKey} className="px-4 py-3 border-r border-b border-gray-200 last:border-r-0">
                      <div className="h-3.5 bg-gray-100 rounded w-2/3" />
                    </td>
                  ))}
                </tr>
                <tr className="opacity-15">
                  <td className="px-3 py-3 text-center text-xs text-gray-400 border-r border-gray-200 bg-gray-50">4</td>
                  {importConfig.fields.map(field => (
                    <td key={field.csvKey} className="px-4 py-3 border-r border-gray-200 last:border-r-0">
                      <div className="h-3.5 bg-gray-100 rounded w-1/2" />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Status bar */}
          <div className="bg-gray-50 border-t border-gray-200 px-4 py-1.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Flex gap={1.5} align="center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[11px] text-gray-500">Obligatoire</span>
              </Flex>
              <span className="text-[11px] text-gray-300">|</span>
              <span className="text-[11px] text-gray-400">{importConfig.fields.length} colonnes</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-400">
              <span>UTF-8</span>
              <span className="text-gray-300">|</span>
              <span>CSV</span>
            </div>
          </div>
        </div>
      </Stack>

      {/* Pro Tip */}
      <div className="flex items-start gap-4 p-5 bg-[var(--accent-container)] rounded-2xl">
        <Lightbulb size={20} strokeWidth={1.5} className="text-[var(--accent-primary)] mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-[var(--accent-primary)]">Astuce Pro</p>
          <div className="text-base text-[var(--text-secondary)]">
            Utilisez le template CSV pour garantir le bon format. Les colonnes non reconnues seront ignorees automatiquement,
            et Zeno detecte les doublons par email pour eviter les imports en double.
          </div>
        </div>
      </div>

      {/* driver.js popover styles */}
      <style>{`
        .zeno-driver-popover {
          --driver-popover-bg: #fff;
          --driver-popover-title-color: var(--text-primary, #1a1a1a);
          --driver-popover-description-color: var(--text-secondary, #666);
          --driver-popover-border-radius: 16px;
          --driver-popover-z-index: 10000;
        }
        .zeno-driver-popover .driver-popover-title {
          font-family: var(--font-display, inherit);
          font-size: 1.1rem;
          font-weight: 700;
        }
        .zeno-driver-popover .driver-popover-description {
          font-size: 0.92rem;
          line-height: 1.6;
        }
        .zeno-driver-popover .driver-popover-navigation-btns button {
          border-radius: 10px;
          font-weight: 600;
          padding: 8px 18px;
          font-size: 0.85rem;
        }
        .zeno-driver-popover .driver-popover-next-btn {
          background: var(--accent-primary, #22c55e) !important;
          color: white !important;
          border: none !important;
        }
        .zeno-driver-popover .driver-popover-prev-btn {
          color: var(--text-secondary, #666) !important;
        }
        .zeno-driver-popover .driver-popover-progress-text {
          font-size: 0.75rem;
          color: var(--text-muted, #999);
        }
      `}</style>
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
