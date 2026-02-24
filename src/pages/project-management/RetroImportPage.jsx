/**
 * RetroImportPage - CSV/JSON import for retro-planning projects and tasks
 *
 * CSV: imports tasks into a selected project (one row per task)
 * JSON: imports a full project structure (project + categories + tasks)
 */
import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, Download, ArrowLeft, FileJson, FileSpreadsheet,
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
  Text, Strong, Muted, Caption,
  Table, TableHead, TableBody, TableRow, TableHeader, TableCell,
  Select,
  EmptyState,
} from '../../components/ui';
import { usePlanningStore } from '../../store/planningStore';
import { parseCSVRobust } from '../../utils/csvUnifiedParser';

const STEPS = [
  { label: 'Fichier' },
  { label: 'Apercu' },
  { label: 'Resultats' },
];

const STEP_INDEX = { upload: 0, preview: 1, results: 2 };

const CSV_FIELDS = [
  { csvKey: 'Categorie', modelKey: 'categoryName', label: 'Categorie', required: false },
  { csvKey: 'Couleur Categorie', modelKey: 'categoryColor', label: 'Couleur categorie' },
  { csvKey: 'Titre', modelKey: 'title', label: 'Titre', required: true },
  { csvKey: 'Description', modelKey: 'description', label: 'Description' },
  { csvKey: 'Responsable', modelKey: 'lead', label: 'Responsable' },
  { csvKey: 'Date Debut', modelKey: 'startDate', label: 'Date debut (YYYY-MM-DD)' },
  { csvKey: 'Date Fin', modelKey: 'endDate', label: 'Date fin (YYYY-MM-DD)' },
  { csvKey: 'Priorite', modelKey: 'priority', label: 'Priorite (low/medium/high/critical)' },
  { csvKey: 'Statut', modelKey: 'status', label: 'Statut' },
  { csvKey: 'Tags', modelKey: 'tags', label: 'Tags (separes par |)' },
  { csvKey: 'Heures Estimees', modelKey: 'estimatedHours', label: 'Heures estimees' },
];

const JSON_TEMPLATE = {
  name: 'Nom du projet',
  description: 'Description du projet',
  startDate: '2026-03-01',
  endDate: '2026-09-01',
  color: '#6366f1',
  manager: 'Responsable',
  categories: [
    {
      name: 'Recrutement',
      color: '#EF4444',
      tasks: [
        {
          title: 'Tache exemple',
          description: 'Description de la tache',
          lead: 'Admissions',
          assignees: [],
          startDate: '2026-03-01',
          endDate: '2026-03-15',
          priority: 'high',
          status: 'non demarre',
          tags: ['important'],
          estimatedHours: 8,
        },
      ],
    },
  ],
};

