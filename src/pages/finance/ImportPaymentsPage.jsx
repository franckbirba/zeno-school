/**
 * ImportPaymentsPage - Full page for importing payment data from CSV
 *
 * Features:
 * - File upload with drag & drop
 * - Auto-detection of CSV type (balances vs transactions)
 * - Preview of parsed data with student matching
 * - Manual student matching with inline search
 * - Validation and error display
 * - Import confirmation with summary
 */

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Upload, FileText, CheckCircle, AlertTriangle, AlertCircle, X,
  Users, DollarSign, HelpCircle, Download, ArrowLeft, UserX, Search, Check
} from 'lucide-react';
import {
  Page, PageHeader,
  Stack, Flex, ContentGrid,
  Button, Badge, Alert,
  Card, CardHeader, CardTitle, CardContent,
  DataTable, ProgressBar,
  EmptyState, LoadingSpinner,
  Muted, Divider
} from '../../components/ui';
import { useApiStore } from '../../store/apiStore';
import {
  parseBalanceCSV,
  parseTransactionCSV,
  parseScheduleCSV,
  detectCSVType,
  formatImportSummary
} from '../../utils/paymentCsvParser';
import { Calendar } from 'lucide-react';

// Import type configuration
const IMPORT_TYPES = {
  balances: {
    label: 'Soldes Etudiants',
    description: 'Met a jour les soldes de scolarite (totalDue, totalPaid, balance)',
    icon: Users,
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
    icon: DollarSign,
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
    icon: Calendar,
    color: 'purple',
    columns: 'studentName, dueDate, amount, installmentNumber, academicYear',
    template: {
      headers: ['studentName', 'dueDate', 'amount', 'installmentNumber', 'academicYear'],
      example: ['Jean Dupont', '2025-02-01', '625000', '1', '2024-2025'],
    },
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
    uncertain: { variant: 'default', label: 'A verifier' },
    none: { variant: 'default', label: 'Non trouve' },
    manual: { variant: 'info', label: 'Manuel' },
  };
  const config = variants[confidence] || variants.none;
  return <Badge variant={config.variant} size="sm">{config.label}</Badge>;
}

/**
 * Inline student search component for manual matching
 */
