/**
 * useImport - Generic CSV/JSON import hook for any dataset entity
 *
 * Reads importConfig from dataset config and handles:
 * - CSV file parsing (via parseCSVRobust)
 * - JSON file handling (for hierarchical imports like cursus+modules)
 * - Field mapping (CSV columns → model fields) with alias support
 * - Row validation
 * - Preview generation
 * - Import params (extra fields like moduleId for Tesseract grades)
 * - API submission (bulk or one-by-one)
 * - Result tracking (imported, skipped, rejected)
 */
import { useState, useCallback, useMemo } from 'react';
import { getDatasetConfig } from '../config/datasets';
import { parseCSVRobust } from '../utils/csvUnifiedParser';
import apiService from '../services/apiService';
import { useApiStore } from '../store/apiStore';
import { clearDatasetCache } from '../components/dataset/hooks/useDatasetData';

/**
 * @param {string} configId - Dataset config ID (e.g. 'students')
 * @returns {object} Import state and handlers
 */
export default function useImport(configId) {
  const config = getDatasetConfig(configId);
  const importConfig = config?.importConfig;

  const [step, setStep] = useState('upload'); // upload | preview | importing | results
  const [file, setFile] = useState(null);
  const [fileText, setFileText] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);

  // Import params state (for configs that require extra user input, e.g. grades Tesseract)
  const [importParams, setImportParams] = useState(() => {
    if (!importConfig?.importParams) return {};
    const initial = {};
    for (const param of importConfig.importParams) {
      initial[param.key] = '';
    }
    return initial;
  });

  // Build CSV→model field map from config fields + aliases
  const fieldMap = useMemo(() => {
    if (!importConfig?.fields) return {};
    const map = {};

    // Map standard fields by csvKey
    for (const field of importConfig.fields) {
      map[field.csvKey.toLowerCase()] = field;
    }

    // Map aliases: alternative CSV column names → model fields
    if (importConfig.aliases) {
      for (const [aliasKey, modelKey] of Object.entries(importConfig.aliases)) {
        // Skip internal aliases (prefixed with _) except _combinedName
        if (modelKey.startsWith('_') && !modelKey.includes('._combinedName') && modelKey !== '_combinedName') continue;

        const normalizedAlias = aliasKey.toLowerCase();
        // Don't override existing field mappings
        if (map[normalizedAlias]) continue;

        // Find existing field with same modelKey
        const targetField = importConfig.fields.find(f => f.modelKey === modelKey);
        if (targetField) {
          map[normalizedAlias] = targetField;
        } else {
          // Virtual field for alias-only mappings (e.g., Fillout nested fields like bac.type)
          map[normalizedAlias] = { csvKey: aliasKey, modelKey, label: aliasKey };
        }
      }
    }

    return map;
  }, [importConfig]);

  // Parse file and map fields to model keys
  const handleFile = useCallback(async (selectedFile) => {
    if (!selectedFile || !importConfig) return;
    setFile(selectedFile);

    try {
      const text = await selectedFile.text();
      setFileText(text);

      // JSON file → delegate to jsonHandler directly
      const isJson = selectedFile.name?.toLowerCase().endsWith('.json');
      if (isJson && importConfig.jsonHandler) {
        const jsonData = JSON.parse(text);
        const handlerResult = await importConfig.jsonHandler(jsonData, { apiService, config });
        setResult(handlerResult);
        setStep('results');
        return;
      }

      // CSV file → standard parsing and mapping flow
      const { headers, rows } = parseCSVRobust(text);

      // Auto-map CSV headers to model fields (case-insensitive)
      const headerMapping = {};
      const unmappedHeaders = [];
      for (const header of headers) {
        const normalizedHeader = header.toLowerCase().trim();
        if (fieldMap[normalizedHeader]) {
          headerMapping[header] = fieldMap[normalizedHeader];
        } else {
          // Try exact match on modelKey
          const allFields = importConfig.fields || [];
          const exactMatch = allFields.find(
            f => f.modelKey.toLowerCase() === normalizedHeader
          );
          if (exactMatch) {
            headerMapping[header] = exactMatch;
          } else {
            unmappedHeaders.push(header);
          }
        }
      }

      // Map and validate each row
      const mappedRows = [];
      const errors = [];

      rows.forEach((row, index) => {
        const mapped = {};
        const rowErrors = [];

        // Map fields
        for (const [csvHeader, fieldDef] of Object.entries(headerMapping)) {
          const value = row[csvHeader]?.trim() || '';
          if (value) {
            mapped[fieldDef.modelKey] = value;
          }
        }

        // Check required fields (only from standard fields, not aliases)
        for (const field of (importConfig.fields || [])) {
          if (field.required && !mapped[field.modelKey]) {
            rowErrors.push(`Champ requis manquant: ${field.label || field.modelKey}`);
          }
        }

        // Run custom validator if provided
        if (importConfig.validate) {
          const validationErrors = importConfig.validate(mapped, row);
          if (validationErrors) {
            rowErrors.push(...(Array.isArray(validationErrors) ? validationErrors : [validationErrors]));
          }
        }

        // Run custom transform if provided
        const transformed = importConfig.transform ? importConfig.transform(mapped, row) : mapped;

        mappedRows.push({
          _lineNumber: index + 2, // 1-based, +1 for header
          _raw: row,
          _errors: rowErrors,
          ...transformed,
        });

        if (rowErrors.length > 0) {
          errors.push({ line: index + 2, data: row, errors: rowErrors });
        }
      });

      setPreview({
        headers,
        headerMapping,
        unmappedHeaders,
        rows: mappedRows,
        validRows: mappedRows.filter(r => r._errors.length === 0),
        errors,
        totalRows: mappedRows.length,
      });
      setStep('preview');
    } catch (err) {
      setPreview(null);
      setResult({
        success: false,
        message: `Erreur de lecture du fichier: ${err.message}`,
        imported: 0,
        rejected: [],
        skipped: [],
      });
      setStep('results');
    }
  }, [importConfig, fieldMap, config]);

  // After import, clear dataset cache and force-refetch so the list is up to date
  const refreshDataset = useCallback(() => {
    const dataKey = config?.dataSource?.dataKey;
    if (!dataKey) return;
    clearDatasetCache(dataKey);
    // Trigger a store-level refetch
    const fetchActionName = config?.dataSource?.fetchAction;
    if (fetchActionName) {
      const fetchFn = useApiStore.getState()[fetchActionName];
      if (fetchFn) fetchFn({}, { force: true });
    }
  }, [config]);

  // Execute the import — send valid rows to API
  const executeImport = useCallback(async () => {
    if (!preview || !importConfig) return;

    setStep('importing');
    setProgress(0);

    const validRows = preview.validRows;
    const imported = [];
    const rejected = [];
    const skipped = [];

    const apiEndpoint = importConfig.apiEndpoint || `/${configId}`;

    try {
      // If custom import handler provided, use it (with fileText + importParams)
      if (importConfig.importHandler) {
        const handlerResult = await importConfig.importHandler(validRows, {
          apiService, config, fileText, importParams,
        });
        setResult(handlerResult);
        refreshDataset();
        setStep('results');
        return;
      }

      // Otherwise, create records one by one via standard POST
      for (let i = 0; i < validRows.length; i++) {
        const row = validRows[i];
        const { _lineNumber, _raw, _errors, ...payload } = row;

        try {
          await apiService.request(apiEndpoint, {
            method: 'POST',
            body: JSON.stringify(payload),
          });
          imported.push({ line: _lineNumber, data: payload });
        } catch (err) {
          const errorMsg = err.message || 'Erreur inconnue';
          if (errorMsg.includes('duplicate') || errorMsg.includes('existe deja') || errorMsg.includes('E11000')) {
            skipped.push({ line: _lineNumber, student: Object.values(payload).slice(0, 3).join(' '), reason: 'Doublon' });
          } else {
            rejected.push({ line: _lineNumber, data: payload, errors: [errorMsg] });
          }
        }

        setProgress(Math.round(((i + 1) / validRows.length) * 100));
      }

      setResult({
        success: imported.length > 0,
        message: imported.length > 0
          ? `Import termine: ${imported.length} enregistrement(s) importe(s)`
          : 'Aucun enregistrement importe',
        imported: imported.length,
        rejected: rejected.length > 0 ? rejected : null,
        skipped: skipped.length > 0 ? skipped : null,
        total: validRows.length,
      });

      // Refresh dataset so navigating back shows updated data
      if (imported.length > 0) {
        refreshDataset();
      }
    } catch (err) {
      setResult({
        success: false,
        message: `Erreur d'import: ${err.message}`,
        imported: imported.length,
        rejected,
        skipped,
        total: validRows.length,
      });
    }

    setStep('results');
  }, [preview, importConfig, config, configId, fileText, importParams, refreshDataset]);

  // Generate CSV template from importConfig fields
  const downloadTemplate = useCallback(() => {
    if (!importConfig?.fields) return;

    const headers = importConfig.fields.map(f => f.csvKey).join(';');
    const descriptions = importConfig.fields.map(f => f.label).join(';');
    const csv = `\uFEFF${headers}\n# ${descriptions}\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${configId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [importConfig, configId]);

  // Generate JSON template from importConfig.jsonTemplate
  const downloadJsonTemplate = useCallback(() => {
    if (!importConfig?.jsonTemplate) return;

    const json = JSON.stringify(importConfig.jsonTemplate, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${configId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [importConfig, configId]);

  // Reset state
  const reset = useCallback(() => {
    setStep('upload');
    setFile(null);
    setFileText(null);
    setPreview(null);
    setResult(null);
    setProgress(0);
    // Reset importParams to initial values
    if (importConfig?.importParams) {
      const initial = {};
      for (const param of importConfig.importParams) {
        initial[param.key] = '';
      }
      setImportParams(initial);
    }
  }, [importConfig]);

  return {
    // Config
    config,
    importConfig,
    // State
    step,
    file,
    preview,
    result,
    progress,
    importParams,
    // Actions
    handleFile,
    executeImport,
    downloadTemplate,
    downloadJsonTemplate,
    reset,
    setStep,
    setImportParams,
  };
}
