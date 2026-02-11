/**
 * ImportPaymentsModal - Modal for importing payment data from CSV
 *
 * Features:
 * - File upload with drag & drop
 * - Auto-detection of CSV type (balances vs schedule/echeancier)
 * - Preview of parsed data with student matching
 * - Validation and error display
 * - Import confirmation with summary
 * - Balance reconciliation with installments
 *
 * Import Types:
 * 1. Balances - Updates student balances and reconciles with existing installments
 * 2. Schedule (Echeancier) - Creates planned payment installments (NOT actual payments)
 */

import React, { useState, useCallback } from 'react';
import {
  Upload, FileText, CheckCircle, AlertTriangle, AlertCircle, X,
  Users, Calendar, HelpCircle, Download, RefreshCw
} from 'lucide-react';
import {
  Modal, Stack, Flex, ContentGrid,
  Button, Badge, Alert,
  Card, CardHeader, CardTitle, CardContent,
  DataTable, ProgressBar,
  EmptyState, LoadingSpinner,
  Muted, Divider
} from '../../components/ui';
import {
  parseBalanceCSV,
  parseScheduleCSV,
  detectCSVType,
  formatImportSummary
} from '../../utils/paymentCsvParser';

// Import type configuration
const IMPORT_TYPES = {
  balances: {
    label: 'Soldes etudiants',
    description: 'Met a jour les soldes et reconcilie avec les echeances',
    icon: Users,
    color: 'blue',
  },
  schedule: {
    label: 'Echeancier',
    description: 'Importe les echeances planifiees (dates de versements prevus)',
    icon: Calendar,
    color: 'violet',
  },
};

function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

function ConfidenceBadge({ confidence }) {
  const variants = {
    high: { variant: 'success', label: 'Certain' },
    medium: { variant: 'warning', label: 'Probable' },
    low: { variant: 'error', label: 'Incertain' },
    none: { variant: 'default', label: 'Non trouve' },
  };
  const config = variants[confidence] || variants.none;
  return <Badge variant={config.variant} size="sm">{config.label}</Badge>;
}

