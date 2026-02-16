import React from 'react';
import {
  Upload, FileText, CheckCircle, X,
  Users, DollarSign, Download, ArrowLeft, UserX, Search, Check, Calendar,
} from 'lucide-react';
import {
  Page, PageHeader,
  Stack, Flex, ContentGrid,
  Button, Badge, Alert,
  Card, CardHeader, CardTitle, CardContent,
  DataTable, ProgressBar,
  LoadingSpinner,
  Muted, Strong, Text, Divider, EntityLink, Checkbox,
} from '../../components/ui';
import useImportPayments, { IMPORT_TYPES, formatCurrency } from './useImportPayments';
import StudentSearchField from './StudentSearchField';

function ConfidenceBadge({ confidence }) {
  const variants = {
    high: { variant: 'success', label: 'Certain' },
    medium: { variant: 'warning', label: 'Probable' },
    low: { variant: 'error', label: 'Incertain' },
    uncertain: { variant: 'default', label: 'A verifier' },
    none: { variant: 'default', label: 'Non trouve' },
    manual: { variant: 'info', label: 'Manuel' },
  };
  const config = variants[confidence] || variants.none;
  return <Badge variant={config.variant} size="sm">{config.label}</Badge>;
}

// Column definitions
const ICON_MAP = { blue: Users, green: DollarSign, purple: Calendar };

function makeStudentNameColumn() {
  return {
    key: 'studentName',
    label: 'Etudiant CSV',
    render: (value, row) => (
      <Stack gap={0}>
        <Strong>{value}</Strong>
        {row.matchedStudent && (
          <Muted className="text-xs">
            → <EntityLink type="student" id={row.studentId} label={`${row.matchedStudent.firstName} ${row.matchedStudent.lastName}`} variant="subtle" />
          </Muted>
        )}
      </Stack>
    ),
  };
}

const matchColumn = {
  key: 'matchConfidence', label: 'Match', align: 'center',
  render: (value) => <ConfidenceBadge confidence={value} />,
};

