import React, { useState, useMemo, useCallback, useRef } from 'react';
import { CheckCircle, Circle } from 'lucide-react';
import {
  Stack,
  Card,
  Muted,
  Strong,
  Text,
} from '../../../../components/ui';
import LetterGradeBadge from './LetterGradeBadge';

const getId = (obj) => obj._id || obj.id;

/**
 * Score color based on percentage of max value
 */
function scoreColor(value, maxValue) {
  const num = parseFloat(value);
  if (isNaN(num) || maxValue <= 0) return '';
  const pct = num / maxValue;
  if (pct >= 0.7) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (pct >= 0.4) return 'bg-amber-50 text-amber-700 border-amber-200';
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
 * BaremeSpreadsheet - Spreadsheet for barème criteria entry with block grouping
 *
 * Props:
 *  - students: [{ id, name }]
 *  - criteria: [{ name, category, requiresValidation, requiresValue, maxValue, weight, block }]
 *  - scores: { [studentId]: { [criterionName]: { value, validated } } }
 *  - onScoreChange: (studentId, criterionName, { value, validated }) => void
 *  - gradePreview: { [studentId]: { letterGrade, skillsValidated, totalSkills, ghost } }
 */
export default function BaremeSpreadsheet({
  students = [],
  criteria = [],
  scores = {},
  onScoreChange,
  gradePreview = {},
}) {
  const gridRef = useRef(null);
  const [cellStates, setCellStates] = useState({});

  // Group criteria by block
  const blocks = useMemo(() => {
    const blockMap = new Map();
    criteria.forEach((c, idx) => {
      const block = c.block || c.category || 'General';
      if (!blockMap.has(block)) {
        blockMap.set(block, []);
      }
      blockMap.get(block).push({ ...c, _globalIdx: idx });
    });
    return Array.from(blockMap.entries()).map(([name, items]) => ({ name, criteria: items }));
  }, [criteria]);

  // Flat ordered criteria for keyboard navigation
  const flatCriteria = useMemo(() => blocks.flatMap(b => b.criteria), [blocks]);

  // Total columns for header span calculation
  const totalCols = flatCriteria.length;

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

  // Handle value change
  const handleValueChange = useCallback((studentId, criterionName, rawValue, maxValue) => {
    const value = rawValue.replace(',', '.');
    if (value === '' || value === '.') {
      const existing = scores[studentId]?.[criterionName] || {};
      onScoreChange(studentId, criterionName, { ...existing, value: '' });
      setCellStates(prev => ({ ...prev, [`${studentId}:${criterionName}`]: 'modified' }));
      return;
    }
    const num = parseFloat(value);
    if (isNaN(num)) return;
    const existing = scores[studentId]?.[criterionName] || {};
    onScoreChange(studentId, criterionName, { ...existing, value });
    setCellStates(prev => ({ ...prev, [`${studentId}:${criterionName}`]: 'modified' }));
  }, [scores, onScoreChange]);

  // Handle validation toggle
  const handleValidationToggle = useCallback((studentId, criterionName) => {
    const existing = scores[studentId]?.[criterionName] || {};
    const newValidated = !existing.validated;
    onScoreChange(studentId, criterionName, { ...existing, validated: newValidated });
    const key = `${studentId}:${criterionName}`;
    setCellStates(prev => ({ ...prev, [key]: 'saved' }));
    clearCellState(key);
  }, [scores, onScoreChange, clearCellState]);

  // Handle blur for auto-save feedback
  const handleBlur = useCallback((studentId, criterionName) => {
    const key = `${studentId}:${criterionName}`;
    const state = cellStates[key];
    if (state === 'modified') {
      setCellStates(prev => ({ ...prev, [key]: 'saved' }));
      clearCellState(key);
    }
  }, [cellStates, clearCellState]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e, rowIdx, colIdx) => {
    const totalRows = students.length;

    if (e.key === 'Enter') {
      e.preventDefault();
      const nextRow = (rowIdx + 1) % totalRows;
      const nextInput = gridRef.current?.querySelector(
        `[data-row="${nextRow}"][data-col="${colIdx}"]`
      );
      nextInput?.focus();
      nextInput?.select();
    } else if (e.key === 'Tab' && !e.shiftKey) {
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
          `[data-row="${rowIdx - 1}"][data-col="${totalCols - 1}"]`
        );
        prevInput?.focus();
        prevInput?.select();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextRow = Math.min(rowIdx + 1, totalRows - 1);
      gridRef.current?.querySelector(`[data-row="${nextRow}"][data-col="${colIdx}"]`)?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevRow = Math.max(rowIdx - 1, 0);
      gridRef.current?.querySelector(`[data-row="${prevRow}"][data-col="${colIdx}"]`)?.focus();
    }
  }, [totalCols, students.length]);

  // Per-criterion averages
  const colAverages = useMemo(() => {
    const avgs = {};
    flatCriteria.forEach(c => {
      const vals = students
        .map(s => parseFloat(scores[getId(s)]?.[c.name]?.value))
        .filter(v => !isNaN(v));
      avgs[c.name] = vals.length > 0
        ? (vals.reduce((a, b) => a + b, 0) / vals.length)
        : null;
    });
    return avgs;
  }, [students, scores, flatCriteria]);

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto" ref={gridRef}>
        <table className="w-full border-collapse">
          {/* Block group header row */}
          <thead>
            <tr className="bg-[var(--bg-surface-high)]">
              <th
                className="sticky left-0 z-20 bg-[var(--bg-surface-high)] py-2 px-4 text-left min-w-[200px] border-r border-b border-[var(--border-default)]"
                rowSpan={2}
              >
                <Text className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  Etudiant
                </Text>
              </th>
              {blocks.map((block) => (
                <th
                  key={block.name}
                  colSpan={block.criteria.length}
                  className="py-2 px-2 text-center text-xs font-bold uppercase tracking-wider border-b border-l border-[var(--border-default)] bg-[var(--bg-surface-high)] text-[var(--text-secondary)]"
                >
                  {block.name}
                </th>
              ))}
              <th
                className="sticky right-0 z-20 bg-[var(--bg-surface-high)] py-2 px-3 text-center min-w-[140px] border-l border-b border-[var(--border-default)]"
                rowSpan={2}
              >
                <Text className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  Preview
                </Text>
              </th>
            </tr>

            {/* Criterion sub-header row */}
            <tr className="bg-[var(--bg-surface)]">
              {flatCriteria.map((c, idx) => (
                <th
                  key={c.name}
                  className={`py-2 px-2 text-center min-w-[100px] border-b border-[var(--border-default)] ${
                    idx === 0 || (blocks.find(b => b.criteria[0]?.name === c.name)) ? 'border-l border-[var(--border-default)]' : ''
                  }`}
                >
                  <Stack gap={0} className="items-center">
                    <Text className="text-[10px] font-semibold text-[var(--text-secondary)] leading-tight">
                      {c.name}
                    </Text>
                    <Muted className="text-[9px]">
                      {c.requiresValue !== false ? `/${c.maxValue || 10}` : ''}
                      {c.weight ? ` (${c.weight}%)` : ''}
                    </Muted>
                    {c.requiresValidation && (
                      <Muted className="text-[9px] text-indigo-500">+ valid.</Muted>
                    )}
                  </Stack>
                </th>
              ))}
            </tr>
          </thead>

          {/* Body */}
          <tbody>
            {students.map((student, rowIdx) => {
              const sid = getId(student);
              const preview = gradePreview[sid];
              const studentScores = scores[sid] || {};

              return (
                <tr
                  key={sid}
                  className={`${rowIdx % 2 === 0 ? 'bg-[var(--bg-card)]' : 'bg-[var(--bg-surface)]/50'} hover:bg-[var(--accent-container)]/5 transition-colors`}
                >
                  {/* Sticky student name */}
                  <td
                    className="sticky left-0 z-10 py-2 px-4 border-r border-[var(--border-default)] min-w-[200px]"
                    style={{ backgroundColor: rowIdx % 2 === 0 ? 'var(--bg-card)' : 'var(--bg-surface)' }}
                  >
                    <Text className="text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {student.name || `${student.lastName || ''} ${student.firstName || ''}`.trim() || '—'}
                    </Text>
                  </td>

                  {/* Criteria cells */}
                  {flatCriteria.map((c, colIdx) => {
                    const cellKey = `${sid}:${c.name}`;
                    const cellScore = studentScores[c.name] || {};
                    const state = cellStates[cellKey];
                    const maxVal = c.maxValue || 10;
                    const showValue = c.requiresValue !== false;
                    const showValidation = c.requiresValidation;

                    return (
                      <td key={c.name} className="py-1.5 px-1 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {showValue && (
                            <input
                              type="text"
                              inputMode="decimal"
                              data-row={rowIdx}
                              data-col={colIdx}
                              value={cellScore.value ?? ''}
                              onChange={(e) => handleValueChange(sid, c.name, e.target.value, maxVal)}
                              onBlur={() => handleBlur(sid, c.name)}
                              onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                              onFocus={(e) => e.target.select()}
                              placeholder="--"
                              className={`
                                w-full max-w-[60px] py-1.5 px-1.5 text-center text-sm font-medium
                                rounded-md border border-[var(--border-default)]
                                focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent
                                transition-all duration-200
                                ${cellScore.value !== '' && cellScore.value != null ? scoreColor(cellScore.value, maxVal) : 'bg-[var(--bg-card)] text-[var(--text-primary)]'}
                                ${cellStateClass(state)}
                              `}
                            />
                          )}
                          {showValidation && (
                            <button
                              type="button"
                              onClick={() => handleValidationToggle(sid, c.name)}
                              className={`
                                flex-shrink-0 p-0.5 rounded transition-colors
                                ${cellScore.validated
                                  ? 'text-emerald-600 hover:text-emerald-700'
                                  : 'text-gray-300 hover:text-gray-400'
                                }
                              `}
                              title={cellScore.validated ? 'Validé' : 'Non validé'}
                            >
                              {cellScore.validated
                                ? <CheckCircle size={16} />
                                : <Circle size={16} />
                              }
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}

                  {/* Sticky preview column */}
                  <td
                    className="sticky right-0 z-10 py-2 px-3 text-center border-l border-[var(--border-default)]"
                    style={{ backgroundColor: rowIdx % 2 === 0 ? 'var(--bg-card)' : 'var(--bg-surface)' }}
                  >
                    {preview ? (
                      <div className="flex items-center justify-center gap-2">
                        <LetterGradeBadge grade={preview.letterGrade} ghost={preview.ghost} size="sm" />
                        <Muted className="text-xs whitespace-nowrap">
                          {preview.skillsValidated}/{preview.totalSkills}
                        </Muted>
                      </div>
                    ) : (
                      <Muted className="text-xs">--</Muted>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {/* Footer: per-criterion averages */}
          <tfoot>
            <tr className="bg-[var(--bg-surface)] border-t-2 border-[var(--border-default)]">
              <td className="sticky left-0 z-10 bg-[var(--bg-surface)] py-3 px-4 border-r border-[var(--border-default)]">
                <Strong className="text-xs uppercase tracking-wider">Moyenne</Strong>
              </td>
              {flatCriteria.map(c => {
                const avg = colAverages[c.name];
                const maxVal = c.maxValue || 10;
                return (
                  <td key={c.name} className="py-3 px-2 text-center">
                    {avg !== null ? (
                      <Strong className={`text-sm ${
                        avg / maxVal >= 0.7 ? 'text-emerald-600' :
                        avg / maxVal >= 0.4 ? 'text-amber-600' :
                        'text-red-600'
                      }`}>
                        {avg.toFixed(1)}
                      </Strong>
                    ) : (
                      <Muted className="text-xs">--</Muted>
                    )}
                  </td>
                );
              })}
              <td className="sticky right-0 z-10 bg-[var(--bg-surface)] py-3 px-3 text-center border-l border-[var(--border-default)]">
                <Muted className="text-xs">--</Muted>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  );
}
