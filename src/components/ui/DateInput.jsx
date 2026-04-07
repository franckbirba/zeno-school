import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Calendar, Clock, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const MONTH_NAMES = [
  'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre',
];
const DAY_NAMES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Parse YYYY-MM-DD to { year, month (0-based), day } */
function parseDate(str) {
  if (!str) return null;
  const d = new Date(str + 'T00:00:00');
  if (isNaN(d.getTime())) return null;
  return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
}

/** Format { year, month, day } → YYYY-MM-DD */
function formatISO(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Format date string for display: "23 / 03 / 2026" */
function formatDisplay(str) {
  const p = parseDate(str);
  if (!p) return '';
  return `${String(p.day).padStart(2, '0')} / ${String(p.month + 1).padStart(2, '0')} / ${p.year}`;
}

/**
 * CalendarPopover - The custom calendar grid
 */
function CalendarPopover({ value, onChange, onClose }) {
  const parsed = parseDate(value);
  const today = useMemo(() => {
    const n = new Date();
    return { year: n.getFullYear(), month: n.getMonth(), day: n.getDate() };
  }, []);

  const [viewYear, setViewYear] = useState(parsed?.year || today.year);
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? today.month);
  // 'days' | 'months' | 'years'
  const [mode, setMode] = useState('days');
  // Decade start for year grid (shows 12 years)
  const [decadeStart, setDecadeStart] = useState(() => Math.floor((parsed?.year || today.year) / 12) * 12);

  const prevMonth = useCallback(() => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }, [viewMonth]);

  const nextMonth = useCallback(() => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }, [viewMonth]);

  // Build calendar grid for days mode
  const weeks = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    let startDow = firstDay.getDay() - 1;
    if (startDow < 0) startDow = 6;

    const rows = [];
    let currentWeek = [];
    for (let i = 0; i < startDow; i++) currentWeek.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      currentWeek.push(d);
      if (currentWeek.length === 7) { rows.push(currentWeek); currentWeek = []; }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      rows.push(currentWeek);
    }
    return rows;
  }, [viewYear, viewMonth]);

  const isSelectedDay = (d) =>
    parsed && d === parsed.day && viewMonth === parsed.month && viewYear === parsed.year;
  const isToday = (d) =>
    d === today.day && viewMonth === today.month && viewYear === today.year;

  const handleSelectDay = (d) => { onChange(formatISO(viewYear, viewMonth, d)); onClose(); };
  const handleSelectMonth = (m) => { setViewMonth(m); setMode('days'); };
  const handleSelectYear = (y) => { setViewYear(y); setMode('months'); };
  const handleToday = () => { onChange(formatISO(today.year, today.month, today.day)); onClose(); };
  const handleClear = () => { onChange(''); onClose(); };

  // Header click: days → months → years
  const handleHeaderClick = () => {
    if (mode === 'days') setMode('months');
    else if (mode === 'months') { setDecadeStart(Math.floor(viewYear / 12) * 12); setMode('years'); }
  };

  // Prev/next for each mode
  const handlePrev = () => {
    if (mode === 'days') prevMonth();
    else if (mode === 'months') setViewYear(y => y - 1);
    else setDecadeStart(d => d - 12);
  };
  const handleNext = () => {
    if (mode === 'days') nextMonth();
    else if (mode === 'months') setViewYear(y => y + 1);
    else setDecadeStart(d => d + 12);
  };

  // Header label
  const headerLabel = mode === 'days'
    ? `${MONTH_NAMES[viewMonth]} ${viewYear}`
    : mode === 'months'
      ? `${viewYear}`
      : `${decadeStart} – ${decadeStart + 11}`;

  return (
    <div className="w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-5 z-50">
      {/* Header navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePrev}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft size={18} strokeWidth={2} className="text-slate-500" />
        </button>
        <button
          onClick={handleHeaderClick}
          className={`text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors ${mode === 'years' ? 'cursor-default' : 'cursor-pointer'}`}
          disabled={mode === 'years'}
        >
          {headerLabel}
        </button>
        <button
          onClick={handleNext}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
        >
          <ChevronRight size={18} strokeWidth={2} className="text-slate-500" />
        </button>
      </div>

      {/* === DAYS MODE === */}
      {mode === 'days' && (
        <>
          <div className="grid grid-cols-7 mb-2">
            {DAY_NAMES.map((d, i) => (
              <div key={i} className="text-center text-xs font-semibold text-slate-400 py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {weeks.flat().map((d, i) => (
              <div key={i} className="flex items-center justify-center py-0.5">
                {d ? (
                  <button
                    onClick={() => handleSelectDay(d)}
                    className={`w-10 h-10 flex items-center justify-center rounded-full text-sm transition-all ${
                      isSelectedDay(d)
                        ? 'bg-[var(--accent-primary)] text-white font-bold shadow-md'
                        : isToday(d)
                          ? 'ring-2 ring-[var(--accent-primary)] text-[var(--accent-primary)] font-bold'
                          : 'text-slate-700 font-medium hover:bg-slate-100'
                    }`}
                  >
                    {d}
                  </button>
                ) : (
                  <span className="w-10 h-10" />
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* === MONTHS MODE === */}
      {mode === 'months' && (
        <div className="grid grid-cols-3 gap-2">
          {MONTH_NAMES.map((name, i) => (
            <button
              key={i}
              onClick={() => handleSelectMonth(i)}
              className={`h-12 rounded-xl text-sm transition-all ${
                i === viewMonth && viewYear === (parsed?.year ?? -1)
                  ? 'bg-[var(--accent-primary)] text-white font-bold shadow-md'
                  : i === today.month && viewYear === today.year
                    ? 'ring-2 ring-[var(--accent-primary)] text-[var(--accent-primary)] font-bold'
                    : 'text-slate-700 font-medium hover:bg-slate-100'
              }`}
            >
              {name.substring(0, 3)}
            </button>
          ))}
        </div>
      )}

      {/* === YEARS MODE === */}
      {mode === 'years' && (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 12 }, (_, i) => decadeStart + i).map(y => (
            <button
              key={y}
              onClick={() => handleSelectYear(y)}
              className={`h-12 rounded-xl text-sm transition-all ${
                y === viewYear
                  ? 'bg-[var(--accent-primary)] text-white font-bold shadow-md'
                  : y === today.year
                    ? 'ring-2 ring-[var(--accent-primary)] text-[var(--accent-primary)] font-bold'
                    : 'text-slate-700 font-medium hover:bg-slate-100'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
        <button
          onClick={handleClear}
          className="text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors"
        >
          Effacer
        </button>
        <button
          onClick={handleToday}
          className="text-sm font-semibold text-[var(--accent-primary)] hover:opacity-80 transition-opacity"
        >
          Aujourd'hui
        </button>
      </div>
    </div>
  );
}

/**
 * DateInput - Custom date picker with calendar popover
 *
 * Backwards-compatible API:
 * - value: YYYY-MM-DD string
 * - onChange: receives either string or synthetic event { target: { value } }
 *
 * @param {string} value - Date string in YYYY-MM-DD format
 * @param {function} onChange - Callback with date string or event-like object
 * @param {string} label - Optional label above input
 * @param {string} placeholder - Placeholder text
 * @param {boolean} disabled - Disabled state
 */
export function DateInput({
  value,
  onChange,
  label,
  placeholder = 'JJ / MM / AAAA',
  disabled = false,
  className = ''
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  const handleChange = useCallback((dateStr) => {
    // Backwards compat: some callers expect onChange(event), others expect onChange(string)
    // Provide both via a synthetic event-like object
    if (onChange) {
      onChange({ target: { value: dateStr } });
    }
  }, [onChange]);

  const displayValue = formatDisplay(value);

  return (
    <div className={`relative ${className}`} ref={ref}>
      {label && (
        <label className="block text-sm text-[var(--text-tertiary)] font-medium mb-2">{label}</label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={`
          flex items-center gap-2.5 h-12 px-4 rounded-xl
          bg-white border border-slate-200 hover:border-slate-300
          transition-all cursor-pointer select-none
          ${open ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/20' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <Calendar size={16} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <span className={`text-base font-medium ${displayValue ? 'text-[var(--text-primary)]' : 'text-slate-400'}`}>
          {displayValue || placeholder}
        </span>
        <ChevronDown
          size={14}
          strokeWidth={2}
          className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-2 z-50">
            <CalendarPopover
              value={value}
              onChange={handleChange}
              onClose={() => setOpen(false)}
            />
          </div>
        </>
      )}
    </div>
  );
}

/**
 * TimePickerPopover - Hour and minute selector grid
 */
function TimePickerPopover({ value, onChange, onClose }) {
  const [selectedHour, selectedMinute] = (value || '09:00').split(':').map(Number);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const handleSelect = (h, m) => {
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    onChange(timeStr);
    onClose();
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 w-[280px]">
      <div className="flex gap-3">
        {/* Hours column */}
        <div className="flex-1">
          <div className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider text-center mb-2">Heure</div>
          <div className="h-48 overflow-y-auto scrollbar-none">
            <div className="flex flex-col gap-0.5">
              {hours.map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => handleSelect(h, selectedMinute)}
                  className={`w-full py-2 rounded-lg text-base font-medium transition-all ${
                    h === selectedHour
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {String(h).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Minutes column */}
        <div className="flex-1">
          <div className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider text-center mb-2">Minute</div>
          <div className="h-48 overflow-y-auto scrollbar-none">
            <div className="flex flex-col gap-0.5">
              {minutes.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelect(selectedHour, m)}
                  className={`w-full py-2 rounded-lg text-base font-medium transition-all ${
                    m === selectedMinute
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {String(m).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * TimeInput - Custom time picker with popover
 */
export function TimeInput({
  value,
  onChange,
  label,
  placeholder = 'HH:MM',
  disabled = false,
  className = ''
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  const displayValue = value || '';

  return (
    <div className={`relative ${className}`} ref={ref}>
      {label && (
        <label className="block text-sm text-[var(--text-tertiary)] font-medium mb-2">{label}</label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={`
          flex items-center gap-2.5 h-12 px-4 rounded-xl w-full
          bg-white border border-slate-200 hover:border-slate-300
          transition-all cursor-pointer select-none text-left
          ${open ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/20' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <Clock size={16} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <span className={`flex-1 text-base font-medium ${displayValue ? 'text-[var(--text-primary)]' : 'text-slate-400'}`}>
          {displayValue || placeholder}
        </span>
        <ChevronDown
          size={14}
          strokeWidth={2}
          className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-2 z-50">
            <TimePickerPopover
              value={value}
              onChange={(val) => onChange?.(val)}
              onClose={() => setOpen(false)}
            />
          </div>
        </>
      )}
    </div>
  );
}

/**
 * DateTimeInput - Combined date and time input
 */
export function DateTimeInput({
  value,
  onChange,
  label,
  disabled = false,
  className = ''
}) {
  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-medium mb-1.5">{label}</label>
      )}
      <div
        className={`
          flex items-center gap-2.5 h-11 px-4 rounded-xl
          bg-white border border-slate-200 hover:border-slate-300 transition-all
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <Calendar size={16} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <input
          type="datetime-local"
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          className="flex-1 bg-transparent text-base font-medium text-[var(--text-primary)] focus:outline-none appearance-none"
        />
      </div>
    </div>
  );
}