const COLUMNS = {
  balances: [
    makeStudentNameColumn(),
    { key: 'promotion', label: 'Promotion' },
    { key: 'totalDue', label: 'Scolarite', align: 'right', render: (value) => formatCurrency(value) },
    { key: 'totalPaid', label: 'Paye', align: 'right', render: (value) => <Strong className="text-emerald-600">{formatCurrency(value)}</Strong> },
    { key: 'balance', label: 'Reste', align: 'right', render: (value) => value > 0 ? <Strong className="text-red-600">{formatCurrency(value)}</Strong> : <Strong className="text-emerald-600">Solde</Strong> },
    matchColumn,
  ],
  payments: [
    makeStudentNameColumn(),
    { key: 'date', label: 'Date', render: (value) => new Date(value).toLocaleDateString('fr-FR') },
    { key: 'amount', label: 'Montant', align: 'right', render: (value) => <Strong className="text-emerald-600">+{formatCurrency(value)}</Strong> },
    { key: 'method', label: 'Mode' },
    { key: 'reference', label: 'Reference' },
    matchColumn,
  ],
  schedule: [
    makeStudentNameColumn(),
    { key: 'dueDate', label: 'Echeance', render: (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '-' },
    { key: 'amount', label: 'Montant', align: 'right', render: (value) => <Strong className="text-purple-600">{formatCurrency(value)}</Strong> },
    { key: 'installmentNumber', label: 'N° Echeance', align: 'center' },
    { key: 'academicYear', label: 'Annee' },
    matchColumn,
  ],
};

export default function ImportPaymentsPage() {
  const data = useImportPayments();
  const {
    step, file, selectedImportType, csvType,
    parseResult, manualMatches, importProgress, importResult,
    error, isDragging, forceOverwrite, setForceOverwrite,
    combinedMatched, remainingUnmatched, effectiveSummary,
    students, pageConfig,
    navigate, handleSelectType, handleDownloadTemplate,
    handleDrop, handleDragEnter, handleDragLeave, handleFileInput,
    handleManualMatch, handleRemoveManualMatch,
    handleImport, handleReset,
  } = data;

  return (
    <Page>
      <PageHeader
        title={pageConfig.title}
        subtitle={pageConfig.subtitle}
        backAction={pageConfig.backAction}
      />

      {/* Type Selection */}
      {step === 'select-type' && (
        <Stack gap={6}>
          <Text className="text-[var(--text-secondary)]">
            Choisissez le type d'import que vous souhaitez effectuer:
          </Text>
          <ContentGrid columns={3} gap={4}>
            {Object.entries(IMPORT_TYPES).map(([type, config]) => {
              const Icon = ICON_MAP[config.color] || Users;
              const colorMap = {
                blue: { bg: 'bg-blue-50', border: 'border-blue-200', iconBg: 'bg-blue-100', iconColor: 'text-blue-600', titleColor: 'text-blue-900', hoverBg: 'hover:bg-blue-100/50' },
                green: { bg: 'bg-emerald-50', border: 'border-emerald-200', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', titleColor: 'text-emerald-900', hoverBg: 'hover:bg-emerald-100/50' },
                purple: { bg: 'bg-purple-50', border: 'border-purple-200', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', titleColor: 'text-purple-900', hoverBg: 'hover:bg-purple-100/50' },
              };
              const colors = colorMap[config.color] || colorMap.blue;
              return (
                <Card key={type} className={`${colors.border} ${colors.bg} cursor-pointer transition-all ${colors.hoverBg} hover:shadow-md`} onClick={() => handleSelectType(type)}>
                  <CardContent className="py-6">
                    <Stack gap={4}>
                      <Flex gap={3} align="start">
                        <div className={`w-12 h-12 rounded-lg ${colors.iconBg} flex items-center justify-center shrink-0`}>
                          <Icon size={24} className={colors.iconColor} />
                        </div>
                        <div className="flex-1">
                          <Strong className={colors.titleColor}>{config.label}</Strong>
                          <Muted className="text-sm">{config.description}</Muted>
                        </div>
                      </Flex>
                      <Divider />
                      <div>
                        <Muted className="text-xs font-medium mb-1">Colonnes attendues:</Muted>
                        <Muted className="text-xs font-mono">{config.columns}</Muted>
                      </div>
                      <Button variant="ghost" size="sm" icon={Download} onClick={(e) => { e.stopPropagation(); handleDownloadTemplate(type); }} className="w-full">
                        Telecharger modele
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              );
            })}
          </ContentGrid>
        </Stack>
      )}

      {/* Upload Step */}
      {step === 'upload' && selectedImportType && (
        <Stack gap={6}>
          {(() => {
            const config = IMPORT_TYPES[selectedImportType];
            const Icon = ICON_MAP[config.color] || Users;
            const colorMap = {
              blue: { bg: 'bg-blue-50', border: 'border-blue-200', iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
              green: { bg: 'bg-emerald-50', border: 'border-emerald-200', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600' },
              purple: { bg: 'bg-purple-50', border: 'border-purple-200', iconBg: 'bg-purple-100', iconColor: 'text-purple-600' },
            };
            const colors = colorMap[config.color] || colorMap.blue;
            return (
              <Card className={`${colors.border} ${colors.bg}`}>
                <CardContent className="py-4">
                  <Flex gap={4} align="center" justify="between">
                    <Flex gap={3} align="center">
                      <div className={`w-10 h-10 rounded-lg ${colors.iconBg} flex items-center justify-center shrink-0`}>
                        <Icon size={20} className={colors.iconColor} />
                      </div>
                      <div>
                        <Strong>{config.label}</Strong>
                        <Muted className="text-xs font-mono">{config.columns}</Muted>
                      </div>
                    </Flex>
                    <Flex gap={2}>
                      <Button variant="ghost" size="sm" icon={Download} onClick={() => handleDownloadTemplate(selectedImportType)}>Modele CSV</Button>
                      <Button variant="ghost" size="sm" onClick={() => navigate('/finance/import')}>Changer</Button>
                    </Flex>
                  </Flex>
                </CardContent>
              </Card>
            );
          })()}

          <Card>
            <CardContent className="p-0">
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                className={`border-2 border-dashed rounded-xl p-16 text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5 scale-[1.01]'
                    : 'border-[var(--border-default)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]'
                }`}
                onClick={() => document.getElementById('csv-file-input').click()}
              >
                <input id="csv-file-input" type="file" accept=".csv,text/csv" onChange={handleFileInput} className="hidden" />
                <Stack gap={4} align="center">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-colors ${isDragging ? 'bg-[var(--accent-primary)]/20' : 'bg-[var(--bg-surface)]'}`}>
                    <Upload size={32} className={isDragging ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'} />
                  </div>
                  <div>
                    <Strong className="text-lg text-[var(--text-primary)]">
                      {isDragging ? 'Relacher pour importer' : 'Deposez votre fichier CSV ici'}
                    </Strong>
                    <Muted className="text-base">{isDragging ? 'Fichier detecte' : 'ou cliquez pour parcourir'}</Muted>
                  </div>
                </Stack>
              </div>
            </CardContent>
          </Card>

          {error && <Alert variant="error" title="Erreur">{error}</Alert>}
        </Stack>
      )}

      {/* Parsing Step */}
      {step === 'parsing' && (
        <Card>
          <CardContent>
            <Stack gap={6} className="py-16" align="center">
              <LoadingSpinner size="lg" />
              <Stack gap={2} align="center">
                <Strong className="text-xl">Analyse du fichier en cours...</Strong>
                {file && (
                  <Flex gap={2} align="center">
                    <FileText size={18} className="text-[var(--text-muted)]" />
                    <Muted className="text-base">{file.name}</Muted>
                  </Flex>
                )}
                <Muted>Lecture et correspondance des etudiants</Muted>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Preview Step */}
      {step === 'preview' && parseResult && effectiveSummary && (
        <Stack gap={6}>
          <ContentGrid columns={4} gap={4}>
            <Card className="text-center">
              <CardContent className="py-4">
                <Strong className="text-3xl text-[var(--text-primary)]">{effectiveSummary.total}</Strong>
                <Muted>Lignes lues</Muted>
              </CardContent>
            </Card>
            <Card className="text-center border-emerald-200">
              <CardContent className="py-4">
                <Strong className="text-3xl text-emerald-600">{effectiveSummary.matched}</Strong>
                <Muted>Etudiants trouves</Muted>
              </CardContent>
            </Card>
            <Card className="text-center border-amber-200">
              <CardContent className="py-4">
                <Strong className="text-3xl text-amber-600">{effectiveSummary.unmatched}</Strong>
                <Muted>Non trouves</Muted>
              </CardContent>
            </Card>
            <Card className="text-center border-red-200">
              <CardContent className="py-4">
                <Strong className="text-3xl text-red-600">{effectiveSummary.errors}</Strong>
                <Muted>Erreurs</Muted>
              </CardContent>
            </Card>
          </ContentGrid>

          {parseResult.errors.length > 0 && (
            <Alert variant="error" title="Erreurs bloquantes">
              <ul className="list-disc list-inside">
                {parseResult.errors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </Alert>
          )}

          {parseResult.warnings.length > 0 && (
            <Alert variant="warning" title="Avertissements">
              <ul className="list-disc list-inside">
                {parseResult.warnings.map((warn, i) => <li key={i}>{warn}</li>)}
              </ul>
            </Alert>
          )}

          {combinedMatched.length > 0 && (
            <Card>
              <CardHeader>
                <Flex justify="between" align="center">
                  <CardTitle>Apercu des donnees a importer</CardTitle>
                  <Flex gap={2}>
                    {Object.keys(manualMatches).length > 0 && <Badge variant="info">{Object.keys(manualMatches).length} manuels</Badge>}
                    <Badge variant="success">{combinedMatched.length} lignes</Badge>
                  </Flex>
                </Flex>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={COLUMNS[csvType] || COLUMNS.payments}
                  data={combinedMatched.slice(0, 100)}
                  pageSize={20}
                  emptyMessage="Aucune donnee"
                />
                {combinedMatched.length > 100 && (
                  <Muted className="text-center mt-4 block">... et {combinedMatched.length - 100} autres lignes</Muted>
                )}
              </CardContent>
            </Card>
          )}

          {/* Unmatched students */}
          {parseResult.unmatched.length > 0 && (
            <Card>
              <CardHeader className="bg-amber-50 border-b border-amber-100">
                <Flex gap={3} align="center">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                    <UserX size={16} className="text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <CardTitle>Etudiants non trouves</CardTitle>
                    <Muted className="text-sm">
                      {remainingUnmatched.length > 0
                        ? `${remainingUnmatched.length} lignes sans correspondance - utilisez la recherche pour les associer manuellement`
                        : 'Toutes les lignes ont ete associees!'}
                    </Muted>
                  </div>
                </Flex>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[var(--border-subtle)]">
                  {parseResult.unmatched.map((item, originalIndex) => {
                    const isMatched = manualMatches[originalIndex];
                    return (
                      <div key={originalIndex} className={`px-4 py-3 transition-colors ${isMatched ? 'bg-emerald-50' : 'hover:bg-[var(--bg-surface)]'}`}>
                        <Flex gap={4} align="center">
                          <div className="w-64 shrink-0">
                            <Flex gap={3} align="center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isMatched ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                                {isMatched ? <Check size={14} className="text-emerald-600" /> : <Search size={14} className="text-gray-400" />}
                              </div>
                              <div className="min-w-0">
                                <Strong className="block truncate">{item.studentName}</Strong>
                                {isMatched && (
                                  <Muted className="text-xs text-emerald-600">
                                    → {isMatched.matchedStudent.firstName} {isMatched.matchedStudent.lastName}
                                  </Muted>
                                )}
                              </div>
                            </Flex>
                          </div>
                          <div className="flex-1">
                            {isMatched ? (
                              <Flex gap={2} align="center" justify="end">
                                <Badge variant="success" size="sm">Associe</Badge>
                                <Button variant="ghost" size="xs" onClick={() => handleRemoveManualMatch(originalIndex)} className="text-gray-400 hover:text-red-500">
                                  <X size={14} />
                                </Button>
                              </Flex>
                            ) : (
                              <StudentSearchField
                                students={students}
                                onSelect={(student) => handleManualMatch(item, originalIndex, student)}
                                placeholder="Rechercher l'etudiant correspondant..."
                              />
                            )}
                          </div>
                        </Flex>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <Card className="sticky bottom-4 shadow-lg">
            <CardContent className="py-4">
              <Flex justify="between" align="center">
                <Button variant="ghost" onClick={handleReset} icon={ArrowLeft}>Changer de type</Button>
                <Flex gap={4} align="center">
                  {csvType === 'payments' && (
                    <Checkbox checked={forceOverwrite} onChange={(val) => setForceOverwrite(val)} label="Ecraser les doublons existants" />
                  )}
                  <Button variant="secondary" onClick={() => navigate('/finance')}>Annuler</Button>
                  <Button variant="primary-solid" onClick={handleImport} disabled={!effectiveSummary.canImport} icon={Upload}>
                    Importer {effectiveSummary.matched} {csvType === 'balances' ? 'soldes' : csvType === 'schedule' ? 'echeances' : 'paiements'}
                  </Button>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Stack>
      )}

      {/* Importing Step */}
      {step === 'importing' && (
        <Card>
          <CardContent>
            <Stack gap={8} className="py-16" align="center">
              <LoadingSpinner size="lg" />
              <Stack gap={2} align="center">
                <Strong className="text-xl">Import en cours...</Strong>
                <Muted>Veuillez patienter</Muted>
              </Stack>
              <div className="w-full max-w-md">
                <ProgressBar value={importProgress} max={100} color="primary" />
              </div>
              <Muted className="text-lg">{importProgress}% complete</Muted>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Complete Step */}
      {step === 'complete' && importResult && (
        <Card>
          <CardContent>
            <Stack gap={8} className="py-16" align="center">
              <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle size={40} className="text-emerald-600" />
              </div>
              <Stack gap={2} align="center">
                <Strong className="text-2xl text-emerald-600">Import termine!</Strong>
                <Muted className="text-lg">
                  {importResult.imported} {csvType === 'balances' ? 'soldes mis a jour' : csvType === 'schedule' ? 'echeances creees' : 'paiements importes'}
                  {importResult.updated > 0 && `, ${importResult.updated} mis a jour`}
                  {importResult.skipped > 0 && `, ${importResult.skipped} doublons ignores`}
                  {importResult.failed > 0 && `, ${importResult.failed} echecs`}
                </Muted>
              </Stack>
              <Flex gap={4}>
                <Button variant="secondary" onClick={handleReset} icon={Upload}>Nouvel import</Button>
                <Button variant="primary-solid" onClick={() => navigate(csvType === 'schedule' ? '/finance/schedule' : '/finance')}>
                  {csvType === 'schedule' ? 'Voir echeancier' : 'Retour a Finance'}
                </Button>
              </Flex>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Page>
  );
}