export default function ImportPaymentsModal({
  isOpen,
  onClose,
  students,
  promotions,
  onImportBalances,
  onImportInstallments,
  onReconcileInstallments,
}) {
  const [step, setStep] = useState('upload'); // 'upload' | 'parsing' | 'preview' | 'importing' | 'complete'
  const [file, setFile] = useState(null);
  const [csvType, setCsvType] = useState(null);
  const [parseResult, setParseResult] = useState(null);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [reconcileOnImport, setReconcileOnImport] = useState(true);

  const handleFileSelect = useCallback(async (selectedFile) => {
    setError(null);
    setFile(selectedFile);
    setStep('parsing'); // Show parsing state immediately

    try {
      const text = await selectedFile.text();

      // Detect CSV type
      const detectedType = detectCSVType(text);
      if (detectedType === 'unknown') {
        setError('Format CSV non reconnu. Verifiez que le fichier contient les colonnes requises.');
        setStep('upload');
        return;
      }

      setCsvType(detectedType);

      // Parse based on type (use setTimeout to allow UI to update)
      await new Promise(resolve => setTimeout(resolve, 100));

      let result;
      if (detectedType === 'balances') {
        result = parseBalanceCSV(text, students, promotions);
      } else {
        // schedule type - parse as installments
        result = parseScheduleCSV(text, students, promotions);
      }

      setParseResult(result);
      setStep('preview');
    } catch (err) {
      setError(`Erreur lors de la lecture du fichier: ${err.message}`);
      setStep('upload');
    }
  }, [students, promotions]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.name.endsWith('.csv') || droppedFile.type === 'text/csv')) {
      handleFileSelect(droppedFile);
    } else {
      setError('Veuillez deposer un fichier CSV');
    }
  }, [handleFileSelect]);

  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    // Only set to false if we're leaving the drop zone entirely
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  }, [handleFileSelect]);

  const handleImport = useCallback(async () => {
    if (!parseResult || parseResult.errors.length > 0) return;

    setStep('importing');
    setImportProgress(0);

    try {
      const { matched } = parseResult;
      let imported = 0;
      let failed = 0;
      let reconciled = 0;

      if (csvType === 'balances') {
        // Import balance updates
        for (let i = 0; i < matched.length; i++) {
          const balance = matched[i];
          try {
            // Update student balance
            await onImportBalances({
              studentId: balance.studentId,
              tuitionTotal: balance.totalDue,
              tuitionPaid: balance.totalPaid,
              scholarshipStatus: balance.scholarshipStatus,
            });
            imported++;

            // Reconcile installments with balance if enabled
            if (reconcileOnImport && onReconcileInstallments) {
              try {
                const reconcileResult = await onReconcileInstallments(
                  balance.studentId,
                  balance.balance, // Remaining balance (negative = debt)
                  true // Create payments for paid installments
                );
                if (reconcileResult?.updated > 0) {
                  reconciled += reconcileResult.updated;
                }
              } catch (reconcileErr) {
              }
            }
          } catch (err) {
            console.error('Failed to import balance:', err);
            failed++;
          }
          setImportProgress(Math.round(((i + 1) / matched.length) * 100));
        }
      } else {
        // Import schedule (echeancier) as installments
        // Group by student to do bulk import
        const studentInstallments = {};
        for (const installment of matched) {
          const sid = installment.studentId;
          if (!studentInstallments[sid]) {
            studentInstallments[sid] = [];
          }
          studentInstallments[sid].push({
            studentId: installment.studentId,
            promotionId: installment.matchedStudent?.promotionId,
            academicYear: installment.academicYear,
            installmentNumber: installment.installmentNumber,
            amount: installment.amount,
            dueDate: installment.dueDate,
            status: 'pending',
            notes: installment.notes || `Import CSV - ${file.name}`,
          });
        }

        // Import in batches
        const studentIds = Object.keys(studentInstallments);
        for (let i = 0; i < studentIds.length; i++) {
          const sid = studentIds[i];
          const installments = studentInstallments[sid];
          try {
            await onImportInstallments(installments);
            imported += installments.length;
          } catch (err) {
            console.error('Failed to import installments:', err);
            failed += installments.length;
          }
          setImportProgress(Math.round(((i + 1) / studentIds.length) * 100));
        }
      }

      setImportResult({ imported, failed, reconciled });
      setStep('complete');
    } catch (err) {
      setError(`Erreur lors de l'import: ${err.message}`);
      setStep('preview');
    }
  }, [parseResult, csvType, file, onImportBalances, onImportInstallments, onReconcileInstallments, reconcileOnImport]);

  const handleClose = useCallback(() => {
    setStep('upload');
    setFile(null);
    setCsvType(null);
    setParseResult(null);
    setImportProgress(0);
    setImportResult(null);
    setError(null);
    setIsDragging(false);
    setReconcileOnImport(true);
    onClose();
  }, [onClose]);

  const summary = parseResult ? formatImportSummary(parseResult, csvType) : null;

  // Balance preview columns
  const balanceColumns = [
    {
      key: 'studentName',
      label: 'Etudiant',
      render: (value, row) => (
        <Stack gap={0}>
          <span className="font-medium">{value}</span>
          {row.matchedStudent && (
            <Muted className="text-xs">
              → {row.matchedStudent.firstName} {row.matchedStudent.lastName}
            </Muted>
          )}
        </Stack>
      ),
    },
    { key: 'promotion', label: 'Promotion' },
    {
      key: 'totalDue',
      label: 'Scolarite',
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'totalPaid',
      label: 'Paye',
      align: 'right',
      render: (value) => <Badge variant="success">{formatCurrency(value)}</Badge>,
    },
    {
      key: 'balance',
      label: 'Reste',
      align: 'right',
      render: (value) => value > 0 ? (
        <Badge variant="error">{formatCurrency(value)}</Badge>
      ) : (
        <Badge variant="success">Solde</Badge>
      ),
    },
    {
      key: 'matchConfidence',
      label: 'Match',
      align: 'center',
      render: (value) => <ConfidenceBadge confidence={value} />,
    },
  ];

  // Schedule (echeancier) preview columns
  const scheduleColumns = [
    {
      key: 'studentName',
      label: 'Etudiant',
      render: (value, row) => (
        <Stack gap={0}>
          <span className="font-medium">{value}</span>
          {row.matchedStudent && (
            <Muted className="text-xs">
              → {row.matchedStudent.firstName} {row.matchedStudent.lastName}
            </Muted>
          )}
        </Stack>
      ),
    },
    {
      key: 'academicYear',
      label: 'Annee',
      render: (value) => value || '-',
    },
    {
      key: 'installmentNumber',
      label: 'Echeance',
      align: 'center',
      render: (value) => <Badge>#{value}</Badge>,
    },
    {
      key: 'dueDate',
      label: 'Echeance',
      render: (value) => {
        const date = new Date(value);
        const isPast = date < new Date();
        return (
          <span className={isPast ? 'text-red-600' : ''}>
            {date.toLocaleDateString('fr-FR')}
          </span>
        );
      },
    },
    {
      key: 'amount',
      label: 'Montant',
      align: 'right',
      render: (value) => <Badge variant="default">{formatCurrency(value)}</Badge>,
    },
    {
      key: 'matchConfidence',
      label: 'Match',
      align: 'center',
      render: (value) => <ConfidenceBadge confidence={value} />,
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Importer des donnees financieres"
      subtitle={csvType ? IMPORT_TYPES[csvType].label : 'Chargez un fichier CSV'}
      size={step === 'preview' ? 'xl' : 'lg'}
    >
      {/* Upload Step */}
      {step === 'upload' && (
        <Stack gap={6}>
          {/* Info about formats */}
          <Alert variant="info" title="Formats acceptes">
            <Stack gap={2}>
              <div><strong>Soldes etudiants:</strong> studentName, totalDue, totalPaid, balance</div>
              <div><strong>Echeancier:</strong> studentName, date/dueDate, amount, paymentNumber</div>
            </Stack>
          </Alert>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
              isDragging
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 scale-[1.02]'
                : 'border-[var(--border-default)] hover:border-[var(--accent-primary)]'
            }`}
            onClick={() => document.getElementById('csv-file-input').click()}
          >
            <input
              id="csv-file-input"
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileInput}
              className="hidden"
            />
            <Stack gap={3} align="center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
                isDragging ? 'bg-[var(--accent-primary)]/20' : 'bg-[var(--bg-surface)]'
              }`}>
                <Upload size={24} className={isDragging ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'} />
              </div>
              <div>
                <p className="text-[var(--text-primary)] font-medium">
                  {isDragging ? 'Relacher pour importer' : 'Deposez votre fichier CSV ici'}
                </p>
                <Muted>{isDragging ? 'Fichier detecte' : 'ou cliquez pour parcourir'}</Muted>
              </div>
            </Stack>
          </div>

          {/* Error */}
          {error && (
            <Alert variant="error" title="Erreur">
              {error}
            </Alert>
          )}

          {/* Download template */}
          <Flex justify="center" gap={4}>
            <Button variant="ghost" size="sm" icon={Download}>
              Telecharger modele Soldes
            </Button>
            <Button variant="ghost" size="sm" icon={Download}>
              Telecharger modele Echeancier
            </Button>
          </Flex>
        </Stack>
      )}

      {/* Parsing Step */}
      {step === 'parsing' && (
        <Stack gap={6} className="py-12" align="center">
          <LoadingSpinner size="lg" />
          <Stack gap={2} align="center">
            <p className="text-lg font-medium">Analyse du fichier en cours...</p>
            {file && (
              <Flex gap={2} align="center">
                <FileText size={16} className="text-[var(--text-muted)]" />
                <Muted>{file.name}</Muted>
              </Flex>
            )}
            <Muted className="text-sm">Lecture et correspondance des etudiants</Muted>
          </Stack>
        </Stack>
      )}

      {/* Preview Step */}
      {step === 'preview' && parseResult && (
        <Stack gap={4} className="flex flex-col h-full">
          {/* Type indicator */}
          <Alert variant="info" title={`Type detecte: ${IMPORT_TYPES[csvType]?.label}`}>
            {IMPORT_TYPES[csvType]?.description}
          </Alert>

          {/* Summary cards */}
          <ContentGrid columns={4} gap={4}>
            <Card className="text-center py-3">
              <Badge size="lg">{summary.total}</Badge>
              <Muted className="block mt-1">Lignes lues</Muted>
            </Card>
            <Card className="text-center py-3 border-green-200">
              <Badge variant="success" size="lg">{summary.matched}</Badge>
              <Muted className="block mt-1">Etudiants trouves</Muted>
            </Card>
            <Card className="text-center py-3 border-amber-200">
              <Badge variant="warning" size="lg">{summary.unmatched}</Badge>
              <Muted className="block mt-1">Non trouves</Muted>
            </Card>
            <Card className="text-center py-3 border-red-200">
              <Badge variant="error" size="lg">{summary.errors}</Badge>
              <Muted className="block mt-1">Erreurs</Muted>
            </Card>
          </ContentGrid>

          {/* Reconciliation option for balance imports */}
          {csvType === 'balances' && onReconcileInstallments && (
            <Card className="border-violet-200 bg-violet-50/50">
              <CardContent className="py-3">
                <Flex justify="between" align="center">
                  <Stack gap={0}>
                    <Flex gap={2} align="center">
                      <RefreshCw size={16} className="text-violet-600" />
                      <span className="font-medium">Reconciliation automatique</span>
                    </Flex>
                    <Muted className="text-xs">
                      Marque les echeances passees comme payees/en retard selon la balance
                    </Muted>
                  </Stack>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reconcileOnImport}
                      onChange={(e) => setReconcileOnImport(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm">Activer</span>
                  </label>
                </Flex>
              </CardContent>
            </Card>
          )}

          {/* Errors */}
          {parseResult.errors.length > 0 && (
            <Alert variant="error" title="Erreurs bloquantes">
              <ul className="list-disc list-inside">
                {parseResult.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </Alert>
          )}

          {/* Warnings */}
          {parseResult.warnings.length > 0 && (
            <Alert variant="warning" title="Avertissements">
              <ul className="list-disc list-inside">
                {parseResult.warnings.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </Alert>
          )}

          {/* Scrollable content area */}
          <div className="flex-1 overflow-auto max-h-[400px] space-y-4">
            {/* Preview table */}
            {parseResult.matched.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    Apercu des donnees a importer ({csvType === 'schedule' ? 'echeances' : 'soldes'})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DataTable
                    columns={csvType === 'balances' ? balanceColumns : scheduleColumns}
                    data={parseResult.matched.slice(0, 50)}
                    pageSize={50}
                    emptyMessage="Aucune donnee"
                  />
                  {parseResult.matched.length > 50 && (
                    <Muted className="text-center mt-2">
                      ... et {parseResult.matched.length - 50} autres lignes
                    </Muted>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Unmatched preview */}
            {parseResult.unmatched.length > 0 && (
              <Card className="border-amber-200">
                <CardHeader>
                  <Flex gap={2}>
                    <AlertTriangle size={16} className="text-amber-500" />
                    <CardTitle>Etudiants non trouves ({parseResult.unmatched.length})</CardTitle>
                  </Flex>
                </CardHeader>
                <CardContent>
                  <Stack gap={2}>
                    {parseResult.unmatched.slice(0, 10).map((item, i) => (
                      <Flex key={i} justify="between" className="py-1 border-b border-[var(--border-subtle)]">
                        <span>{item.studentName}</span>
                        <Muted>{item.matchReason}</Muted>
                      </Flex>
                    ))}
                    {parseResult.unmatched.length > 10 && (
                      <Muted className="text-center">
                        ... et {parseResult.unmatched.length - 10} autres
                      </Muted>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Fixed Actions Footer */}
          <div className="sticky bottom-0 bg-[var(--bg-primary)] pt-4 mt-auto border-t border-[var(--border-subtle)]">
            <Flex justify="between">
              <Button variant="ghost" onClick={() => setStep('upload')}>
                Retour
              </Button>
              <Flex gap={3}>
                <Button variant="secondary" onClick={handleClose}>
                  Annuler
                </Button>
                <Button
                  variant="primary-solid"
                  onClick={handleImport}
                  disabled={!summary.canImport}
                >
                  Importer {summary.matched} {csvType === 'balances' ? 'soldes' : 'echeances'}
                </Button>
              </Flex>
            </Flex>
          </div>
        </Stack>
      )}

      {/* Importing Step */}
      {step === 'importing' && (
        <Stack gap={6} className="py-8" align="center">
          <LoadingSpinner size="lg" />
          <Stack gap={2} align="center">
            <p className="text-lg font-medium">Import en cours...</p>
            <Muted>Veuillez patienter</Muted>
          </Stack>
          <ProgressBar value={importProgress} max={100} color="primary" className="w-full max-w-md" />
          <Muted>{importProgress}% complete</Muted>
        </Stack>
      )}

      {/* Complete Step */}
      {step === 'complete' && importResult && (
        <Stack gap={6} className="py-8" align="center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <Stack gap={2} align="center">
            <p className="text-lg font-medium text-green-600">Import termine!</p>
            <Muted>
              {importResult.imported} {csvType === 'balances' ? 'soldes mis a jour' : 'echeances importees'}
              {importResult.failed > 0 && `, ${importResult.failed} echecs`}
            </Muted>
            {importResult.reconciled > 0 && (
              <Muted className="text-violet-600">
                {importResult.reconciled} echeances reconciliees
              </Muted>
            )}
          </Stack>
          <Button variant="primary-solid" onClick={handleClose}>
            Fermer
          </Button>
        </Stack>
      )}
    </Modal>
  );
}
