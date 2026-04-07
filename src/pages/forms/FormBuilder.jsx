import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Type, Mail, Phone, Hash, Calendar, AlignLeft, List, CheckSquare,
  Circle, Upload, Star, Sliders, Minus, FileText, ClipboardList,
  Plus, GripVertical, Trash2, Copy, ChevronDown, ChevronRight, Settings,
  Save, Send, ArrowLeft, Clock, BarChart3, X, MoreHorizontal,
  Eye, Pencil, Move, Shield, Zap, SlidersHorizontal,
  Share2, Palette, GitBranch, PanelRight, Columns
} from 'lucide-react';
import {
  Button, IconButton, Input, Select, Textarea, Badge, NumberInput, Checkbox,
  Tabs, Tab, FormField, useToast, LoadingState, SearchableSelect
} from '../../components/ui';
import { apiUrl } from '../../config/api';
import FormFlowView from './FormFlowView';

// ─── FIELD TYPE CATALOG ─────────────────────────────────────────────
const FIELD_TYPES = [
  { type: 'text', label: 'Texte', icon: Type, category: 'basic' },
  { type: 'email', label: 'Email', icon: Mail, category: 'basic' },
  { type: 'phone', label: 'Telephone', icon: Phone, category: 'basic' },
  { type: 'number', label: 'Nombre', icon: Hash, category: 'basic' },
  { type: 'date', label: 'Date', icon: Calendar, category: 'basic' },
  { type: 'textarea', label: 'Zone de texte', icon: AlignLeft, category: 'basic' },
  { type: 'select', label: 'Liste', icon: List, category: 'choice' },
  { type: 'multiselect', label: 'Multi-select', icon: CheckSquare, category: 'choice' },
  { type: 'radio', label: 'Choix unique', icon: Circle, category: 'choice' },
  { type: 'checkbox', label: 'Cases', icon: CheckSquare, category: 'choice' },
  { type: 'file', label: 'Fichier', icon: Upload, category: 'advanced' },
  { type: 'rating', label: 'Etoiles', icon: Star, category: 'advanced' },
  { type: 'scale', label: 'Echelle', icon: Sliders, category: 'advanced' },
  { type: 'quiz', label: 'Quiz / QCM', icon: ClipboardList, category: 'advanced' },
  { type: 'section_header', label: 'Titre section', icon: FileText, category: 'layout' },
  { type: 'divider', label: 'Separateur', icon: Minus, category: 'layout' },
  { type: 'description', label: 'Texte libre', icon: AlignLeft, category: 'layout' },
];

const CATEGORIES = { basic: 'Basique', choice: 'Choix', advanced: 'Avance', layout: 'Mise en page' };

const CONTEXT_OPTIONS = [
  { value: 'admission', label: 'Admission' }, { value: 'registration', label: 'Inscription' },
  { value: 'satisfaction', label: 'Satisfaction' }, { value: 'campus_life', label: 'Vie campus' },
  { value: 'feedback', label: 'Feedback' }, { value: 'event', label: 'Evenement' },
  { value: 'nps', label: 'NPS' }, { value: 'other', label: 'Autre' },
];

const TARGET_OPTIONS = [
  { value: 'all', label: 'Tous' }, { value: 'candidate', label: 'Candidats' },
  { value: 'student', label: 'Etudiants' }, { value: 'parent', label: 'Parents' },
  { value: 'partner', label: 'Partenaires' }, { value: 'alumni', label: 'Alumni' },
  { value: 'staff', label: 'Staff' },
];

// ─── HELPERS ────────────────────────────────────────────────────────
let _c = 0;
const uid = () => `f_${Date.now()}_${++_c}`;

function createField(type) {
  const ft = FIELD_TYPES.find(f => f.type === type);
  const field = {
    fieldId: uid(), type,
    label: ft?.label || 'Nouveau champ',
    placeholder: '', helpText: '',
    validation: { required: false },
    options: ['select', 'multiselect', 'radio', 'checkbox'].includes(type)
      ? [{ label: 'Option 1', value: 'option_1', isCorrect: false }, { label: 'Option 2', value: 'option_2', isCorrect: false }]
      : [],
    points: 1, width: 'full',
    scaleMin: 1, scaleMax: 10, scaleMinLabel: '', scaleMaxLabel: '',
    conditions: [],
  };
  if (type === 'quiz') {
    field.quizId = '';
    field.requirePassing = false;
    field.minScore = 50;
  }
  return field;
}