export default function RetroImportPage() {
  const navigate = useNavigate();
  const { projects, selectedProject, createProject, addTask, bulkAddTasks } = usePlanningStore();

  const [step, setStep] = useState('upload');
  const [fileType, setFileType] = useState(null); // 'csv' | 'json'
  const [preview, setPreview] = useState(null);
  const [jsonData, setJsonData] = useState(null);
  const [targetProjectId, setTargetProjectId] = useState(selectedProject || '');
  const [result, setResult] = useState(null);

  // Build field mapping for CSV
  const fieldMap = useMemo(() => {
    const map = {};
    for (const f of CSV_FIELDS) {
      map[f.csvKey.toLowerCase()] = f;
    }
    return map;
  }, []);

  const handleFile = useCallback((file) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const ext = file.name.split('.').pop()?.toLowerCase();

      if (ext === 'json') {
        try {
          const parsed = JSON.parse(text);
          setJsonData(parsed);
          setFileType('json');
          setStep('preview');
        } catch (err) {
          setResult({ success: false, message: `Erreur JSON: ${err.message}`, imported: 0 });
          setStep('results');
        }
      } else {
        // CSV
        const { rows, headers } = parseCSVRobust(text);
        if (rows.length === 0) {
          setResult({ success: false, message: 'Fichier CSV vide ou invalide', imported: 0 });
          setStep('results');
          return;
        }

        // Map columns to fields
        const mappedRows = rows.map((row, idx) => {
          const mapped = { _lineNumber: idx + 2 };
          for (const header of headers) {
            const field = fieldMap[header.toLowerCase()];
            if (field) {
              mapped[field.modelKey] = row[header]?.trim() || '';
            }
          }
          return mapped;
        });

        setPreview(mappedRows);
        setFileType('csv');
        setStep('preview');
      }
    };
    reader.readAsText(file);
  }, [fieldMap]);

  const handleImport = useCallback(async () => {
    if (fileType === 'csv') {
      // Import tasks into selected project
      if (!targetProjectId) return;

      const tasksToCreate = [];
      const rejected = [];

      for (const row of preview) {
        const { _lineNumber, ...data } = row;
        if (!data.title) {
          rejected.push({ line: _lineNumber, reason: 'Titre manquant' });
          continue;
        }

        // Parse tags
        if (data.tags && typeof data.tags === 'string') {
          data.tags = data.tags.split('|').map(t => t.trim()).filter(Boolean);
        } else {
          data.tags = [];
        }

        // Parse hours
        if (data.estimatedHours) {
          data.estimatedHours = parseFloat(data.estimatedHours) || 0;
        }

        // Default values
        if (!data.priority) data.priority = 'medium';
        if (!data.status) data.status = 'non démarré';
        if (!data.categoryName) data.categoryName = 'Général';
        if (!data.categoryColor) data.categoryColor = '#6B7280';

        tasksToCreate.push({
          projectId: targetProjectId,
          ...data,
        });
      }

      try {
        const created = await bulkAddTasks(tasksToCreate);
        const importedCount = created ? created.length : 0;
        setResult({
          success: importedCount > 0,
          message: `${importedCount} tache(s) importee(s)${rejected.length > 0 ? `, ${rejected.length} rejetee(s)` : ''}`,
          imported: importedCount,
          rejected: rejected.length > 0 ? rejected : null,
        });
      } catch (err) {
        setResult({
          success: false,
          message: `Erreur: ${err.message}`,
          imported: 0,
        });
      }
    } else if (fileType === 'json') {
      // Import full project from JSON
      try {
        const project = await createProject({
          name: jsonData.name || 'Projet importe',
          description: jsonData.description || '',
          startDate: jsonData.startDate || new Date().toISOString().slice(0, 10),
          endDate: jsonData.endDate || '',
          color: jsonData.color || '#6366f1',
          manager: jsonData.manager || '',
        });

        if (!project) throw new Error('Echec de la creation du projet');

        const tasks = [];
        for (const category of (jsonData.categories || [])) {
          for (const task of (category.tasks || [])) {
            tasks.push({
              projectId: project.id,
              categoryName: category.name || 'General',
              categoryColor: category.color || '#6B7280',
              title: task.title,
              description: task.description || '',
              lead: task.lead || '',
              startDate: task.startDate || '',
              endDate: task.endDate || '',
              priority: task.priority || 'medium',
              status: task.status || 'non démarré',
              tags: task.tags || [],
              estimatedHours: task.estimatedHours || 0,
            });
          }
        }

        if (tasks.length > 0) {
          await bulkAddTasks(tasks);
        }

        setResult({
          success: true,
          message: `Projet "${project.name}" cree avec ${tasks.length} tache(s)`,
          imported: tasks.length + 1,
        });
      } catch (err) {
        setResult({
          success: false,
          message: `Erreur: ${err.message}`,
          imported: 0,
        });
      }
    }

    setStep('results');
  }, [fileType, preview, targetProjectId, jsonData, bulkAddTasks, createProject]);

  const downloadCSVTemplate = useCallback(() => {
    const headers = CSV_FIELDS.map(f => f.csvKey).join(';');
    const exampleRow = 'Logistique;#6B7280;Preparer la salle;Mise en place tables et chaises;Logistique;2026-03-01;2026-03-02;medium;non demarre;preparation|logistique;4';
    const csv = `\uFEFF${headers}\n${exampleRow}\n`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_retro_planning_tasks.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const downloadJSONTemplate = useCallback(() => {
    const json = JSON.stringify(JSON_TEMPLATE, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_retro_planning_projet.json';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const reset = useCallback(() => {
    setStep('upload');
    setFileType(null);
    setPreview(null);
    setJsonData(null);
    setResult(null);
  }, []);

  const projectOptions = useMemo(() =>
    projects.map(p => ({ value: p.id, label: p.name })),
  [projects]);

  return (
    <Page>
      <PageBreadcrumb items={[
        { label: 'Retro Planning', path: '/retro-planning' },
        { label: 'Importer' },
      ]} />
      <PageHeader
        title="Importer des donnees"
        subtitle="Retro Planning"
        actions={
          <Button variant="ghost" onClick={() => navigate('/retro-planning')}>
            <ArrowLeft size={16} /> Retour
          </Button>
        }
      />

      <Stack gap={6}>
        <Stepper steps={STEPS} activeStep={STEP_INDEX[step]} />

        {/* ===== UPLOAD STEP ===== */}
        {step === 'upload' && (
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Text>
                  Importez des taches (CSV) ou un projet complet (JSON) dans votre retro-planning.
                </Text>

                <Flex gap={3}>
                  <Button variant="outline" size="sm" onClick={downloadCSVTemplate}>
                    <FileSpreadsheet size={14} /> Telecharger template CSV
                  </Button>
                  <Button variant="outline" size="sm" onClick={downloadJSONTemplate}>
                    <FileJson size={14} /> Telecharger template JSON
                  </Button>
                </Flex>

                <Card variant="outlined">
                  <CardContent>
                    <Stack gap={3}>
                      <Text variant="value">Colonnes attendues (CSV)</Text>
                      <Flex gap={2} wrap>
                        {CSV_FIELDS.map(field => (
                          <Badge
                            key={field.csvKey}
                            variant={field.required ? 'error' : 'default'}
                          >
                            {field.csvKey}
                            {field.required && ' *'}
                          </Badge>
                        ))}
                      </Flex>
                      <Muted>Les champs marques * sont obligatoires. Le format JSON accepte un projet complet avec categories et taches.</Muted>
                    </Stack>
                  </CardContent>
                </Card>

                <FileDropzone
                  accept=".csv,.json"
                  onFile={handleFile}
                  hint="Formats acceptes : CSV (taches) ou JSON (projet complet)"
                />
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* ===== PREVIEW STEP ===== */}
        {step === 'preview' && fileType === 'csv' && (
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Flex justify="between" align="center">
                  <Text><Strong>{preview.length}</Strong> tache(s) detectee(s)</Text>
                  <Badge variant="info">CSV</Badge>
                </Flex>

                <div>
                  <Caption>Projet cible</Caption>
                  {projectOptions.length > 0 ? (
                    <Select
                      value={targetProjectId}
                      onChange={e => setTargetProjectId(e.target.value)}
                      options={[
                        { value: '', label: '-- Selectionner un projet --' },
                        ...projectOptions,
                      ]}
                    />
                  ) : (
                    <Alert variant="warning">
                      Aucun projet existant. Creez d'abord un projet depuis le retro-planning,
                      ou utilisez un fichier JSON pour importer un projet complet.
                    </Alert>
                  )}
                </div>

                <div className="overflow-x-auto max-h-[400px] overflow-y-auto border rounded-lg">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>#</TableHeader>
                        <TableHeader>Categorie</TableHeader>
                        <TableHeader>Titre</TableHeader>
                        <TableHeader>Responsable</TableHeader>
                        <TableHeader>Dates</TableHeader>
                        <TableHeader>Priorite</TableHeader>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {preview.slice(0, 50).map((row, i) => (
                        <TableRow key={i}>
                          <TableCell><Muted>{row._lineNumber}</Muted></TableCell>
                          <TableCell>{row.categoryName || '-'}</TableCell>
                          <TableCell>
                            {row.title ? (
                              <Strong>{row.title}</Strong>
                            ) : (
                              <span className="text-red-500">Titre manquant</span>
                            )}
                          </TableCell>
                          <TableCell>{row.lead || '-'}</TableCell>
                          <TableCell><Muted>{row.startDate || '-'} → {row.endDate || '-'}</Muted></TableCell>
                          <TableCell>{row.priority || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {preview.length > 50 && (
                  <Muted>... et {preview.length - 50} ligne(s) supplementaire(s)</Muted>
                )}

                <Flex gap={3} justify="end">
                  <Button variant="outline" onClick={reset}>Annuler</Button>
                  <Button
                    onClick={handleImport}
                    disabled={!targetProjectId}
                  >
                    <Upload size={16} /> Importer {preview.length} tache(s)
                  </Button>
                </Flex>
              </Stack>
            </CardContent>
          </Card>
        )}

        {step === 'preview' && fileType === 'json' && jsonData && (
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Flex justify="between" align="center">
                  <Text>Projet : <Strong>{jsonData.name || 'Sans nom'}</Strong></Text>
                  <Badge variant="info">JSON</Badge>
                </Flex>

                {jsonData.description && <Muted>{jsonData.description}</Muted>}

                <div className="overflow-x-auto max-h-[400px] overflow-y-auto border rounded-lg">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>Categorie</TableHeader>
                        <TableHeader>Tache</TableHeader>
                        <TableHeader>Responsable</TableHeader>
                        <TableHeader>Dates</TableHeader>
                        <TableHeader>Priorite</TableHeader>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(jsonData.categories || []).flatMap((cat, ci) =>
                        (cat.tasks || []).map((task, ti) => (
                          <TableRow key={`${ci}-${ti}`}>
                            <TableCell>
                              <Badge style={{ backgroundColor: cat.color || '#6B7280', color: 'white' }}>
                                {cat.name}
                              </Badge>
                            </TableCell>
                            <TableCell><Strong>{task.title}</Strong></TableCell>
                            <TableCell>{task.lead || '-'}</TableCell>
                            <TableCell><Muted>{task.startDate || '-'} → {task.endDate || '-'}</Muted></TableCell>
                            <TableCell>{task.priority || '-'}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                <Flex gap={3} justify="end">
                  <Button variant="outline" onClick={reset}>Annuler</Button>
                  <Button onClick={handleImport}>
                    <Upload size={16} /> Creer le projet
                  </Button>
                </Flex>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* ===== RESULTS STEP ===== */}
        {step === 'results' && result && (
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Alert variant={result.success ? 'success' : 'error'}>
                  {result.message}
                </Alert>

                {result.rejected && (
                  <Stack gap={2}>
                    <Text><Strong>Lignes rejetees :</Strong></Text>
                    {result.rejected.map((r, i) => (
                      <Muted key={i}>Ligne {r.line}: {r.reason}</Muted>
                    ))}
                  </Stack>
                )}

                <Flex gap={3} justify="end">
                  <Button variant="outline" onClick={reset}>Nouvel import</Button>
                  <Button onClick={() => navigate('/retro-planning')}>
                    Retour au planning
                  </Button>
                </Flex>
              </Stack>
            </CardContent>
          </Card>
        )}

        {step === 'results' && !result && (
          <EmptyState title="Aucun resultat" />
        )}
      </Stack>
    </Page>
  );
}
