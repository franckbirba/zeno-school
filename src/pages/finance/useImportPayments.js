import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApiStore } from '../../store/apiStore';
import {
  parseBalanceCSV,
  parseTransactionCSV,
  parseScheduleCSV,
  detectCSVType,
} from '../../utils/paymentCsvParser';
import { downloadCSV } from '../../utils/downloadFile';

export const IMPORT_TYPES = {
  balances: {
    label: 'Soldes Etudiants',
    description: 'Met a jour les soldes de scolarite (totalDue, totalPaid, balance)',
    color: 'blue',
    columns: 'studentName, promotion, totalDue, totalPaid, balance',
    template: {
      headers: ['studentName', 'promotion', 'totalDue', 'totalPaid', 'balance'],
      example: ['Jean Dupont', 'Bachelor 2024', '2500000', '1500000', '1000000'],
    },
  },
  payments: {
    label: 'Paiements Recus',
    description: 'Importe des paiements reels effectues par les etudiants',
    color: 'green',
    columns: 'studentName, date, amount, method, reference',
    template: {
      headers: ['studentName', 'date', 'amount', 'method', 'reference'],
      example: ['Jean Dupont', '2025-01-15', '250000', 'Virement', 'VIR-2025-001'],
    },
  },
  schedule: {
    label: 'Echeancier',
    description: 'Importe les echeances de paiement prevues (calendrier de paiement)',
    color: 'purple',
    columns: 'studentName, dueDate, amount, installmentNumber, academicYear',
    template: {
      headers: ['studentName', 'dueDate', 'amount', 'installmentNumber', 'academicYear'],
      example: ['Jean Dupont', '2025-02-01', '625000', '1', '2024-2025'],
    },
  },
};

export function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

