import React from 'react';
import {
  Upload, Download, CheckCircle, AlertCircle, FileText, Info, X, XCircle, ClipboardCheck,
} from 'lucide-react';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Inline, Grid, Divider, Center,
  FormField, Input, Select, Checkbox, ChipInput,
  Button, IconButton, Label,
  Alert,
  Table, TableHead, TableBody, TableRow, TableHeader, TableCell,
  Badge,
  LoadingSpinner,
  SectionHeader,
  Text, Caption, Small, Strong, Code,
  Toast,
} from '../../components/ui';
import { ENTITIES } from './dataImportParsers';
import useDataImport from './useDataImport';

export default function DataImport() {
  const {
    activeTab, importing, result, setResult,
    promotions, selectedPromotionId, setSelectedPromotionId,
    previewData, setPreviewData,
    createNewPromo, setCreateNewPromo,
    newPromoData, setNewPromoData,
    cursuses,
    showGradeForm, gradeFormData, setGradeFormData,
    currentEntity,
    toastProps,
    handleTabChange,
    downloadTemplate, exportData,
    handleImport,
    executeInscriptionImport,
    executeEpitechGradeImport,
    cancelGradeForm,
  } = useDataImport();

  const entityButtons = Object.entries(ENTITIES).map(([key, entity]) => {
    const Icon = entity.icon;
    return (
      <Button
        key={key}
        variant={activeTab === key ? 'primary-solid' : 'ghost'}
        icon={Icon}
        onClick={() => handleTabChange(key)}
        className="w-full justify-start"
      >
        {entity.label}
      </Button>
    );
  });

  return (
    <Page>
      <PageHeader
        title="Import / Export de Donnees"
        subtitle="Importez des donnees en masse depuis vos anciens systemes ou exportez vos donnees actuelles"
      />

      <Alert variant="info" title="Format CSV requis">
        Telechargez d'abord le template CSV pour voir le format exact attendu.
        Assurez-vous que vos donnees respectent les colonnes requises.
      </Alert>

      <Grid columns={4} gap={6}>
        {/* Sidebar */}
        <Card className="h-fit">
          <CardContent>
            <SectionHeader title="Type de donnees" />
            <Stack gap={1}>{entityButtons}</Stack>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Stack gap={6} className="lg:col-span-3">
          {/* Actions Card */}
          <Card>
            <CardContent>
              <Inline gap={2} className="mb-4">
                {React.createElement(currentEntity.icon, { size: 14, strokeWidth: 1.5, className: 'text-primary-500' })}
                <CardTitle>{currentEntity.label}</CardTitle>
              </Inline>

              <Grid columns={2} gap={4}>
                <Stack gap={3} className="py-4 border-r border-gray-100 pr-4 text-center">
                  <Center><Upload size={24} strokeWidth={1.5} className="text-gray-400" /></Center>
                  <Stack gap={1}>
                    <CardTitle className="text-center">Importer des donnees</CardTitle>
                    <Text variant="body" muted>Importez un fichier CSV avec vos donnees</Text>
                  </Stack>
                  <Center>
                    <Label className="cursor-pointer">
                      <Button variant="primary" icon={Upload} disabled={importing}>Choisir un fichier</Button>
                      <input type="file" accept=".csv" onChange={handleImport} className="hidden" disabled={importing} />
                    </Label>
                  </Center>
                </Stack>

                <Stack gap={3} className="py-4 text-center">
                  <Center><Download size={24} strokeWidth={1.5} className="text-gray-400" /></Center>
                  <Stack gap={1}>
                    <CardTitle className="text-center">Exporter les donnees</CardTitle>
                    <Text variant="body" muted>Exportez les donnees actuelles en CSV</Text>
                  </Stack>
                  <Center>
                    <Button variant="primary" icon={Download} onClick={exportData}>Exporter</Button>
                  </Center>
                </Stack>
              </Grid>

              <Divider className="my-4" />
              <Center>
                <Button variant="secondary" icon={FileText} onClick={downloadTemplate}>
                  Telecharger le template CSV
                </Button>
              </Center>
            </CardContent>
          </Card>

          {/* Import Progress */}
          {importing && (
            <Card>
              <CardContent>
                <Center className="py-4">
                  <Inline gap={3}>
                    <LoadingSpinner size="md" />
                    <Text variant="body">Import en cours...</Text>
                  </Inline>
                </Center>
              </CardContent>
            </Card>
          )}

          {/* Import Result */}
          {result && <ImportResult result={result} onClose={() => setResult(null)} />}

          {/* Epitech Grade Note */}
          {activeTab === 'grades' && currentEntity.description && (
            <Alert variant="success" title="Import Simplifie" icon={Info}>
              {currentEntity.description}
            </Alert>
          )}

          {/* Epitech Grade Inline Form */}
          {showGradeForm && (
            <EpitechGradeForm
              gradeFormData={gradeFormData}
              setGradeFormData={setGradeFormData}
              importing={importing}
              onSubmit={executeEpitechGradeImport}
              onCancel={cancelGradeForm}
            />
          )}

          {/* Inscription Tab */}
          {activeTab === 'inscription' && (
            <InscriptionPanel
              currentEntity={currentEntity}
              promotions={promotions}
              selectedPromotionId={selectedPromotionId}
              setSelectedPromotionId={setSelectedPromotionId}
              createNewPromo={createNewPromo}
              setCreateNewPromo={setCreateNewPromo}
              newPromoData={newPromoData}
              setNewPromoData={setNewPromoData}
              cursuses={cursuses}
              previewData={previewData}
              setPreviewData={setPreviewData}
              importing={importing}
              onImport={executeInscriptionImport}
            />
          )}

          {/* Field Reference */}
          <Card>
            <CardContent>
              <CardTitle className="mb-4">Colonnes requises pour {currentEntity.label}</CardTitle>
              <Grid columns={2} gap={3}>
                {currentEntity.fields.map(field => (
                  <Flex key={field.key} align="start" gap={2} className="py-2 border-b border-gray-100 last:border-b-0">
                    <Badge variant={field.required ? 'error' : 'default'} className="flex-shrink-0">
                      {field.required ? 'Requis' : 'Optionnel'}
                    </Badge>
                    <Stack gap={0}>
                      <Code>{field.key}</Code>
                      <Small>{field.label}</Small>
                    </Stack>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </Grid>

      <Toast {...toastProps} />
    </Page>
  );
}

// --- Sub-components ---

function ImportResult({ result, onClose }) {
  return (
    <Card className={result.success ? 'bg-emerald-50/50' : 'bg-red-50/50'}>
      <CardContent>
        <Flex align="start" gap={3}>
          {result.success ? (
            <CheckCircle className="text-emerald-600 flex-shrink-0" size={16} strokeWidth={1.5} />
          ) : (
            <AlertCircle className="text-red-600 flex-shrink-0" size={16} strokeWidth={1.5} />
          )}
          <Stack gap={2} className="flex-1">
            <Strong className={result.success ? 'text-emerald-900' : 'text-red-900'}>
              {result.message}
            </Strong>

            {result.imported > 0 && (
              <Inline gap={2}>
                <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                <Text variant="body">{result.imported} enregistrement(s) importe(s) avec succes</Text>
              </Inline>
            )}

            {result.skipped && result.skipped.length > 0 && (
              <Stack gap={2} className="mt-2">
                <Inline gap={2}>
                  <Info size={14} strokeWidth={1.5} />
                  <Text variant="value" className="text-amber-900">{result.skipped.length} doublon(s) ignore(s)</Text>
                </Inline>
                <Card className="max-h-40 overflow-y-auto">
                  <CardContent>
                    <Stack gap={1}>
                      {result.skipped.map((skip, i) => (
                        <Text key={i} variant="body" className="text-amber-800">- {skip.student} - {skip.reason}</Text>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
            )}

            {result.rejected && result.rejected.length > 0 && (
              <Stack gap={2} className="mt-2">
                <Inline gap={2}>
                  <XCircle size={14} strokeWidth={1.5} />
                  <Text variant="value" className="text-red-900">{result.rejected.length} ligne(s) rejetee(s)</Text>
                </Inline>
                <Table className="max-h-80 overflow-y-auto">
                  <TableHead>
                    <TableRow>
                      <TableHeader>Ligne</TableHeader>
                      <TableHeader>Donnees</TableHeader>
                      <TableHeader>Motif(s) du rejet</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {result.rejected.map((rejected, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-red-900 whitespace-nowrap">{rejected.line}</TableCell>
                        <TableCell>
                          <Caption className="max-w-md truncate block">
                            {Object.entries(rejected.data).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                          </Caption>
                        </TableCell>
                        <TableCell className="text-red-700">
                          <Stack gap={1}>
                            {rejected.errors.map((err, j) => (
                              <Text key={j} variant="body">- {err}</Text>
                            ))}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Stack>
            )}
          </Stack>
          <IconButton icon={X} variant="ghost" onClick={onClose} />
        </Flex>
      </CardContent>
    </Card>
  );
}

function EpitechGradeForm({ gradeFormData, setGradeFormData, importing, onSubmit, onCancel }) {
  return (
    <Card>
      <CardContent>
        <CardTitle className="mb-3">Configuration de l'import Epitech Tesseract</CardTitle>
        <Grid columns={2} gap={4}>
          <FormField label="ID du module" required>
            <Input
              type="text"
              value={gradeFormData.moduleId}
              onChange={(e) => setGradeFormData(prev => ({ ...prev, moduleId: e.target.value }))}
              placeholder="ex: G-CPE-101"
            />
          </FormField>
          <FormField label="Nom du module">
            <Input
              type="text"
              value={gradeFormData.moduleName}
              onChange={(e) => setGradeFormData(prev => ({ ...prev, moduleName: e.target.value }))}
              placeholder="ex: C Programming"
            />
          </FormField>
          <FormField label="ID de la promotion" required>
            <Input
              type="text"
              value={gradeFormData.promotionId}
              onChange={(e) => setGradeFormData(prev => ({ ...prev, promotionId: e.target.value }))}
              placeholder="ex: BACHELOR_ABJ_2023"
            />
          </FormField>
          <FormField label="Annee academique">
            <Input
              type="text"
              value={gradeFormData.academicYear}
              onChange={(e) => setGradeFormData(prev => ({ ...prev, academicYear: e.target.value }))}
              placeholder="ex: 2024-2025"
            />
          </FormField>
        </Grid>
        <Flex gap={3} className="mt-4">
          <Button
            variant="primary" icon={Upload} loading={importing}
            disabled={importing || !gradeFormData.moduleId || !gradeFormData.promotionId}
            onClick={onSubmit}
          >
            Importer les notes
          </Button>
          <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        </Flex>
      </CardContent>
    </Card>
  );
}

function InscriptionPanel({
  currentEntity, promotions, selectedPromotionId, setSelectedPromotionId,
  createNewPromo, setCreateNewPromo, newPromoData, setNewPromoData, cursuses,
  previewData, setPreviewData, importing, onImport,
}) {
  const promotionOptions = [
    { value: '', label: 'Selectionner une promotion...' },
    ...promotions.map(p => ({ value: p._id, label: `${p.name || p.code}${p.year ? ` (${p.year})` : ''}` })),
  ];

  const cursusOptions = [
    { value: '', label: 'Selectionner...' },
    ...cursuses.map(c => ({ value: c._id, label: `${c.name}${c.code ? ` (${c.code})` : ''}` })),
  ];

  return (
    <>
      <Alert variant="info" title="Import Inscription Fillout" icon={ClipboardCheck}>
        {currentEntity.description} Detecte automatiquement les colonnes Fillout et mappe vers le modele etudiant.
        Les noms des responsables combines sont automatiquement separes en nom/prenom.
      </Alert>

      <Card>
        <CardContent>
          <CardTitle className="mb-3">Configuration de l'import</CardTitle>
          <Inline gap={4} className="mb-4">
            <Checkbox label="Promotion existante" checked={!createNewPromo} onChange={() => setCreateNewPromo(false)} />
            <Checkbox label="Creer une nouvelle promotion" checked={createNewPromo} onChange={() => setCreateNewPromo(true)} />
          </Inline>

          {!createNewPromo ? (
            <FormField label="Promotion de destination" required className="max-w-md">
              <Select
                fullWidth
                value={selectedPromotionId}
                onChange={(val) => setSelectedPromotionId(val)}
                options={promotionOptions}
              />
              <Small muted className="mt-1">Les nouveaux etudiants seront assignes a cette promotion</Small>
            </FormField>
          ) : (
            <Card>
              <CardContent>
                <Grid columns={4} gap={4}>
                  <FormField label="Nom" required>
                    <Input
                      type="text"
                      value={newPromoData.name}
                      onChange={e => setNewPromoData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="ex: PGE Abidjan 2026"
                    />
                  </FormField>
                  <FormField label="Cursus" required>
                    <Select
                      fullWidth
                      value={newPromoData.cursusId}
                      onChange={(val) => setNewPromoData(prev => ({ ...prev, cursusId: val }))}
                      options={cursusOptions}
                    />
                  </FormField>
                  <FormField label="Annee" required>
                    <Input
                      type="number"
                      value={newPromoData.year}
                      onChange={e => setNewPromoData(prev => ({ ...prev, year: parseInt(e.target.value) || new Date().getFullYear() }))}
                      min="2020" max="2030"
                    />
                  </FormField>
                  <FormField label="Ville">
                    <ChipInput
                      singleValue dataType="city"
                      value={newPromoData.city ? [newPromoData.city] : []}
                      onChange={(val) => setNewPromoData(prev => ({ ...prev, city: val }))}
                      placeholder="Selectionner une ville..."
                    />
                  </FormField>
                </Grid>
                <Text variant="small" className="text-violet-700 mt-3">
                  La promotion sera creee automatiquement lors de l'import.
                  {newPromoData.cursusId && (
                    <> Code genere : <Code>
                      {cursuses.find(c => c._id === newPromoData.cursusId)?.code || 'CURSUS'}_{newPromoData.city?.substring(0,3).toUpperCase()}_{newPromoData.year}
                    </Code></>
                  )}
                </Text>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Preview table */}
      {previewData && (
        <Card>
          <CardHeader>
            <Flex justify="between" align="center">
              <Inline gap={2}>
                <CardTitle>Apercu : {previewData.persons.length} personne(s) detectee(s)</CardTitle>
                {previewData.rejected.length > 0 && (
                  <Badge variant="error">{previewData.rejected.length} rejetee(s)</Badge>
                )}
              </Inline>
              <Inline gap={2}>
                <Button variant="secondary" onClick={() => setPreviewData(null)}>Annuler</Button>
                <Button
                  variant="primary"
                  icon={importing ? null : Upload}
                  loading={importing}
                  disabled={importing || (createNewPromo ? !(newPromoData.name && newPromoData.cursusId) : !selectedPromotionId)}
                  onClick={onImport}
                >
                  Importer {previewData.persons.length} personne(s)
                </Button>
              </Inline>
            </Flex>
          </CardHeader>
          <CardContent>
            {!createNewPromo && !selectedPromotionId && (
              <Alert variant="warning" className="mb-4">Veuillez selectionner une promotion avant d'importer.</Alert>
            )}
            {createNewPromo && !(newPromoData.name && newPromoData.cursusId) && (
              <Alert variant="warning" className="mb-4">Veuillez renseigner le nom et le cursus de la nouvelle promotion.</Alert>
            )}
            {previewData.warnings.length > 0 && (
              <Alert variant="warning" className="mb-4">
                {previewData.warnings.map((w, i) => <Text key={i} variant="body" as="p">{w}</Text>)}
              </Alert>
            )}
            <Table className="max-h-96 overflow-y-auto">
              <TableHead>
                <TableRow>
                  <TableHeader>#</TableHeader>
                  <TableHeader>Nom</TableHeader>
                  <TableHeader>Prenom</TableHeader>
                  <TableHeader>Email</TableHeader>
                  <TableHeader>Naissance</TableHeader>
                  <TableHeader>Bac</TableHeader>
                  <TableHeader>Ref. Financier</TableHeader>
                  <TableHeader>Ref. Pedagogique</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {previewData.persons.map((p, i) => (
                  <TableRow key={i}>
                    <TableCell muted>{i + 1}</TableCell>
                    <TableCell className="font-medium">{p.lastName}</TableCell>
                    <TableCell>{p.firstName}</TableCell>
                    <TableCell muted>{p.email}</TableCell>
                    <TableCell muted>{p.birthDate || '-'}</TableCell>
                    <TableCell muted>{p.bac ? `${p.bac.type || ''} ${p.bac.series || ''}`.trim() || '-' : '-'}</TableCell>
                    <TableCell muted>{p.financialGuardian?.name || '-'}</TableCell>
                    <TableCell muted>{p.legalGuardian?.name || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  );
}