// ─── FLOATING ADD MENU ──────────────────────────────────────────────
function AddFieldMenu({ onAdd, position = 'bottom' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div className="relative flex justify-center" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`group flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ${
          open
            ? 'bg-[var(--accent-primary)] text-white scale-110'
            : 'bg-transparent text-[var(--text-muted)] hover:bg-[var(--accent-primary)] hover:text-white hover:scale-110'
        }`}
      >
        <Plus size={20} strokeWidth={2.5} />
      </button>

      {open && (
        <div className={`absolute z-50 ${position === 'top' ? 'bottom-10' : 'top-10'} left-1/2 -translate-x-1/2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-xl p-4 min-w-[380px] animate-in`}>
          <div className="grid grid-cols-4 gap-1.5">
            {FIELD_TYPES.map(ft => (
              <button
                key={ft.type}
                onClick={() => { onAdd(ft.type); setOpen(false); }}
                className="flex flex-col items-center gap-1.5 p-4 rounded-xl text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/5 transition-colors"
                title={ft.label}
              >
                <ft.icon size={24} />
                <span className="text-base font-medium leading-tight text-center">{ft.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── INLINE FIELD CONFIG (Tabbed) ───────────────────────────────────
function FieldConfig({ field, onChange, onDelete, onDuplicate, isQuizMode, onClose }) {
  const [tab, setTab] = useState('general');
  const [quizOptions, setQuizOptions] = useState([]);

  const set = (key, val) => onChange({ ...field, [key]: val });
  const setVal = (key, val) => onChange({ ...field, validation: { ...field.validation, [key]: val } });

  // Load available quizzes when field type is 'quiz'
  useEffect(() => {
    if (field.type !== 'quiz') return;
    fetch(apiUrl('quizzes/quizzes'))
      .then(r => r.json())
      .then(data => {
        const list = Array.isArray(data) ? data : data.data || [];
        setQuizOptions(list.map(q => ({ label: q.name, value: q._id, description: q.description })));
      })
      .catch(() => setQuizOptions([]));
  }, [field.type]);

  const updateOption = (i, key, val) => {
    const opts = [...field.options];
    opts[i] = { ...opts[i], [key]: val };
    if (key === 'label') opts[i].value = val.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    onChange({ ...field, options: opts });
  };

  const hasOptions = ['select', 'multiselect', 'radio', 'checkbox'].includes(field.type);
  const isLayout = ['section_header', 'divider', 'description'].includes(field.type);

  return (
    <div className="h-full bg-[var(--bg-primary)] overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-center border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 px-2">
        {[
          { id: 'general', label: 'General', icon: Pencil },
          ...(!isLayout ? [{ id: 'validation', label: 'Validation', icon: Shield }] : []),
          ...(hasOptions ? [{ id: 'options', label: 'Options', icon: List }] : []),
          ...(!isLayout ? [{ id: 'logic', label: 'Logique', icon: Zap }] : []),
          ...(isQuizMode && !isLayout ? [{ id: 'quiz', label: 'Quiz', icon: Star }] : []),
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3.5 py-3 text-base font-medium transition-colors border-b-2 ${
              tab === t.id
                ? 'text-[var(--accent-primary)] border-[var(--accent-primary)]'
                : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text-primary)]'
            }`}
          >
            <t.icon size={18} />
            {t.label}
          </button>
        ))}
        <div className="flex-1" />
        <div className="flex items-center gap-0.5 pr-1">
          <IconButton icon={Copy} variant="ghost" onClick={() => onDuplicate(field.fieldId)} title="Dupliquer" />
          <IconButton icon={Trash2} variant="ghost" onClick={onDelete} title="Supprimer" />
          <IconButton icon={X} variant="ghost" onClick={onClose} title="Fermer" />
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* GENERAL TAB */}
        {tab === 'general' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Libelle">
                <Input value={field.label} onChange={e => set('label', e.target.value)} />
              </FormField>
              {!isLayout && (
                <FormField label="Placeholder">
                  <Input value={field.placeholder || ''} onChange={e => set('placeholder', e.target.value)} />
                </FormField>
              )}
            </div>
            {!isLayout && (
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Texte d'aide">
                  <Input value={field.helpText || ''} onChange={e => set('helpText', e.target.value)} />
                </FormField>
                <FormField label="Largeur">
                  <Select value={field.width || 'full'} onChange={e => set('width', e.target.value)}>
                    <option value="full">Pleine largeur</option>
                    <option value="half">Demi largeur</option>
                  </Select>
                </FormField>
              </div>
            )}
            {field.type === 'scale' && (
              <div className="grid grid-cols-4 gap-2">
                <FormField label="Min"><NumberInput value={field.scaleMin || 1} onChange={v => set('scaleMin', v)} /></FormField>
                <FormField label="Max"><NumberInput value={field.scaleMax || 10} onChange={v => set('scaleMax', v)} /></FormField>
                <FormField label="Label min"><Input value={field.scaleMinLabel || ''} onChange={e => set('scaleMinLabel', e.target.value)} /></FormField>
                <FormField label="Label max"><Input value={field.scaleMaxLabel || ''} onChange={e => set('scaleMaxLabel', e.target.value)} /></FormField>
              </div>
            )}
            {field.type === 'quiz' && (
              <div className="space-y-3">
                <FormField label="Quiz a integrer">
                  <SearchableSelect
                    value={field.quizId || ''}
                    onChange={v => set('quizId', v)}
                    options={quizOptions}
                    placeholder="Selectionner un quiz..."
                    searchPlaceholder="Rechercher un quiz..."
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Checkbox
                      checked={field.requirePassing || false}
                      onChange={v => set('requirePassing', v)}
                      label="Score minimum requis"
                    />
                  </div>
                  {field.requirePassing && (
                    <FormField label="Score min (%)">
                      <NumberInput
                        value={field.minScore || 50}
                        onChange={v => set('minScore', v)}
                        min={0}
                        max={100}
                      />
                    </FormField>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* VALIDATION TAB */}
        {tab === 'validation' && (
          <div className="space-y-3">
            <Checkbox checked={field.validation?.required || false} onChange={v => setVal('required', v)} label="Champ obligatoire" />
            {['text', 'email', 'phone', 'textarea'].includes(field.type) && (
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Min caracteres"><NumberInput value={field.validation?.minLength || ''} onChange={v => setVal('minLength', v)} min={0} /></FormField>
                <FormField label="Max caracteres"><NumberInput value={field.validation?.maxLength || ''} onChange={v => setVal('maxLength', v)} min={0} /></FormField>
              </div>
            )}
            {field.type === 'number' && (
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Valeur min"><NumberInput value={field.validation?.min ?? ''} onChange={v => setVal('min', v)} /></FormField>
                <FormField label="Valeur max"><NumberInput value={field.validation?.max ?? ''} onChange={v => setVal('max', v)} /></FormField>
              </div>
            )}
          </div>
        )}

        {/* OPTIONS TAB */}
        {tab === 'options' && hasOptions && (
          <div className="space-y-2">
            {field.options?.map((opt, i) => (
              <div key={i} className="flex items-center gap-2 group">
                {isQuizMode && (
                  <Checkbox checked={opt.isCorrect || false} onChange={v => updateOption(i, 'isCorrect', v)} />
                )}
                <span className="text-xs text-[var(--text-muted)] w-5 text-right">{i + 1}.</span>
                <Input
                  value={opt.label}
                  onChange={e => updateOption(i, 'label', e.target.value)}
                  className="flex-1"
                  placeholder={`Option ${i + 1}`}
                />
                <button
                  onClick={() => onChange({ ...field, options: field.options.filter((_, j) => j !== i) })}
                  className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--accent-error)] transition-opacity"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const idx = (field.options?.length || 0) + 1;
                onChange({ ...field, options: [...(field.options || []), { label: `Option ${idx}`, value: `option_${idx}`, isCorrect: false }] });
              }}
              className="flex items-center gap-1.5 text-xs text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] font-medium mt-1"
            >
              <Plus size={16} /> Ajouter une option
            </button>
          </div>
        )}

        {/* LOGIC TAB */}
        {tab === 'logic' && (
          <div className="space-y-2">
            <p className="text-xs text-[var(--text-muted)]">Afficher ce champ uniquement si :</p>
            {(field.conditions || []).map((cond, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={cond.fieldId || ''} placeholder="ID champ" className="w-28"
                  onChange={e => { const c = [...(field.conditions || [])]; c[i] = { ...c[i], fieldId: e.target.value }; set('conditions', c); }} />
                <Select value={cond.operator || 'equals'} className="w-24"
                  onChange={e => { const c = [...(field.conditions || [])]; c[i] = { ...c[i], operator: e.target.value }; set('conditions', c); }}>
                  <option value="equals">=</option>
                  <option value="not_equals">≠</option>
                  <option value="contains">contient</option>
                  <option value="is_empty">vide</option>
                  <option value="is_not_empty">non vide</option>
                </Select>
                <Input value={cond.value || ''} placeholder="Valeur" className="flex-1"
                  onChange={e => { const c = [...(field.conditions || [])]; c[i] = { ...c[i], value: e.target.value }; set('conditions', c); }} />
                <button onClick={() => set('conditions', field.conditions.filter((_, j) => j !== i))}
                  className="text-[var(--text-muted)] hover:text-[var(--accent-error)]"><X size={18} /></button>
              </div>
            ))}
            <button onClick={() => set('conditions', [...(field.conditions || []), { fieldId: '', operator: 'equals', value: '' }])}
              className="flex items-center gap-1.5 text-xs text-[var(--accent-primary)] font-medium">
              <Plus size={16} /> Ajouter une condition
            </button>
          </div>
        )}

        {/* QUIZ TAB */}
        {tab === 'quiz' && isQuizMode && (
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Points"><NumberInput value={field.points || 1} onChange={v => set('points', v)} min={1} /></FormField>
            <FormField label="Explication"><Textarea value={field.explanation || ''} onChange={e => set('explanation', e.target.value)} rows={2} /></FormField>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── FIELD CARD ─────────────────────────────────────────────────────
function FieldCard({ field, isSelected, isQuizMode, onClick, onDragStart, onDragOver, onDrop }) {
  const ft = FIELD_TYPES.find(f => f.type === field.type);
  const Icon = ft?.icon || Type;
  const isLayout = ['section_header', 'divider', 'description'].includes(field.type);

  // Divider renders as a simple line
  if (field.type === 'divider') {
    return (
      <div
        className={`group py-2 px-3 cursor-pointer rounded-2xl transition-all duration-150 ${isSelected ? 'ring-2 ring-[var(--accent-primary)] ring-offset-2 ring-offset-[var(--bg-secondary)]' : 'hover:bg-[var(--bg-elevated)]/50'}`}
        onClick={onClick} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop}
      >
        <div className="flex items-center gap-3">
          <GripVertical size={18} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 cursor-grab transition-opacity" />
          <hr className="flex-1 border-[var(--border-default)]" />
        </div>
      </div>
    );
  }

  // Section header renders as a bold label
  if (field.type === 'section_header') {
    return (
      <div
        className={`group cursor-pointer rounded-2xl px-6 py-5 transition-all duration-150 ${isSelected ? 'ring-2 ring-[var(--accent-primary)] ring-offset-2 ring-offset-[var(--bg-secondary)]' : 'hover:bg-[var(--bg-elevated)]/50'}`}
        onClick={onClick} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop}
      >
        <div className="flex items-center gap-3">
          <GripVertical size={18} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 cursor-grab transition-opacity" />
          <h3 className="text-lg font-bold text-[var(--text-primary)] uppercase tracking-wide">{field.label}</h3>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group cursor-pointer rounded-2xl border transition-all duration-150 ${
        isSelected
          ? 'border-[var(--accent-primary)] bg-[var(--bg-primary)] shadow-md shadow-[var(--accent-primary)]/10'
          : 'border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-primary)]/60 hover:shadow-sm'
      }`}
      onClick={onClick} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop}
    >
      <div className="flex items-center gap-3.5 px-6 py-5">
        <GripVertical size={18} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 cursor-grab transition-opacity flex-shrink-0" />
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isSelected ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
        }`}>
          <Icon size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-lg font-medium text-[var(--text-primary)] truncate">{field.label}</span>
            {field.validation?.required && <span className="text-[var(--accent-error)] text-sm">*</span>}
            {field.width === 'half' && <Badge variant="default" size="sm">½</Badge>}
          </div>
          {field.helpText && <p className="text-sm text-[var(--text-muted)] truncate mt-0.5">{field.helpText}</p>}
        </div>
        {isQuizMode && field.points > 0 && !isLayout && (
          <Badge variant="info" size="sm">{field.points}pt</Badge>
        )}
        {field.conditions?.length > 0 && (
          <Zap size={18} className="text-amber-400 flex-shrink-0" title="Logique conditionnelle" />
        )}
      </div>
    </div>
  );
}

// ─── FIELD CONFIG PANEL (Right-side panel) ──────────────────────────
function FieldConfigPanel({ field, allFields, onChange, onDelete, onDuplicate, isQuizMode, onClose }) {
  const [configTab, setConfigTab] = useState('general');
  const [quizOptions, setQuizOptions] = useState([]);
  const ft = FIELD_TYPES.find(f => f.type === field.type);
  const Icon = ft?.icon || Type;
  const isLayout = ['section_header', 'divider', 'description'].includes(field.type);
  const hasOptions = ['select', 'multiselect', 'radio', 'checkbox'].includes(field.type);

  const set = (key, val) => onChange({ ...field, [key]: val });
  const setVal = (key, val) => onChange({ ...field, validation: { ...field.validation, [key]: val } });

  useEffect(() => {
    if (field.type !== 'quiz') return;
    fetch(apiUrl('quizzes/quizzes'))
      .then(r => r.json())
      .then(data => {
        const list = Array.isArray(data) ? data : data.data || [];
        setQuizOptions(list.map(q => ({ label: q.name, value: q._id, description: q.description })));
      })
      .catch(() => setQuizOptions([]));
  }, [field.type]);

  const updateOption = (i, key, val) => {
    const opts = [...field.options];
    opts[i] = { ...opts[i], [key]: val };
    if (key === 'label') opts[i].value = val.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    onChange({ ...field, options: opts });
  };

  // Generate a readable field ID
  const shortFieldId = useMemo(() => {
    const prefix = { text: 'TXT', email: 'EML', phone: 'TEL', number: 'NUM', date: 'DAT', textarea: 'TXA',
      select: 'SEL', multiselect: 'MSL', radio: 'RAD', checkbox: 'CHK', file: 'FIL', rating: 'RTG',
      scale: 'SCL', quiz: 'QIZ', section_header: 'SEC', divider: 'DIV', description: 'DSC' };
    const p = prefix[field.type] || 'FLD';
    const hash = field.fieldId.slice(-4).toUpperCase();
    return `#${p}_${hash}`;
  }, [field.type, field.fieldId]);

  const configTabs = [
    { id: 'general', label: 'General', icon: Pencil },
    ...(!isLayout ? [{ id: 'validation', label: 'Validation', icon: Shield }] : []),
    ...(hasOptions ? [{ id: 'options', label: 'Options', icon: List }] : []),
    ...(!isLayout ? [{ id: 'logic', label: 'Logique', icon: GitBranch }] : []),
    ...(isQuizMode && !isLayout ? [{ id: 'quiz', label: 'Quiz', icon: Star }] : []),
  ];

  return (
    <div className="w-80 flex-shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-primary)] flex flex-col h-full overflow-hidden">
      {/* Panel header */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30">
        <div className="w-10 h-10 rounded-xl bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] flex items-center justify-center flex-shrink-0">
          <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-lg font-bold text-[var(--text-primary)] truncate">{ft?.label || 'Champ'}</div>
          <div className="text-xs font-mono text-[var(--text-muted)]">{shortFieldId}</div>
        </div>
        <div className="flex items-center gap-0.5">
          <IconButton icon={Copy} variant="ghost" onClick={() => onDuplicate(field.fieldId)} title="Dupliquer" />
          <IconButton icon={Trash2} variant="ghost" onClick={onDelete} title="Supprimer" />
          <IconButton icon={X} variant="ghost" onClick={onClose} title="Fermer" />
        </div>
      </div>

      {/* Config tabs */}
      <div className="flex items-center border-b border-[var(--border-subtle)] px-2 bg-[var(--bg-elevated)]/20">
        {configTabs.map(t => (
          <button
            key={t.id}
            onClick={() => setConfigTab(t.id)}
            className={`flex items-center gap-1.5 px-3.5 py-3 text-base font-medium transition-colors border-b-2 ${
              configTab === t.id
                ? 'text-[var(--accent-primary)] border-[var(--accent-primary)]'
                : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text-primary)]'
            }`}
          >
            <t.icon size={18} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Config content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">

        {/* ── GENERAL TAB ────────────────────────────── */}
        {configTab === 'general' && (
          <>
            {/* Input Type Visual Selector */}
            <div>
              <label className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2.5 block">Type de champ</label>
              <div className="grid grid-cols-3 gap-1.5">
                {FIELD_TYPES.map(fType => {
                  const FIcon = fType.icon;
                  const isActive = fType.type === field.type;
                  return (
                    <button
                      key={fType.type}
                      onClick={() => {
                        const newField = { ...field, type: fType.type };
                        // Add/remove options when switching to/from choice types
                        if (['select', 'multiselect', 'radio', 'checkbox'].includes(fType.type) && (!field.options || field.options.length === 0)) {
                          newField.options = [{ label: 'Option 1', value: 'option_1', isCorrect: false }, { label: 'Option 2', value: 'option_2', isCorrect: false }];
                        }
                        onChange(newField);
                      }}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl text-xs font-medium transition-all border ${
                        isActive
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5 text-[var(--accent-primary)]'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <FIcon size={18} />
                      <span className="leading-tight text-center truncate w-full">{fType.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="w-full h-px bg-[var(--border-subtle)]" />

            {/* Label */}
            <FormField label="Libelle">
              <Input value={field.label} onChange={e => set('label', e.target.value)} />
            </FormField>

            {/* Placeholder */}
            {!isLayout && (
              <FormField label="Placeholder">
                <Input value={field.placeholder || ''} onChange={e => set('placeholder', e.target.value)} />
              </FormField>
            )}

            {/* Width selector — toggle buttons */}
            {!isLayout && (
              <div>
                <label className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2.5 block">Largeur</label>
                <div className="flex gap-1.5">
                  {[
                    { value: 'full', label: '100%', icon: Columns },
                    { value: 'half', label: '50%', icon: PanelRight },
                    { value: 'third', label: '33%', icon: null },
                  ].map(w => (
                    <button
                      key={w.value}
                      onClick={() => set('width', w.value)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                        (field.width || 'full') === w.value
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5 text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Help text */}
            {!isLayout && (
              <FormField label="Texte d'aide">
                <Textarea value={field.helpText || ''} onChange={e => set('helpText', e.target.value)} rows={2} />
              </FormField>
            )}

            {/* Required toggle */}
            {!isLayout && (
              <div className="flex items-center justify-between py-2">
                <span className="text-base font-medium text-[var(--text-secondary)]">Champ obligatoire</span>
                <Checkbox checked={field.validation?.required || false} onChange={v => setVal('required', v)} />
              </div>
            )}

            {/* Scale config */}
            {field.type === 'scale' && (
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Min"><NumberInput value={field.scaleMin || 1} onChange={v => set('scaleMin', v)} /></FormField>
                <FormField label="Max"><NumberInput value={field.scaleMax || 10} onChange={v => set('scaleMax', v)} /></FormField>
                <FormField label="Label min"><Input value={field.scaleMinLabel || ''} onChange={e => set('scaleMinLabel', e.target.value)} /></FormField>
                <FormField label="Label max"><Input value={field.scaleMaxLabel || ''} onChange={e => set('scaleMaxLabel', e.target.value)} /></FormField>
              </div>
            )}

            {/* Quiz field config */}
            {field.type === 'quiz' && (
              <div className="space-y-3">
                <FormField label="Quiz a integrer">
                  <SearchableSelect
                    value={field.quizId || ''}
                    onChange={v => set('quizId', v)}
                    options={quizOptions}
                    placeholder="Selectionner un quiz..."
                    searchPlaceholder="Rechercher un quiz..."
                  />
                </FormField>
                <Checkbox
                  checked={field.requirePassing || false}
                  onChange={v => set('requirePassing', v)}
                  label="Score minimum requis"
                />
                {field.requirePassing && (
                  <FormField label="Score min (%)">
                    <NumberInput value={field.minScore || 50} onChange={v => set('minScore', v)} min={0} max={100} />
                  </FormField>
                )}
              </div>
            )}
          </>
        )}

        {/* ── VALIDATION TAB ─────────────────────────── */}
        {configTab === 'validation' && (
          <div className="space-y-3">
            <Checkbox checked={field.validation?.required || false} onChange={v => setVal('required', v)} label="Champ obligatoire" />
            {['text', 'email', 'phone', 'textarea'].includes(field.type) && (
              <>
                <FormField label="Min caracteres"><NumberInput value={field.validation?.minLength || ''} onChange={v => setVal('minLength', v)} min={0} /></FormField>
                <FormField label="Max caracteres"><NumberInput value={field.validation?.maxLength || ''} onChange={v => setVal('maxLength', v)} min={0} /></FormField>
              </>
            )}
            {field.type === 'number' && (
              <>
                <FormField label="Valeur min"><NumberInput value={field.validation?.min ?? ''} onChange={v => setVal('min', v)} /></FormField>
                <FormField label="Valeur max"><NumberInput value={field.validation?.max ?? ''} onChange={v => setVal('max', v)} /></FormField>
              </>
            )}
          </div>
        )}

        {/* ── OPTIONS TAB ────────────────────────────── */}
        {configTab === 'options' && hasOptions && (
          <div className="space-y-2">
            {field.options?.map((opt, i) => (
              <div key={i} className="flex items-center gap-2 group">
                {isQuizMode && (
                  <Checkbox checked={opt.isCorrect || false} onChange={v => updateOption(i, 'isCorrect', v)} />
                )}
                <span className="text-xs text-[var(--text-muted)] w-5 text-right">{i + 1}.</span>
                <Input
                  value={opt.label}
                  onChange={e => updateOption(i, 'label', e.target.value)}
                  className="flex-1"
                  placeholder={`Option ${i + 1}`}
                />
                <button
                  onClick={() => onChange({ ...field, options: field.options.filter((_, j) => j !== i) })}
                  className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--accent-error)] transition-opacity"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const idx = (field.options?.length || 0) + 1;
                onChange({ ...field, options: [...(field.options || []), { label: `Option ${idx}`, value: `option_${idx}`, isCorrect: false }] });
              }}
              className="flex items-center gap-1.5 text-xs text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] font-medium mt-1"
            >
              <Plus size={16} /> Ajouter une option
            </button>
          </div>
        )}

        {/* ── LOGIC TAB ──────────────────────────────── */}
        {configTab === 'logic' && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <GitBranch size={18} className="text-[var(--text-muted)] mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Logique conditionnelle</p>
                <p className="text-sm text-[var(--text-muted)] mt-0.5">Regles de saut et de branchement pour ce champ.</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)]">Afficher ce champ uniquement si :</p>
            {(field.conditions || []).map((cond, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={cond.fieldId || ''} placeholder="ID champ" className="w-24"
                  onChange={e => { const c = [...(field.conditions || [])]; c[i] = { ...c[i], fieldId: e.target.value }; set('conditions', c); }} />
                <Select value={cond.operator || 'equals'} className="w-20"
                  onChange={e => { const c = [...(field.conditions || [])]; c[i] = { ...c[i], operator: e.target.value }; set('conditions', c); }}>
                  <option value="equals">=</option>
                  <option value="not_equals">!=</option>
                  <option value="contains">contient</option>
                  <option value="is_empty">vide</option>
                  <option value="is_not_empty">non vide</option>
                </Select>
                <Input value={cond.value || ''} placeholder="Valeur" className="flex-1"
                  onChange={e => { const c = [...(field.conditions || [])]; c[i] = { ...c[i], value: e.target.value }; set('conditions', c); }} />
                <button onClick={() => set('conditions', field.conditions.filter((_, j) => j !== i))}
                  className="text-[var(--text-muted)] hover:text-[var(--accent-error)]"><X size={18} /></button>
              </div>
            ))}
            <Button variant="ghost" onClick={() => set('conditions', [...(field.conditions || []), { fieldId: '', operator: 'equals', value: '' }])}>
              <Plus size={16} /> Definir une regle
            </Button>
          </div>
        )}

        {/* ── QUIZ TAB ───────────────────────────────── */}
        {configTab === 'quiz' && isQuizMode && (
          <div className="space-y-3">
            <FormField label="Points"><NumberInput value={field.points || 1} onChange={v => set('points', v)} min={1} /></FormField>
            <FormField label="Explication"><Textarea value={field.explanation || ''} onChange={e => set('explanation', e.target.value)} rows={2} /></FormField>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── LIVE PREVIEW PANEL ─────────────────────────────────────────────
function FormLivePreview({ form, currentPageIndex }) {
  const currentPage = form.pages[currentPageIndex] || form.pages[0];
  const fields = currentPage?.fields || [];

  const renderFieldPreview = (field) => {
    const ft = FIELD_TYPES.find(f => f.type === field.type);
    const isRequired = field.validation?.required;

    if (field.type === 'divider') return <hr className="border-[var(--border-default)] my-3" />;
    if (field.type === 'section_header') return <h3 className="text-base font-bold text-[var(--text-primary)] uppercase tracking-wide pt-3">{field.label}</h3>;
    if (field.type === 'description') return <p className="text-base text-[var(--text-muted)]">{field.label}</p>;

    return (
      <div className="space-y-1.5">
        <label className="text-base font-medium text-[var(--text-secondary)]">
          {field.label} {isRequired && <span className="text-[var(--accent-error)]">*</span>}
        </label>
        {['text', 'email', 'phone', 'number', 'date'].includes(field.type) && (
          <div className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 flex items-center">
            <span className="text-sm text-[var(--text-muted)]">{field.placeholder || ft?.label}</span>
          </div>
        )}
        {field.type === 'textarea' && (
          <div className="h-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 pt-2">
            <span className="text-sm text-[var(--text-muted)]">{field.placeholder || 'Texte...'}</span>
          </div>
        )}
        {field.type === 'select' && (
          <div className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 flex items-center justify-between">
            <span className="text-sm text-[var(--text-muted)]">Selectionner...</span>
            <ChevronDown size={14} className="text-[var(--text-muted)]" />
          </div>
        )}
        {['radio', 'checkbox'].includes(field.type) && field.options?.slice(0, 3).map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-4 h-4 border border-[var(--border-default)] flex-shrink-0 ${field.type === 'radio' ? 'rounded-full' : 'rounded'}`} />
            <span className="text-sm text-[var(--text-secondary)]">{opt.label}</span>
          </div>
        ))}
        {field.type === 'multiselect' && field.options?.slice(0, 3).map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-4 h-4 border border-[var(--border-default)] rounded flex-shrink-0" />
            <span className="text-sm text-[var(--text-secondary)]">{opt.label}</span>
          </div>
        ))}
        {field.type === 'rating' && (
          <div className="flex gap-1">
            {[1,2,3,4,5].map(s => <Star key={s} size={20} className="text-[var(--text-muted)]" />)}
          </div>
        )}
        {field.type === 'scale' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">{field.scaleMinLabel || field.scaleMin || 1}</span>
            <div className="flex-1 h-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)]" />
            <span className="text-xs text-[var(--text-muted)]">{field.scaleMaxLabel || field.scaleMax || 10}</span>
          </div>
        )}
        {field.type === 'file' && (
          <div className="h-14 rounded-lg border border-dashed border-[var(--border-default)] bg-[var(--bg-elevated)] flex items-center justify-center">
            <div className="flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
              <Upload size={14} /> Deposer un fichier
            </div>
          </div>
        )}
        {field.helpText && <p className="text-xs text-[var(--text-muted)]">{field.helpText}</p>}
      </div>
    );
  };

  return (
    <div className="w-96 flex-shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex flex-col h-full overflow-hidden">
      {/* Preview header */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <Eye size={20} className="text-[var(--accent-primary)]" />
        <span className="text-lg font-bold text-[var(--text-primary)]">Apercu</span>
        <div className="flex-1" />
        <div className="flex items-center gap-1.5 text-sm text-[var(--accent-primary)] font-medium">
          <Zap size={12} />
          Temps reel
        </div>
      </div>

      {/* Preview content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="bg-white rounded-2xl border border-[var(--border-subtle)] shadow-sm p-6 space-y-3">
          {/* Form title */}
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            {form.title || 'Formulaire sans titre'}
          </h2>
          {form.description && (
            <p className="text-sm text-[var(--text-muted)] mb-2">{form.description}</p>
          )}

          {/* Step indicator */}
          {form.pages.length > 1 && (
            <div className="flex items-center gap-1.5 mb-4 pt-1">
              {form.pages.map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full ${i === currentPageIndex ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-elevated)]'}`} />
              ))}
            </div>
          )}

          {/* Page title */}
          {currentPage?.title && (
            <h3 className="text-sm font-semibold text-[var(--text-primary)] pt-1">{currentPage.title}</h3>
          )}
          {currentPage?.description && (
            <p className="text-sm text-[var(--text-muted)] mb-1">{currentPage.description}</p>
          )}

          {/* Fields */}
          <div className="space-y-5 pt-3">
            {fields.length === 0 && (
              <p className="text-base text-[var(--text-muted)] text-center py-8">Aucun champ pour le moment</p>
            )}
            {fields.map(field => (
              <div key={field.fieldId}>
                {renderFieldPreview(field)}
              </div>
            ))}
          </div>

          {/* Submit button */}
          {fields.length > 0 && (
            <div className="pt-5">
              <div className="w-full h-10 rounded-xl bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] flex items-center justify-center text-base font-medium">
                {form.submitButtonText || 'Soumettre'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── TOOLBAR TABS ───────────────────────────────────────────────────
const BUILDER_TABS = [
  { id: 'editor', label: 'Editeur', icon: Pencil },
  { id: 'logic', label: 'Logique', icon: GitBranch },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'share', label: 'Partager', icon: Share2 },
  { id: 'analytics', label: 'Analytiques', icon: BarChart3 },
];

function BuilderTabPlaceholder({ tab }) {
  const tabInfo = BUILDER_TABS.find(t => t.id === tab);
  const TabIcon = tabInfo?.icon || Settings;
  return (
    <div className="flex-1 flex items-center justify-center bg-[var(--bg-secondary)]">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] flex items-center justify-center mx-auto">
          <TabIcon size={28} className="text-[var(--text-muted)]" />
        </div>
        <div>
          <p className="text-lg font-bold text-[var(--text-secondary)]">{tabInfo?.label}</p>
          <p className="text-base text-[var(--text-muted)] mt-1">Bientot disponible</p>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN FORM BUILDER ──────────────────────────────────────────────
export default function FormBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isEditing = !!id;

  const [form, setForm] = useState({
    title: '', description: '', mode: 'form', context: 'other', targetRole: 'all',
    displayMode: 'classic', status: 'draft',
    pages: [{ pageId: uid(), title: '', description: '', fields: [] }],
    quiz: { duration: 1800, passingScore: 50, maxAttempts: 1, randomizeQuestions: false, randomizeChoices: false, showCorrectAnswers: true },
    survey: { triggerType: 'manual', frequencyCap: 'once', displayType: 'slide_in', allowAnonymous: false },
    submitButtonText: 'Soumettre', successMessage: 'Merci pour votre reponse !', active: true,
  });

  const [selectedFieldId, setSelectedFieldId] = useState(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draggedFieldIndex, setDraggedFieldIndex] = useState(null);
  const [viewMode, setViewMode] = useState('editor'); // 'editor' | 'flow'
  const [builderTab, setBuilderTab] = useState('editor'); // 'editor' | 'logic' | 'theme' | 'share' | 'analytics'

  useEffect(() => {
    if (isEditing) {
      setLoading(true);
      fetch(apiUrl(`forms/${id}`))
        .then(r => r.json())
        .then(data => { if (data && !data.error) setForm(data); })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id, isEditing]);

  const currentPage = form.pages[currentPageIndex] || form.pages[0];
  const selectedField = currentPage?.fields?.find(f => f.fieldId === selectedFieldId);
  const isQuizMode = form.mode === 'quiz';
  const totalFields = form.pages.reduce((c, p) => c + (p.fields?.length || 0), 0);

  // ─── Field operations ─────────────────────────────────────────
  const addFieldAt = useCallback((type, afterIndex = -1) => {
    const newField = createField(type);
    setForm(prev => {
      const pages = [...prev.pages];
      const fields = [...(pages[currentPageIndex].fields || [])];
      if (afterIndex >= 0) fields.splice(afterIndex + 1, 0, newField);
      else fields.push(newField);
      pages[currentPageIndex] = { ...pages[currentPageIndex], fields };
      return { ...prev, pages };
    });
    setSelectedFieldId(newField.fieldId);
  }, [currentPageIndex]);

  const updateField = useCallback((updatedField) => {
    setForm(prev => {
      const pages = [...prev.pages];
      pages[currentPageIndex] = {
        ...pages[currentPageIndex],
        fields: pages[currentPageIndex].fields.map(f => f.fieldId === updatedField.fieldId ? updatedField : f),
      };
      return { ...prev, pages };
    });
  }, [currentPageIndex]);

  const deleteField = useCallback(() => {
    setForm(prev => {
      const pages = [...prev.pages];
      pages[currentPageIndex] = {
        ...pages[currentPageIndex],
        fields: pages[currentPageIndex].fields.filter(f => f.fieldId !== selectedFieldId),
      };
      return { ...prev, pages };
    });
    setSelectedFieldId(null);
  }, [currentPageIndex, selectedFieldId]);

  const duplicateField = useCallback((fieldId) => {
    setForm(prev => {
      const pages = [...prev.pages];
      const page = pages[currentPageIndex];
      const idx = page.fields.findIndex(f => f.fieldId === fieldId);
      if (idx === -1) return prev;
      const dup = { ...JSON.parse(JSON.stringify(page.fields[idx])), fieldId: uid() };
      const fields = [...page.fields];
      fields.splice(idx + 1, 0, dup);
      pages[currentPageIndex] = { ...page, fields };
      return { ...prev, pages };
    });
  }, [currentPageIndex]);

  // ─── Drag & Drop ──────────────────────────────────────────────
  const handleDragStart = (i) => (e) => { setDraggedFieldIndex(i); e.dataTransfer.effectAllowed = 'move'; };
  const handleDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; };
  const handleDrop = (target) => (e) => {
    e.preventDefault();
    if (draggedFieldIndex === null || draggedFieldIndex === target) return;
    setForm(prev => {
      const pages = [...prev.pages];
      const fields = [...pages[currentPageIndex].fields];
      const [moved] = fields.splice(draggedFieldIndex, 1);
      fields.splice(target, 0, moved);
      pages[currentPageIndex] = { ...pages[currentPageIndex], fields };
      return { ...prev, pages };
    });
    setDraggedFieldIndex(null);
  };

  // ─── Page operations ──────────────────────────────────────────
  const addPage = () => {
    setForm(prev => ({ ...prev, pages: [...prev.pages, { pageId: uid(), title: `Etape ${prev.pages.length + 1}`, description: '', fields: [] }] }));
    setCurrentPageIndex(form.pages.length);
  };
  const deletePage = (i) => {
    if (form.pages.length <= 1) return;
    setForm(prev => ({ ...prev, pages: prev.pages.filter((_, j) => j !== i) }));
    if (currentPageIndex >= form.pages.length - 1) setCurrentPageIndex(Math.max(0, currentPageIndex - 1));
  };

  // ─── Save ─────────────────────────────────────────────────────
  const saveForm = async (publish = false) => {
    if (!form.title.trim()) { showToast('Le titre est requis', 'error'); return; }
    setSaving(true);
    try {
      const payload = { ...form };
      if (publish) payload.status = 'published';
      const url = isEditing ? apiUrl(`forms/${id}`) : apiUrl('forms');
      const res = await fetch(url, { method: isEditing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error('Erreur de sauvegarde');
      const saved = await res.json();
      showToast(publish ? 'Formulaire publie !' : 'Sauvegarde', 'success');
      if (!isEditing) navigate(`/forms/${saved._id}/edit`, { replace: true });
      else setForm(saved);
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingState message="Chargement du formulaire..." />;

  // ═══════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="h-full flex flex-col bg-[var(--bg-secondary)]">
      {/* ─── TOP BAR ─────────────────────────────────────────── */}
      <div className="flex-shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] rounded-b-2xl px-6 py-4">
        <div className="flex items-center gap-4">
          <IconButton icon={ArrowLeft} variant="ghost" onClick={() => navigate('/forms')} />
          <input
            value={form.title}
            onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Nom du formulaire..."
            className="flex-1 text-xl font-bold bg-transparent border-none outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          <div className="flex items-center gap-2">
            <Badge variant={form.mode === 'quiz' ? 'warning' : form.mode === 'survey' ? 'violet' : 'info'}>
              {form.mode === 'quiz' ? 'Quiz' : form.mode === 'survey' ? 'Enquete' : 'Formulaire'}
            </Badge>
            <Badge variant={form.status === 'published' ? 'success' : 'default'}>
              {form.status === 'published' ? 'Publie' : 'Brouillon'}
            </Badge>
            <span className="text-sm text-[var(--text-muted)] tabular-nums ml-1">{totalFields} champ{totalFields !== 1 ? 's' : ''}</span>
            <div className="w-px h-6 bg-[var(--border-subtle)] mx-1.5" />
            {/* Builder tabs */}
            <div className="flex items-center bg-[var(--bg-elevated)] rounded-xl p-0.5 border border-[var(--border-subtle)]">
              {BUILDER_TABS.map(bt => (
                <button
                  key={bt.id}
                  onClick={() => { setBuilderTab(bt.id); if (bt.id === 'editor') setViewMode('editor'); }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                    builderTab === bt.id
                      ? 'bg-[var(--bg-primary)] text-[var(--accent-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                  title={bt.label}
                >
                  <bt.icon size={18} />
                  <span className="hidden lg:inline">{bt.label}</span>
                </button>
              ))}
              <div className="w-px h-5 bg-[var(--border-subtle)] mx-1" />
              <button
                onClick={() => { setViewMode('flow'); setBuilderTab('editor'); }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  viewMode === 'flow'
                    ? 'bg-[var(--bg-primary)] text-[var(--accent-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                title="Vue Flow"
              >
                <Eye size={18} />
                <span className="hidden lg:inline">Flow</span>
              </button>
            </div>
            {isEditing && (
              <>
                <IconButton
                  icon={Eye}
                  variant="ghost"
                  onClick={() => navigate(`/forms/${id}/preview`)}
                  title="Apercu respondant"
                />
                <IconButton
                  icon={BarChart3}
                  variant="ghost"
                  onClick={() => navigate(`/forms/${id}`)}
                  title="Voir les reponses"
                />
              </>
            )}
            <div className="w-px h-6 bg-[var(--border-subtle)] mx-1.5" />
            <IconButton
              icon={SlidersHorizontal}
              variant={showSettings ? 'primary' : 'ghost'}
              onClick={() => setShowSettings(!showSettings)}
              title="Options du formulaire"
            />
            <Button variant="ghost" size="lg" onClick={() => saveForm(false)} disabled={saving}>
              <Save size={18} /> Sauver
            </Button>
            {form.status !== 'published' && (
              <Button variant="primary" size="lg" onClick={() => saveForm(true)} disabled={saving || totalFields === 0}>
                <Send size={18} /> Publier
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ─── SETTINGS DRAWER (slides down) ───────────────────── */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] ${showSettings ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0 border-b-0'}`}>
        <div className="px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-5">
          <FormField label="Type">
            <Select value={form.mode} onChange={e => setForm(prev => ({ ...prev, mode: e.target.value }))}>
              <option value="form">Formulaire</option>
              <option value="quiz">Quiz / QCM</option>
              <option value="survey">Enquete</option>
            </Select>
          </FormField>
          <FormField label="Contexte">
            <Select value={form.context} onChange={e => setForm(prev => ({ ...prev, context: e.target.value }))}>
              {CONTEXT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </FormField>
          <FormField label="Cible">
            <Select value={form.targetRole} onChange={e => setForm(prev => ({ ...prev, targetRole: e.target.value }))}>
              {TARGET_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </FormField>
          <FormField label="Affichage">
            <Select value={form.displayMode} onChange={e => setForm(prev => ({ ...prev, displayMode: e.target.value }))}>
              <option value="classic">Classique</option>
              <option value="typeform">Typeform (un par un)</option>
            </Select>
          </FormField>
          {form.mode === 'quiz' && (
            <>
              <FormField label="Duree (sec)">
                <NumberInput value={form.quiz?.duration || 1800} onChange={v => setForm(prev => ({ ...prev, quiz: { ...prev.quiz, duration: v } }))} min={60} />
              </FormField>
              <FormField label="Score passage (%)">
                <NumberInput value={form.quiz?.passingScore || 50} onChange={v => setForm(prev => ({ ...prev, quiz: { ...prev.quiz, passingScore: v } }))} min={0} max={100} />
              </FormField>
              <div className="space-y-2 col-span-2">
                <Checkbox checked={form.quiz?.randomizeQuestions || false} onChange={v => setForm(prev => ({ ...prev, quiz: { ...prev.quiz, randomizeQuestions: v } }))} label="Melanger les questions" />
                <Checkbox checked={form.quiz?.randomizeChoices || false} onChange={v => setForm(prev => ({ ...prev, quiz: { ...prev.quiz, randomizeChoices: v } }))} label="Melanger les choix" />
                <Checkbox checked={form.quiz?.showCorrectAnswers || false} onChange={v => setForm(prev => ({ ...prev, quiz: { ...prev.quiz, showCorrectAnswers: v } }))} label="Afficher la correction" />
              </div>
            </>
          )}
        </div>
      </div>

      {/* ─── FLOW VIEW ─────────────────────────────────────── */}
      {viewMode === 'flow' && (
        <div className="flex-1 overflow-hidden">
          <FormFlowView
            form={form}
            onStepClick={(stepIndex) => {
              setCurrentPageIndex(stepIndex);
              setSelectedFieldId(null);
              setViewMode('editor');
            }}
          />
        </div>
      )}

      {/* ─── PLACEHOLDER TABS ─────────────────────────────── */}
      {viewMode === 'editor' && builderTab !== 'editor' && (
        <BuilderTabPlaceholder tab={builderTab} />
      )}

      {/* ─── CANVAS: split-pane (field list | config/preview panel) ─── */}
      {viewMode === 'editor' && builderTab === 'editor' && (
      <div className="flex-1 flex overflow-hidden">

        {/* ── LEFT: field list ─────────────────────────────── */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto py-6 px-8">

            {/* Step tabs */}
            <div className="flex items-center gap-2 mb-5">
              {form.pages.map((page, i) => (
                <button
                  key={page.pageId}
                  onClick={() => { setCurrentPageIndex(i); setSelectedFieldId(null); }}
                  className={`relative flex items-center gap-2.5 px-5 py-3 rounded-full text-base font-medium transition-all duration-200 ${
                    i === currentPageIndex
                      ? 'bg-[var(--accent-primary)] text-white shadow-md shadow-[var(--accent-primary)]/25'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]'
                  }`}
                >
                  <span className={`w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold ${
                    i === currentPageIndex ? 'bg-white/25' : 'bg-[var(--bg-secondary)]'
                  }`}>{i + 1}</span>
                  {page.title || `Etape ${i + 1}`}
                  {form.pages.length > 1 && i === currentPageIndex && (
                    <button onClick={(e) => { e.stopPropagation(); deletePage(i); }} className="ml-0.5 hover:text-white/80">
                      <X size={12} />
                    </button>
                  )}
                </button>
              ))}
              <button onClick={addPage} className="flex items-center gap-2 px-5 py-3 rounded-full text-base text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/5 border border-dashed border-[var(--border-default)] transition-colors">
                <Plus size={18} /> Etape
              </button>
            </div>

            {/* Step title & description */}
            <div className="mb-5 space-y-1.5">
              <input
                value={currentPage?.title || ''}
                onChange={e => {
                  setForm(prev => {
                    const pages = [...prev.pages];
                    pages[currentPageIndex] = { ...pages[currentPageIndex], title: e.target.value };
                    return { ...prev, pages };
                  });
                }}
                placeholder={`Titre de l'etape ${currentPageIndex + 1}`}
                className="w-full text-xl font-bold bg-transparent border-none outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/50"
              />
              <input
                value={currentPage?.description || ''}
                onChange={e => {
                  setForm(prev => {
                    const pages = [...prev.pages];
                    pages[currentPageIndex] = { ...pages[currentPageIndex], description: e.target.value };
                    return { ...prev, pages };
                  });
                }}
                placeholder="Description (optionnel)"
                className="w-full text-base bg-transparent border-none outline-none text-[var(--text-muted)] placeholder:text-[var(--text-muted)]/30"
              />
            </div>

            {/* Fields list — half-width pairs rendered side-by-side */}
            {currentPage?.fields?.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-[var(--bg-primary)] border-2 border-dashed border-[var(--border-default)] flex items-center justify-center mx-auto mb-4">
                  <Plus size={28} className="text-[var(--text-muted)]" />
                </div>
                <p className="text-xl font-bold text-[var(--text-secondary)]">Commencez a construire</p>
                <p className="text-base text-[var(--text-muted)] mt-1.5 mb-6">Ajoutez des champs ci-dessous</p>
                <AddFieldMenu onAdd={(type) => addFieldAt(type)} />
              </div>
            )}

            {(() => {
              // Group consecutive half-width fields into pairs for 2-column layout
              const fields = currentPage?.fields || [];
              const rows = [];
              let i = 0;
              while (i < fields.length) {
                const f = fields[i];
                const isHalf = f.width === 'half' && !['section_header','divider','description'].includes(f.type);
                const nextIsHalf = i + 1 < fields.length && fields[i+1].width === 'half' && !['section_header','divider','description'].includes(fields[i+1].type);
                if (isHalf && nextIsHalf) {
                  rows.push({ type: 'pair', entries: [{ field: f, index: i }, { field: fields[i+1], index: i+1 }] });
                  i += 2;
                } else {
                  rows.push({ type: 'single', entries: [{ field: f, index: i }] });
                  i += 1;
                }
              }

              return (
                <div className="space-y-0.5">
                  {rows.map((row, rowIdx) => {
                    const rowSelected = row.entries.some(e => e.field.fieldId === selectedFieldId);
                    return (
                      <React.Fragment key={row.entries[0].field.fieldId}>
                        {/* Between-rows add trigger */}
                        <div className="flex justify-center h-3 opacity-0 hover:opacity-100 transition-opacity duration-200 -my-0.5">
                          <AddFieldMenu onAdd={(type) => addFieldAt(type, row.entries[0].index - 1)} position="bottom" />
                        </div>

                        {/* Row: single or pair */}
                        <div className={row.type === 'pair' ? 'grid grid-cols-2 gap-1' : ''}>
                          {row.entries.map(({ field, index }) => (
                            <FieldCard
                              key={field.fieldId}
                              field={field}
                              isSelected={field.fieldId === selectedFieldId}
                              isQuizMode={isQuizMode}
                              onClick={() => setSelectedFieldId(selectedFieldId === field.fieldId ? null : field.fieldId)}
                              onDragStart={handleDragStart(index)}
                              onDragOver={handleDragOver}
                              onDrop={handleDrop(index)}
                            />
                          ))}
                        </div>

                        {/* (Config panel is now rendered as right-side panel) */}
                      </React.Fragment>
                    );
                  })}

                  {/* Add at bottom */}
                  {fields.length > 0 && (
                    <div className="flex justify-center pt-3 pb-6">
                      <AddFieldMenu onAdd={(type) => addFieldAt(type)} />
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {/* ── RIGHT PANEL: config (when field selected) or live preview ── */}
        {selectedField ? (
          <FieldConfigPanel
            field={selectedField}
            allFields={currentPage?.fields || []}
            onChange={updateField}
            onDelete={deleteField}
            onDuplicate={duplicateField}
            isQuizMode={isQuizMode}
            onClose={() => setSelectedFieldId(null)}
          />
        ) : (
          <FormLivePreview
            form={form}
            currentPageIndex={currentPageIndex}
          />
        )}

      </div>
      )}
    </div>
  );
}
