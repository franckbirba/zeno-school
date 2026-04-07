import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Check, AlertCircle } from 'lucide-react';
import {
  Stack,
  Flex,
  Inline,
  Card,
  Button,
  Badge,
  Muted,
  Strong,
  Text,
  Toast,
  useToast,
} from '../../../../components/ui';

const getId = (obj) => obj._id || obj.id;

/**
 * Grade color based on /20 scale
 */
function gradeColor(value) {
  const num = parseFloat(value);
  if (isNaN(num)) return '';
  if (num >= 14) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (num >= 10) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-red-50 text-red-700 border-red-200';
}

/**
 * Saved-state color flash
 */
function cellStateClass(state) {
  if (state === 'saved') return 'ring-2 ring-emerald-300 ring-offset-1';
  if (state === 'error') return 'ring-2 ring-red-300 ring-offset-1';
  if (state === 'modified') return 'ring-1 ring-blue-200';
  return '';
}

/**
 * BulkGradeEntry - Spreadsheet-style bulk grade entry grid
 *
 * Props:
 *  - students: array of student objects
 *  - module: the module object (with gradingScale)
 *  - existingGrades: array of existing grade records for this module
 *  - onSaveAll: async (gradesMap) => void - save all grades
 *  - onSaveOne: async (studentId, gradeData) => void - save single student
 */