export default function useImportPayments() {
  const navigate = useNavigate();
  const { importType: urlImportType } = useParams();
  const students = useApiStore(s => s.students);
  const promotions = useApiStore(s => s.promotions);
  const payments = useApiStore(s => s.payments);
  const addPayment = useApiStore(s => s.addPayment);
  const updatePayment = useApiStore(s => s.updatePayment);
  const updateStudent = useApiStore(s => s.updateStudent);
  const bulkAddInstallments = useApiStore(s => s.bulkAddInstallments);

  const getInitialState = () => {
    if (urlImportType && IMPORT_TYPES[urlImportType]) {
      return { step: 'upload', selectedImportType: urlImportType, csvType: urlImportType };
    }
    return { step: 'select-type', selectedImportType: null, csvType: null };
  };

  const initialState = getInitialState();

  const [step, setStep] = useState(initialState.step);
  const [file, setFile] = useState(null);
  const [selectedImportType, setSelectedImportType] = useState(initialState.selectedImportType);
  const [csvType, setCsvType] = useState(initialState.csvType);
  const [parseResult, setParseResult] = useState(null);
  const [manualMatches, setManualMatches] = useState({});
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [forceOverwrite, setForceOverwrite] = useState(false);

  // Sync state with URL changes
  useEffect(() => {
    if (urlImportType && IMPORT_TYPES[urlImportType]) {
      setStep('upload');
      setSelectedImportType(urlImportType);
      setCsvType(urlImportType);
      setFile(null);
      setParseResult(null);
      setManualMatches({});
      setImportProgress(0);
      setImportResult(null);
      setError(null);
    } else if (!urlImportType) {
      setStep('select-type');
      setSelectedImportType(null);
      setCsvType(null);
      setFile(null);
      setParseResult(null);
      setManualMatches({});
      setImportProgress(0);
      setImportResult(null);
      setError(null);
    }
  }, [urlImportType]);

  // Manual match
  const handleManualMatch = useCallback((unmatchedItem, unmatchedIndex, selectedStudent) => {
    if (!parseResult) return;
    const sameName = unmatchedItem.studentName?.toLowerCase().trim();
    const matchingIndices = parseResult.unmatched
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => item.studentName?.toLowerCase().trim() === sameName)
      .map(({ idx }) => idx);

    setManualMatches(prev => {
      const newMatches = { ...prev };
      matchingIndices.forEach(idx => {
        const item = parseResult.unmatched[idx];
        newMatches[idx] = {
          ...item,
          studentId: selectedStudent._id || selectedStudent.id,
          matchedStudent: selectedStudent,
          matchConfidence: 'manual',
          matchReason: 'Correspondance manuelle',
        };
      });
      return newMatches;
    });
  }, [parseResult]);

  const handleRemoveManualMatch = useCallback((unmatchedIndex) => {
    setManualMatches(prev => {
      const newMatches = { ...prev };
      delete newMatches[unmatchedIndex];
      return newMatches;
    });
  }, []);

  // Combined matched/unmatched
  const { combinedMatched, remainingUnmatched, effectiveSummary } = useMemo(() => {
    if (!parseResult) return { combinedMatched: [], remainingUnmatched: [], effectiveSummary: null };

    const manualMatchedItems = Object.values(manualMatches);
    const manualMatchedIndices = new Set(Object.keys(manualMatches).map(Number));

    const combinedMatched = [...parseResult.matched, ...manualMatchedItems];
    const remainingUnmatched = parseResult.unmatched.filter((_, idx) => !manualMatchedIndices.has(idx));

    const effectiveSummary = {
      total: (parseResult.matched?.length || 0) + (parseResult.unmatched?.length || 0),
      matched: combinedMatched.length,
      unmatched: remainingUnmatched.length,
      errors: parseResult.errors?.length || 0,
      warnings: parseResult.warnings?.length || 0,
      hasErrors: (parseResult.errors?.length || 0) > 0,
      canImport: (parseResult.errors?.length || 0) === 0 && combinedMatched.length > 0,
    };

    return { combinedMatched, remainingUnmatched, effectiveSummary };
  }, [parseResult, manualMatches]);

  // Template download
  const handleDownloadTemplate = useCallback((type) => {
    const config = IMPORT_TYPES[type];
    if (!config?.template) return;
    const { headers, example } = config.template;
    const csvContent = [headers.join(';'), example.join(';')].join('\n');
    downloadCSV(csvContent, `template-${type}.csv`);
  }, []);

  const handleSelectType = useCallback((type) => {
    navigate(`/finance/import/${type}`);
  }, [navigate]);

  // File handling
  const handleFileSelect = useCallback(async (selectedFile) => {
    setError(null);
    setFile(selectedFile);
    setStep('parsing');
    setManualMatches({});

    try {
      const text = await selectedFile.text();
      const detectedType = detectCSVType(text);
      let effectiveType = selectedImportType;

      await new Promise(resolve => setTimeout(resolve, 100));

      let result;
      if (effectiveType === 'balances') {
        result = parseBalanceCSV(text, students, promotions);
      } else if (effectiveType === 'schedule') {
        result = parseScheduleCSV(text, students, promotions);
      } else {
        result = parseTransactionCSV(text, students, promotions);
      }

      setParseResult(result);
      setStep('preview');
    } catch (err) {
      setError(`Erreur lors de la lecture du fichier: ${err.message}`);
      setStep('upload');
    }
  }, [students, promotions, selectedImportType]);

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

  const handleDragEnter = useCallback((e) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) handleFileSelect(selectedFile);
  }, [handleFileSelect]);

  // Import handlers
  const findDuplicatePayment = useCallback((transaction) => {
    const transactionDate = new Date(transaction.date).toDateString();
    return payments.find(p => {
      const paymentStudentId = String(p.studentId?._id || p.studentId);
      const transactionStudentId = String(transaction.studentId);
      const paymentDate = new Date(p.date).toDateString();
      return paymentStudentId === transactionStudentId &&
             paymentDate === transactionDate &&
             Number(p.amount) === Number(transaction.amount);
    }) || null;
  }, [payments]);

  const handleImport = useCallback(async () => {
    if (!effectiveSummary?.canImport) return;
    setStep('importing');
    setImportProgress(0);

    try {
      let imported = 0;
      let failed = 0;

      if (csvType === 'balances') {
        for (let i = 0; i < combinedMatched.length; i++) {
          const balance = combinedMatched[i];
          try {
            await updateStudent(balance.studentId, {
              tuitionTotal: balance.totalDue,
              tuitionPaid: balance.totalPaid,
              scholarshipStatus: balance.scholarshipStatus,
            });
            imported++;
          } catch (err) {
            console.error('Failed to import balance:', err);
            failed++;
          }
          setImportProgress(Math.round(((i + 1) / combinedMatched.length) * 100));
        }
      } else if (csvType === 'schedule') {
        const importBatchId = `SCHED-${Date.now()}`;
        try {
          const installments = combinedMatched.map((item, idx) => ({
            studentId: item.studentId,
            amount: item.amount,
            dueDate: item.dueDate || item.date,
            installmentNumber: item.installmentNumber || idx + 1,
            academicYear: item.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
            status: 'pending',
            notes: `Import CSV - ${file?.name || 'fichier'}`,
          }));
          await bulkAddInstallments(installments, importBatchId);
          imported = installments.length;
          setImportProgress(100);
        } catch (err) {
          console.error('Failed to import schedule:', err);
          failed = combinedMatched.length;
        }
        setImportResult({ imported, failed, skipped: 0, updated: 0 });
        setStep('complete');
        return;
      } else {
        const importBatchId = `IMP-${Date.now()}`;
        let skipped = 0;
        let updated = 0;

        for (let i = 0; i < combinedMatched.length; i++) {
          const transaction = combinedMatched[i];
          const existingPayment = findDuplicatePayment(transaction);

          if (existingPayment) {
            if (forceOverwrite) {
              try {
                const existingId = existingPayment._id || existingPayment.id;
                await updatePayment(existingId, {
                  method: transaction.method,
                  reference: `${importBatchId}-${i + 1}-${transaction.reference || 'noref'}`,
                  notes: `Import CSV - ${file.name} (MAJ - ref originale: ${transaction.reference || 'N/A'})`,
                  status: 'validated',
                });
                updated++;
              } catch (err) {
                console.error('Failed to update payment:', err);
                failed++;
              }
            } else {
              skipped++;
            }
            setImportProgress(Math.round(((i + 1) / combinedMatched.length) * 100));
            continue;
          }

          try {
            const uniqueRef = `${importBatchId}-${i + 1}-${transaction.reference || 'noref'}`;
            await addPayment({
              studentId: transaction.studentId,
              amount: transaction.amount,
              date: transaction.date,
              method: transaction.method,
              reference: uniqueRef,
              notes: `Import CSV - ${file.name} (ref originale: ${transaction.reference || 'N/A'})`,
              status: 'validated',
            });
            imported++;
          } catch (err) {
            console.error('Failed to import transaction:', err);
            failed++;
          }
          setImportProgress(Math.round(((i + 1) / combinedMatched.length) * 100));
        }

        setImportResult({ imported, failed, skipped, updated });
        setStep('complete');
        return;
      }

      setImportResult({ imported, failed, skipped: 0, updated: 0 });
      setStep('complete');
    } catch (err) {
      setError(`Erreur lors de l'import: ${err.message}`);
      setStep('preview');
    }
  }, [effectiveSummary, csvType, file, combinedMatched, forceOverwrite, findDuplicatePayment, updateStudent, addPayment, updatePayment, bulkAddInstallments]);

  const handleReset = useCallback(() => {
    navigate('/finance/import');
  }, [navigate]);

  // Page config
  const getPageConfig = () => {
    if (!urlImportType || step === 'select-type') {
      return {
        title: 'Import des donnees',
        subtitle: 'Selectionnez le type de donnees a importer',
        backAction: () => navigate('/finance'),
      };
    }
    const typeConfig = IMPORT_TYPES[csvType];
    return {
      title: typeConfig?.label || 'Import des donnees',
      subtitle: step === 'complete' ? 'Import termine' : `Import ${typeConfig?.label?.toLowerCase() || ''}`,
      backAction: () => navigate('/finance/import'),
    };
  };

  return {
    // State
    step, file, selectedImportType, csvType,
    parseResult, manualMatches, importProgress, importResult,
    error, isDragging, forceOverwrite, setForceOverwrite,
    // Derived
    combinedMatched, remainingUnmatched, effectiveSummary,
    // Data
    students,
    // Config
    pageConfig: getPageConfig(),
    urlImportType,
    // Actions
    navigate,
    handleSelectType,
    handleDownloadTemplate,
    handleFileSelect,
    handleDrop,
    handleDragEnter,
    handleDragLeave,
    handleFileInput,
    handleManualMatch,
    handleRemoveManualMatch,
    handleImport,
    handleReset,
  };
}