function StudentSearchField({ students, onSelect, placeholder = "Rechercher un etudiant..." }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Filter students based on query
  const filteredStudents = useMemo(() => {
    if (!query || query.length < 2) return [];
    const normalizedQuery = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return students
      .filter(s => {
        const fullName = `${s.firstName} ${s.lastName}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const reverseName = `${s.lastName} ${s.firstName}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return fullName.includes(normalizedQuery) || reverseName.includes(normalizedQuery);
      })
      .slice(0, 8);
  }, [query, students]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
          inputRef.current && !inputRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen || filteredStudents.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, filteredStudents.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredStudents[selectedIndex]) {
          handleSelect(filteredStudents[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  const handleSelect = (student) => {
    onSelect(student);
    setQuery('');
    setIsOpen(false);
    setSelectedIndex(0);
  };

  return (
    <div className="relative flex-1 min-w-[200px]">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(e.target.value.length >= 2);
            setSelectedIndex(0);
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--border-default)] rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 focus:border-[var(--accent-primary)]
                     bg-white placeholder:text-gray-400"
        />
      </div>

      {/* Dropdown */}
      {isOpen && filteredStudents.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-[var(--border-default)]
                     rounded-lg shadow-lg max-h-64 overflow-y-auto"
        >
          {filteredStudents.map((student, idx) => (
            <button
              key={student._id || student.id}
              onClick={() => handleSelect(student)}
              className={`w-full px-3 py-2 text-left text-sm flex items-center gap-3 hover:bg-[var(--bg-surface)] transition-colors
                ${idx === selectedIndex ? 'bg-[var(--accent-primary)]/10' : ''}`}
            >
              <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)]/10 flex items-center justify-center shrink-0">
                <span className="text-xs font-medium text-[var(--accent-primary)]">
                  {student.firstName?.[0]}{student.lastName?.[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{student.firstName} {student.lastName}</p>
                {student.email && <p className="text-xs text-gray-500 truncate">{student.email}</p>}
              </div>
              {idx === selectedIndex && (
                <Check size={14} className="text-[var(--accent-primary)] shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {isOpen && query.length >= 2 && filteredStudents.length === 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-[var(--border-default)]
                        rounded-lg shadow-lg px-3 py-4 text-center">
          <Muted className="text-sm">Aucun etudiant trouve pour "{query}"</Muted>
        </div>
      )}
    </div>
  );
}

export default function ImportPaymentsPage() {
  const navigate = useNavigate();
  const { importType: urlImportType } = useParams(); // Get type from URL if present
  const { students, promotions, payments, addPayment, updatePayment, updateStudent, bulkAddInstallments } = useApiStore();

  // Determine initial state based on URL parameter
  const getInitialState = () => {
    if (urlImportType && IMPORT_TYPES[urlImportType]) {
      return {
        step: 'upload',
        selectedImportType: urlImportType,
        csvType: urlImportType,
      };
    }
    return {
      step: 'select-type',
      selectedImportType: null,
      csvType: null,
    };
  };

  const initialState = getInitialState();

  const [step, setStep] = useState(initialState.step); // 'select-type' | 'upload' | 'parsing' | 'preview' | 'importing' | 'complete'
  const [file, setFile] = useState(null);
  const [selectedImportType, setSelectedImportType] = useState(initialState.selectedImportType); // User-selected type
  const [csvType, setCsvType] = useState(initialState.csvType); // Detected/confirmed type
  const [parseResult, setParseResult] = useState(null);
  const [manualMatches, setManualMatches] = useState({}); // { unmatchedIndex: student }
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [forceOverwrite, setForceOverwrite] = useState(false); // Option to overwrite duplicates

  // Sync state with URL changes (browser back/forward)
  useEffect(() => {
    if (urlImportType && IMPORT_TYPES[urlImportType]) {
      // URL has a type - go to upload step
      setStep('upload');
      setSelectedImportType(urlImportType);
      setCsvType(urlImportType);
      // Reset file-related state when changing type
      setFile(null);
      setParseResult(null);
      setManualMatches({});
      setImportProgress(0);
      setImportResult(null);
      setError(null);
    } else if (!urlImportType) {
      // No type in URL - go to type selection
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

  // Handle manual match selection - applies to all lines with the same name
  const handleManualMatch = useCallback((unmatchedItem, unmatchedIndex, selectedStudent) => {
    if (!parseResult) return;

    // Find all unmatched items with the same studentName
    const sameName = unmatchedItem.studentName?.toLowerCase().trim();
    const matchingIndices = parseResult.unmatched
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => item.studentName?.toLowerCase().trim() === sameName)
      .map(({ idx }) => idx);

    // Apply match to all lines with the same name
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

  // Remove manual match
  const handleRemoveManualMatch = useCallback((unmatchedIndex) => {
    setManualMatches(prev => {
      const newMatches = { ...prev };
      delete newMatches[unmatchedIndex];
      return newMatches;
    });
  }, []);

  // Calculate combined matched/unmatched lists
  const { combinedMatched, remainingUnmatched, effectiveSummary } = useMemo(() => {
    if (!parseResult) return { combinedMatched: [], remainingUnmatched: [], effectiveSummary: null };

    const manualMatchedItems = Object.values(manualMatches);
    const manualMatchedIndices = new Set(Object.keys(manualMatches).map(Number));

    const combinedMatched = [
      ...parseResult.matched,
      ...manualMatchedItems,
    ];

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

  // Download template CSV for selected type
  const handleDownloadTemplate = useCallback((type) => {
    const config = IMPORT_TYPES[type];
    if (!config?.template) return;

    const { headers, example } = config.template;
    const csvContent = [headers.join(','), example.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `template-${type}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  // Select import type and navigate to type-specific URL
  const handleSelectType = useCallback((type) => {
    navigate(`/finance/import/${type}`);
  }, [navigate]);

  const handleFileSelect = useCallback(async (selectedFile) => {
    setError(null);
    setFile(selectedFile);
    setStep('parsing');
    setManualMatches({});

    try {
      const text = await selectedFile.text();

      // Detect CSV type to verify it matches user selection
      const detectedType = detectCSVType(text);

      // Map 'transactions' to appropriate type based on user selection
      let effectiveType = selectedImportType;
      if (detectedType !== 'unknown' && detectedType !== selectedImportType) {
        // Warn user but proceed with their selection
      }

      // Parse based on selected type
      await new Promise(resolve => setTimeout(resolve, 100));

      let result;
      if (effectiveType === 'balances') {
        result = parseBalanceCSV(text, students, promotions);
      } else if (effectiveType === 'schedule') {
        result = parseScheduleCSV(text, students, promotions);
      } else {
        // payments type uses transaction parser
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

  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  }, [handleFileSelect]);

  const handleImportBalances = useCallback(async (data) => {
    await updateStudent(data.studentId, {
      tuitionTotal: data.tuitionTotal,
      tuitionPaid: data.tuitionPaid,
      scholarshipStatus: data.scholarshipStatus,
    });
  }, [updateStudent]);

  const handleImportTransactions = useCallback(async (data) => {
    await addPayment({
      studentId: data.studentId,
      amount: data.amount,
      date: data.date,
      method: data.method,
      reference: data.reference,
      notes: data.notes,
      status: 'validated', // Imported payments are already validated
    });
  }, [addPayment]);

  const handleImportSchedule = useCallback(async (installments, batchId) => {
    // Use bulk create for efficiency
    await bulkAddInstallments(installments, batchId);
  }, [bulkAddInstallments]);

  // Find existing payment (same student + date + amount) - returns the payment or null
  const findDuplicatePayment = useCallback((transaction) => {
    const transactionDate = new Date(transaction.date).toDateString();
    return payments.find(p => {
      const paymentStudentId = String(p.studentId?._id || p.studentId);
      const transactionStudentId = String(transaction.studentId);
      const paymentDate = new Date(p.date).toDateString();
      const sameStudent = paymentStudentId === transactionStudentId;
      const sameDate = paymentDate === transactionDate;
      const sameAmount = Number(p.amount) === Number(transaction.amount);
      return sameStudent && sameDate && sameAmount;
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
            await handleImportBalances({
              studentId: balance.studentId,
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
        // Import as installments (echeancier)
        const importBatchId = `SCHED-${Date.now()}`;

        try {
          // Prepare installments for bulk import
          const installments = combinedMatched.map((item, idx) => ({
            studentId: item.studentId,
            amount: item.amount,
            dueDate: item.dueDate || item.date,
            installmentNumber: item.installmentNumber || idx + 1,
            academicYear: item.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
            status: 'pending',
            notes: `Import CSV - ${file?.name || 'fichier'}`,
          }));

          await handleImportSchedule(installments, importBatchId);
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
        // Generate unique import batch ID
        const importBatchId = `IMP-${Date.now()}`;
        let skipped = 0;
        let updated = 0;

        for (let i = 0; i < combinedMatched.length; i++) {
          const transaction = combinedMatched[i];

          // Check for duplicates
          const existingPayment = findDuplicatePayment(transaction);

          if (existingPayment) {
            if (forceOverwrite) {
              // Update the existing payment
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
              // Skip duplicates
              skipped++;
            }
            setImportProgress(Math.round(((i + 1) / combinedMatched.length) * 100));
            continue;
          }

          try {
            // Generate unique reference: batch_id + line_index + original_ref
            const uniqueRef = `${importBatchId}-${i + 1}-${transaction.reference || 'noref'}`;

            await handleImportTransactions({
              studentId: transaction.studentId,
              amount: transaction.amount,
              date: transaction.date,
              method: transaction.method,
              reference: uniqueRef,
              notes: `Import CSV - ${file.name} (ref originale: ${transaction.reference || 'N/A'})`,
            });
            imported++;
          } catch (err) {
            console.error('Failed to import transaction:', err);
            failed++;
          }
          setImportProgress(Math.round(((i + 1) / combinedMatched.length) * 100));
        }

        // Note: Student tuition data is now calculated dynamically in FinancialDashboard
        // from actual payments, so no need to update student records here

        // Include skipped/updated count in result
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
  }, [effectiveSummary, csvType, file, combinedMatched, handleImportBalances, handleImportTransactions, forceOverwrite, findDuplicatePayment, updatePayment]);

  const handleReset = useCallback(() => {
    // Navigate back to type selection page
    navigate('/finance/import');
  }, [navigate]);

  // Balance preview columns
  const balanceColumns = [
    {
      key: 'studentName',
      label: 'Etudiant CSV',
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
      render: (value) => <span className="text-emerald-600 font-medium">{formatCurrency(value)}</span>,
    },
    {
      key: 'balance',
      label: 'Reste',
      align: 'right',
      render: (value) => value > 0 ? (
        <span className="text-red-600 font-medium">{formatCurrency(value)}</span>
      ) : (
        <span className="text-emerald-600 font-medium">Solde</span>
      ),
    },
    {
      key: 'matchConfidence',
      label: 'Match',
      align: 'center',
      render: (value) => <ConfidenceBadge confidence={value} />,
    },
  ];

  // Transaction/Payment preview columns
  const transactionColumns = [
    {
      key: 'studentName',
      label: 'Etudiant CSV',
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
      key: 'date',
      label: 'Date',
      render: (value) => new Date(value).toLocaleDateString('fr-FR'),
    },
    {
      key: 'amount',
      label: 'Montant',
      align: 'right',
      render: (value) => <span className="text-emerald-600 font-medium">+{formatCurrency(value)}</span>,
    },
    { key: 'method', label: 'Mode' },
    { key: 'reference', label: 'Reference' },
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
      label: 'Etudiant CSV',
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
      key: 'dueDate',
      label: 'Echeance',
      render: (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '-',
    },
    {
      key: 'amount',
      label: 'Montant',
      align: 'right',
      render: (value) => <span className="text-purple-600 font-medium">{formatCurrency(value)}</span>,
    },
    {
      key: 'installmentNumber',
      label: 'N° Echeance',
      align: 'center',
    },
    {
      key: 'academicYear',
      label: 'Annee',
    },
    {
      key: 'matchConfidence',
      label: 'Match',
      align: 'center',
      render: (value) => <ConfidenceBadge confidence={value} />,
    },
  ];

  // Get columns based on type
  const getColumnsForType = (type) => {
    if (type === 'balances') return balanceColumns;
    if (type === 'schedule') return scheduleColumns;
    return transactionColumns;
  };

  // Dynamic page header based on step and URL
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
      backAction: () => navigate('/finance/import'), // Go back to type selection
    };
  };

  const pageConfig = getPageConfig();

  return (
    <Page>
      <PageHeader
        title={pageConfig.title}
        subtitle={pageConfig.subtitle}
        backAction={pageConfig.backAction}
      />

      {/* Type Selection Step */}
      {step === 'select-type' && (
        <Stack gap={6}>
          <p className="text-[var(--text-secondary)]">
            Choisissez le type d'import que vous souhaitez effectuer:
          </p>

          <ContentGrid columns={3} gap={4}>
            {Object.entries(IMPORT_TYPES).map(([type, config]) => {
              const Icon = config.icon;
              const colorMap = {
                blue: { bg: 'bg-blue-50', border: 'border-blue-200', iconBg: 'bg-blue-100', iconColor: 'text-blue-600', titleColor: 'text-blue-900', hoverBg: 'hover:bg-blue-100/50' },
                green: { bg: 'bg-emerald-50', border: 'border-emerald-200', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', titleColor: 'text-emerald-900', hoverBg: 'hover:bg-emerald-100/50' },
                purple: { bg: 'bg-purple-50', border: 'border-purple-200', iconBg: 'bg-purple-100', iconColor: 'text-purple-600', titleColor: 'text-purple-900', hoverBg: 'hover:bg-purple-100/50' },
              };
              const colors = colorMap[config.color] || colorMap.blue;

              return (
                <Card
                  key={type}
                  className={`${colors.border} ${colors.bg} cursor-pointer transition-all ${colors.hoverBg} hover:shadow-md`}
                  onClick={() => handleSelectType(type)}
                >
                  <CardContent className="py-6">
                    <Stack gap={4}>
                      <Flex gap={3} align="start">
                        <div className={`w-12 h-12 rounded-lg ${colors.iconBg} flex items-center justify-center shrink-0`}>
                          <Icon size={24} className={colors.iconColor} />
                        </div>
                        <div className="flex-1">
                          <p className={`font-semibold ${colors.titleColor}`}>{config.label}</p>
                          <Muted className="text-sm">{config.description}</Muted>
                        </div>
                      </Flex>
                      <Divider />
                      <div>
                        <Muted className="text-xs font-medium mb-1">Colonnes attendues:</Muted>
                        <Muted className="text-xs font-mono">{config.columns}</Muted>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Download}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadTemplate(type);
                        }}
                        className="w-full"
                      >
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
          {/* Selected type info */}
          {(() => {
            const config = IMPORT_TYPES[selectedImportType];
            const Icon = config.icon;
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
                        <p className="font-medium">{config.label}</p>
                        <Muted className="text-xs font-mono">{config.columns}</Muted>
                      </div>
                    </Flex>
                    <Flex gap={2}>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Download}
                        onClick={() => handleDownloadTemplate(selectedImportType)}
                      >
                        Modele CSV
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate('/finance/import')}
                      >
                        Changer
                      </Button>
                    </Flex>
                  </Flex>
                </CardContent>
              </Card>
            );
          })()}

          {/* Drop zone */}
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
                <input
                  id="csv-file-input"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <Stack gap={4} align="center">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-colors ${
                    isDragging ? 'bg-[var(--accent-primary)]/20' : 'bg-[var(--bg-surface)]'
                  }`}>
                    <Upload size={32} className={isDragging ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'} />
                  </div>
                  <div>
                    <p className="text-lg text-[var(--text-primary)] font-medium">
                      {isDragging ? 'Relacher pour importer' : 'Deposez votre fichier CSV ici'}
                    </p>
                    <Muted className="text-base">{isDragging ? 'Fichier detecte' : 'ou cliquez pour parcourir'}</Muted>
                  </div>
                </Stack>
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          {error && (
            <Alert variant="error" title="Erreur">
              {error}
            </Alert>
          )}
        </Stack>
      )}

      {/* Parsing Step */}
      {step === 'parsing' && (
        <Card>
          <CardContent>
            <Stack gap={6} className="py-16" align="center">
              <LoadingSpinner size="lg" />
              <Stack gap={2} align="center">
                <p className="text-xl font-medium">Analyse du fichier en cours...</p>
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
          {/* Summary cards */}
          <ContentGrid columns={4} gap={4}>
            <Card className="text-center">
              <CardContent className="py-4">
                <p className="text-3xl font-bold text-[var(--text-primary)]">{effectiveSummary.total}</p>
                <Muted>Lignes lues</Muted>
              </CardContent>
            </Card>
            <Card className="text-center border-emerald-200">
              <CardContent className="py-4">
                <p className="text-3xl font-bold text-emerald-600">{effectiveSummary.matched}</p>
                <Muted>Etudiants trouves</Muted>
              </CardContent>
            </Card>
            <Card className="text-center border-amber-200">
              <CardContent className="py-4">
                <p className="text-3xl font-bold text-amber-600">{effectiveSummary.unmatched}</p>
                <Muted>Non trouves</Muted>
              </CardContent>
            </Card>
            <Card className="text-center border-red-200">
              <CardContent className="py-4">
                <p className="text-3xl font-bold text-red-600">{effectiveSummary.errors}</p>
                <Muted>Erreurs</Muted>
              </CardContent>
            </Card>
          </ContentGrid>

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

          {/* Preview table */}
          {combinedMatched.length > 0 && (
            <Card>
              <CardHeader>
                <Flex justify="between" align="center">
                  <CardTitle>Apercu des donnees a importer</CardTitle>
                  <Flex gap={2}>
                    {Object.keys(manualMatches).length > 0 && (
                      <Badge variant="info">{Object.keys(manualMatches).length} manuels</Badge>
                    )}
                    <Badge variant="success">{combinedMatched.length} lignes</Badge>
                  </Flex>
                </Flex>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={getColumnsForType(csvType)}
                  data={combinedMatched.slice(0, 100)}
                  pageSize={20}
                  emptyMessage="Aucune donnee"
                />
                {combinedMatched.length > 100 && (
                  <Muted className="text-center mt-4 block">
                    ... et {combinedMatched.length - 100} autres lignes
                  </Muted>
                )}
              </CardContent>
            </Card>
          )}

          {/* Unmatched students with manual search */}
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
                        : 'Toutes les lignes ont ete associees!'
                      }
                    </Muted>
                  </div>
                </Flex>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[var(--border-subtle)]">
                  {parseResult.unmatched.map((item, originalIndex) => {
                    const isMatched = manualMatches[originalIndex];

                    return (
                      <div
                        key={originalIndex}
                        className={`px-4 py-3 transition-colors ${isMatched ? 'bg-emerald-50' : 'hover:bg-[var(--bg-surface)]'}`}
                      >
                        <Flex gap={4} align="center">
                          {/* Student name from CSV */}
                          <div className="w-64 shrink-0">
                            <Flex gap={3} align="center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                isMatched ? 'bg-emerald-100' : 'bg-gray-100'
                              }`}>
                                {isMatched ? (
                                  <Check size={14} className="text-emerald-600" />
                                ) : (
                                  <Search size={14} className="text-gray-400" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <span className="font-medium block truncate">{item.studentName}</span>
                                {isMatched && (
                                  <Muted className="text-xs text-emerald-600">
                                    → {isMatched.matchedStudent.firstName} {isMatched.matchedStudent.lastName}
                                  </Muted>
                                )}
                              </div>
                            </Flex>
                          </div>

                          {/* Search field or matched status */}
                          <div className="flex-1">
                            {isMatched ? (
                              <Flex gap={2} align="center" justify="end">
                                <Badge variant="success" size="sm">Associe</Badge>
                                <Button
                                  variant="ghost"
                                  size="xs"
                                  onClick={() => handleRemoveManualMatch(originalIndex)}
                                  className="text-gray-400 hover:text-red-500"
                                >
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
                <Button variant="ghost" onClick={handleReset} icon={ArrowLeft}>
                  Changer de type
                </Button>
                <Flex gap={4} align="center">
                  {csvType === 'payments' && (
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={forceOverwrite}
                        onChange={(e) => setForceOverwrite(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                      />
                      <span className="text-[var(--text-secondary)]">Ecraser les doublons existants</span>
                    </label>
                  )}
                  <Button variant="secondary" onClick={() => navigate('/finance')}>
                    Annuler
                  </Button>
                  <Button
                    variant="primary-solid"
                    onClick={handleImport}
                    disabled={!effectiveSummary.canImport}
                    icon={Upload}
                  >
                    Importer {effectiveSummary.matched} {
                      csvType === 'balances' ? 'soldes' :
                      csvType === 'schedule' ? 'echeances' : 'paiements'
                    }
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
                <p className="text-xl font-medium">Import en cours...</p>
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
                <p className="text-2xl font-medium text-emerald-600">Import termine!</p>
                <Muted className="text-lg">
                  {importResult.imported} {
                    csvType === 'balances' ? 'soldes mis a jour' :
                    csvType === 'schedule' ? 'echeances creees' : 'paiements importes'
                  }
                  {importResult.updated > 0 && `, ${importResult.updated} mis a jour`}
                  {importResult.skipped > 0 && `, ${importResult.skipped} doublons ignores`}
                  {importResult.failed > 0 && `, ${importResult.failed} echecs`}
                </Muted>
              </Stack>
              <Flex gap={4}>
                <Button variant="secondary" onClick={handleReset} icon={Upload}>
                  Nouvel import
                </Button>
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