export default function BulkGradeEntry({
  students,
  module,
  existingGrades = [],
  onSaveAll,
  onSaveOne,
}) {
  const { toastProps, showToast } = useToast();
  const gridRef = useRef(null);

  const hasGradingScale = module?.gradingScale?.length > 0;
  const criteria = hasGradingScale ? module.gradingScale : [];

  // Build column list: either criteria from gradingScale, or a single "Note" column
  const columns = useMemo(() => {
    if (hasGradingScale) {
      return criteria.map((c, i) => ({
        id: c.name,
        label: c.name,
        weight: c.weight,
        type: c.type || 'numeric',
        index: i,
      }));
    }
    return [{ id: '__final', label: 'Note', weight: 100, type: 'numeric', index: 0 }];
  }, [criteria, hasGradingScale]);

  // Initialize grades: { studentId: { criterionId: value } }
  const [grades, setGrades] = useState(() => {
    const map = {};
    students.forEach(s => {
      const sid = getId(s);
      const existing = existingGrades.find(g => g.studentId === sid);
      map[sid] = {};

      if (hasGradingScale) {
        criteria.forEach(c => {
          map[sid][c.name] = existing?.breakdown?.[c.name] ?? '';
        });
      } else {
        map[sid].__final = existing?.grade ?? '';
      }
    });
    return map;
  });

  // Track cell states for visual feedback: { 'studentId:colId': 'saved'|'error'|'modified' }
  const [cellStates, setCellStates] = useState({});

  // Clear cell state after delay
  const clearCellState = useCallback((key, delay = 1500) => {
    setTimeout(() => {
      setCellStates(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, delay);
  }, []);

  // Handle cell value change
  const handleChange = useCallback((studentId, colId, value) => {
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [colId]: value,
      },
    }));
    const key = `${studentId}:${colId}`;
    setCellStates(prev => ({ ...prev, [key]: 'modified' }));
  }, []);

  // Calculate final grade for a student
  const calculateFinal = useCallback((studentId) => {
    const sg = grades[studentId];
    if (!sg) return null;

    if (!hasGradingScale) {
      const v = parseFloat(sg.__final);
      return isNaN(v) ? null : v;
    }

    let totalWeighted = 0;
    let totalWeight = 0;
    criteria.forEach(c => {
      const v = parseFloat(sg[c.name]);
      if (!isNaN(v) && v !== '') {
        totalWeighted += (v * c.weight) / 100;
        totalWeight += c.weight;
      }
    });
    return totalWeight > 0 ? (totalWeighted * 100 / totalWeight) : null;
  }, [grades, hasGradingScale, criteria]);

  // Handle blur: auto-save single student
  const handleBlur = useCallback(async (studentId, colId) => {
    const key = `${studentId}:${colId}`;
    if (!onSaveOne) return;

    const finalGrade = calculateFinal(studentId);
    if (finalGrade === null) return;

    try {
      await onSaveOne(studentId, {
        grade: parseFloat(finalGrade.toFixed(2)),
        breakdown: grades[studentId],
      });
      setCellStates(prev => ({ ...prev, [key]: 'saved' }));
      clearCellState(key);
    } catch {
      setCellStates(prev => ({ ...prev, [key]: 'error' }));
      clearCellState(key, 3000);
    }
  }, [onSaveOne, calculateFinal, grades, clearCellState]);

  // Keyboard navigation: Tab = next column, Enter = next row
  const handleKeyDown = useCallback((e, rowIdx, colIdx) => {
    const totalCols = columns.length;
    const totalRows = students.length;

    if (e.key === 'Enter') {
      e.preventDefault();
      // Move to same column, next row
      const nextRow = (rowIdx + 1) % totalRows;
      const nextInput = gridRef.current?.querySelector(
        `[data-row="${nextRow}"][data-col="${colIdx}"]`
      );
      nextInput?.focus();
      nextInput?.select();
    } else if (e.key === 'Tab' && !e.shiftKey) {
      // Default Tab moves to next column, wrapping to next row
      if (colIdx < totalCols - 1) {
        e.preventDefault();
        const nextInput = gridRef.current?.querySelector(
          `[data-row="${rowIdx}"][data-col="${colIdx + 1}"]`
        );
        nextInput?.focus();
        nextInput?.select();
      } else if (rowIdx < totalRows - 1) {
        e.preventDefault();
        const nextInput = gridRef.current?.querySelector(
          `[data-row="${rowIdx + 1}"][data-col="0"]`
        );
        nextInput?.focus();
        nextInput?.select();
      }
    } else if (e.key === 'Tab' && e.shiftKey) {
      if (colIdx > 0) {
        e.preventDefault();
        const prevInput = gridRef.current?.querySelector(
          `[data-row="${rowIdx}"][data-col="${colIdx - 1}"]`
        );
        prevInput?.focus();
        prevInput?.select();
      } else if (rowIdx > 0) {
        e.preventDefault();
        const prevInput = gridRef.current?.querySelector(
          `[data-row="${rowIdx - 1}"][data-col="${columns.length - 1}"]`
        );
        prevInput?.focus();
        prevInput?.select();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextRow = Math.min(rowIdx + 1, totalRows - 1);
      const nextInput = gridRef.current?.querySelector(
        `[data-row="${nextRow}"][data-col="${colIdx}"]`
      );
      nextInput?.focus();
      nextInput?.select();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevRow = Math.max(rowIdx - 1, 0);
      const prevInput = gridRef.current?.querySelector(
        `[data-row="${prevRow}"][data-col="${colIdx}"]`
      );
      prevInput?.focus();
      prevInput?.select();
    }
  }, [columns.length, students.length]);

  // Compute stats
  const stats = useMemo(() => {
    const finals = students
      .map(s => calculateFinal(getId(s)))
      .filter(v => v !== null);

    const total = students.length;
    const graded = finals.length;
    const pct = total > 0 ? Math.round((graded / total) * 100) : 0;
    const avg = finals.length > 0
      ? (finals.reduce((a, b) => a + b, 0) / finals.length)
      : null;

    // Per-column averages
    const colAvg = {};
    columns.forEach(col => {
      const vals = students
        .map(s => parseFloat(grades[getId(s)]?.[col.id]))
        .filter(v => !isNaN(v));
      colAvg[col.id] = vals.length > 0
        ? (vals.reduce((a, b) => a + b, 0) / vals.length)
        : null;
    });

    return { total, graded, pct, avg, colAvg };
  }, [students, grades, columns, calculateFinal]);

  // Handle save all
  const [saving, setSaving] = useState(false);
  const handleSaveAll = async () => {
    if (!onSaveAll) return;
    setSaving(true);
    try {
      const gradesMap = {};
      students.forEach(s => {
        const sid = getId(s);
        const finalGrade = calculateFinal(sid);
        if (finalGrade !== null) {
          gradesMap[sid] = {
            grade: parseFloat(finalGrade.toFixed(2)),
            breakdown: grades[sid],
          };
        }
      });
      await onSaveAll(gradesMap);
      showToast('Toutes les notes ont ete enregistrees', 'success');
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Validate input: clamp to 0-20
  const validateAndSet = useCallback((studentId, colId, rawValue) => {
    const value = rawValue.replace(',', '.');
    // Allow empty or partial input
    if (value === '' || value === '.') {
      handleChange(studentId, colId, value);
      return;
    }
    const num = parseFloat(value);
    if (isNaN(num)) return;
    // Allow typing freely but clamp on save
    handleChange(studentId, colId, value);
  }, [handleChange]);

  return (
    <Stack gap={3}>
      {/* Status bar */}
      <Flex justify="between" align="center" className="px-1">
        <Inline gap={4}>
          <Inline gap={2}>
            <Strong className="text-lg">{stats.graded}</Strong>
            <Muted>/ {stats.total} notes saisies</Muted>
          </Inline>
          <Badge variant={stats.pct === 100 ? 'success' : stats.pct > 50 ? 'warning' : 'default'}>
            {stats.pct}%
          </Badge>
          {stats.avg !== null && (
            <Inline gap={1}>
              <Muted>Moyenne:</Muted>
              <Strong>{stats.avg.toFixed(2)}</Strong>
            </Inline>
          )}
        </Inline>
        <Button
          variant="primary-solid"
          icon={Check}
          onClick={handleSaveAll}
          disabled={saving || stats.graded === 0}
        >
          {saving ? 'Enregistrement...' : 'Enregistrer tout'}
        </Button>
      </Flex>

      {/* Legend */}
      <Flex gap={4} className="px-1">
        <Inline gap={1}>
          <span className="inline-block w-3 h-3 rounded bg-emerald-100 border border-emerald-300" />
          <Muted className="text-xs">&ge;14</Muted>
        </Inline>
        <Inline gap={1}>
          <span className="inline-block w-3 h-3 rounded bg-amber-100 border border-amber-300" />
          <Muted className="text-xs">10-14</Muted>
        </Inline>
        <Inline gap={1}>
          <span className="inline-block w-3 h-3 rounded bg-red-100 border border-red-300" />
          <Muted className="text-xs">&lt;10</Muted>
        </Inline>
        <Muted className="text-xs ml-2">Tab = colonne suivante, Entrée = ligne suivante, Flèches = navigation</Muted>
      </Flex>

      {/* Spreadsheet grid */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto" ref={gridRef}>
          <table className="w-full border-collapse">
            {/* Header */}
            <thead>
              <tr className="bg-[var(--bg-surface)]">
                <th className="sticky left-0 z-10 bg-[var(--bg-surface)] py-3 px-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[200px] border-r border-[var(--border-default)]">
                  Etudiant
                </th>
                {columns.map(col => (
                  <th
                    key={col.id}
                    className="py-3 px-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[100px]"
                  >
                    <Stack gap={0} className="items-center">
                      <Text className="text-xs font-semibold text-[var(--text-secondary)]">{col.label}</Text>
                      {hasGradingScale && (
                        <Muted className="text-[10px]">{col.weight}%</Muted>
                      )}
                    </Stack>
                  </th>
                ))}
                <th className="py-3 px-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[80px] border-l border-[var(--border-default)]">
                  Final
                </th>
              </tr>
            </thead>

            {/* Body */}
            <tbody>
              {students.map((student, rowIdx) => {
                const sid = getId(student);
                const finalGrade = calculateFinal(sid);
                const isComplete = finalGrade !== null;

                return (
                  <tr
                    key={sid}
                    className={`${rowIdx % 2 === 0 ? 'bg-[var(--bg-card)]' : 'bg-[var(--bg-surface)]/50'} hover:bg-[var(--accent-container)]/5 transition-colors`}
                  >
                    {/* Student name - sticky first column */}
                    <td className="sticky left-0 z-10 py-2 px-4 border-r border-[var(--border-default)] min-w-[200px]"
                      style={{ backgroundColor: rowIdx % 2 === 0 ? 'var(--bg-card)' : 'var(--bg-surface)' }}
                    >
                      <Stack gap={0}>
                        <Text className="text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">
                          {student.lastName} {student.firstName}
                        </Text>
                        <Muted className="text-xs">{student.matricule}</Muted>
                      </Stack>
                    </td>

                    {/* Grade cells */}
                    {columns.map((col, colIdx) => {
                      const cellKey = `${sid}:${col.id}`;
                      const value = grades[sid]?.[col.id] ?? '';
                      const state = cellStates[cellKey];

                      return (
                        <td key={col.id} className="py-1.5 px-1.5 text-center">
                          <input
                            type="text"
                            inputMode="decimal"
                            data-row={rowIdx}
                            data-col={colIdx}
                            value={value}
                            onChange={(e) => validateAndSet(sid, col.id, e.target.value)}
                            onBlur={() => handleBlur(sid, col.id)}
                            onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                            onFocus={(e) => e.target.select()}
                            placeholder="--"
                            className={`
                              w-full max-w-[80px] mx-auto py-1.5 px-2 text-center text-sm font-medium
                              rounded-md border border-[var(--border-default)]
                              focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent
                              transition-all duration-200
                              ${value !== '' ? gradeColor(value) : 'bg-[var(--bg-card)] text-[var(--text-primary)]'}
                              ${cellStateClass(state)}
                            `}
                          />
                        </td>
                      );
                    })}

                    {/* Final grade column */}
                    <td className="py-2 px-3 text-center border-l border-[var(--border-default)]">
                      {finalGrade !== null ? (
                        <Badge
                          variant={finalGrade >= 14 ? 'success' : finalGrade >= 10 ? 'warning' : 'error'}
                          className="font-mono"
                        >
                          {finalGrade.toFixed(1)}
                        </Badge>
                      ) : (
                        <Muted className="text-xs">--</Muted>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Footer: averages row */}
            <tfoot>
              <tr className="bg-[var(--bg-surface)] border-t-2 border-[var(--border-default)]">
                <td className="sticky left-0 z-10 bg-[var(--bg-surface)] py-3 px-4 border-r border-[var(--border-default)]">
                  <Strong className="text-xs uppercase tracking-wider">Moyenne classe</Strong>
                </td>
                {columns.map(col => (
                  <td key={col.id} className="py-3 px-3 text-center">
                    {stats.colAvg[col.id] !== null ? (
                      <Strong className={`text-sm ${
                        stats.colAvg[col.id] >= 14 ? 'text-emerald-600' :
                        stats.colAvg[col.id] >= 10 ? 'text-amber-600' :
                        'text-red-600'
                      }`}>
                        {stats.colAvg[col.id].toFixed(1)}
                      </Strong>
                    ) : (
                      <Muted className="text-xs">--</Muted>
                    )}
                  </td>
                ))}
                <td className="py-3 px-3 text-center border-l border-[var(--border-default)]">
                  {stats.avg !== null ? (
                    <Strong className={`text-sm font-mono ${
                      stats.avg >= 14 ? 'text-emerald-600' :
                      stats.avg >= 10 ? 'text-amber-600' :
                      'text-red-600'
                    }`}>
                      {stats.avg.toFixed(1)}
                    </Strong>
                  ) : (
                    <Muted className="text-xs">--</Muted>
                  )}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
      <Toast {...toastProps} />
    </Stack>
  );
}
