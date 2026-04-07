import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ClipboardList, Save, BookOpen, Target, Search, Check,
  CheckSquare, Square, X, ArrowLeft, Send, Settings
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api';
import {
  FormField, Input, Select, Textarea, Checkbox, NumberInput,
  Button, IconButton,
  Stack, Flex, Inline,
  Badge, Alert, Caption, useToast,
} from '../../../components/ui';

const API_BASE = getApiUrl();

const INITIAL = {
  name: '', description: '', type: 'admission', specialty: '',
  duration: 3600, passingScore: 70, maxAttempts: 2,
  randomizeQuestions: true, randomizeChoices: true, showCorrectAnswers: true,
  status: 'draft', questions: [],
};

const DIFF_COLORS = { easy: 'success', medium: 'warning', hard: 'error' };
const DIFF_LABELS = { easy: 'Facile', medium: 'Moyen', hard: 'Difficile' };

export default function QuizForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const { showToast } = useToast();
  const isEdit = !!id;

  const [form, setForm] = useState(INITIAL);
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [diffFilter, setDiffFilter] = useState('');
  const [showSettings, setShowSettings] = useState(!isEdit); // Show settings by default on create

  useEffect(() => {
    if (isEdit && token) {
      setLoading(true);
      fetch(`${API_BASE}/quizzes/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(data => {
          setForm(data);
          setSelected((data.questions || []).map(q => q._id || q));
        })
        .catch(() => showToast('Erreur de chargement', 'error'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, token]);

  useEffect(() => {
    if (token) {
      fetch(`${API_BASE}/questions`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(data => setQuestions(Array.isArray(data) ? data : []))
        .catch(() => {});
    }
  }, [token]);

  const categories = useMemo(() => [...new Set(questions.map(q => q.category).filter(Boolean))].sort(), [questions]);

  const filtered = useMemo(() => {
    return questions.filter(q => {
      if (search && !q.text?.toLowerCase().includes(search.toLowerCase())) return false;
      if (catFilter && q.category !== catFilter) return false;
      if (diffFilter && q.difficulty !== diffFilter) return false;
      return true;
    });
  }, [questions, search, catFilter, diffFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const as = selected.includes(a._id) ? 0 : 1;
      const bs = selected.includes(b._id) ? 0 : 1;
      return as - bs;
    });
  }, [filtered, selected]);

  const toggle = (qid) => setSelected(prev => prev.includes(qid) ? prev.filter(i => i !== qid) : [...prev, qid]);
  const selectAll = () => setSelected(prev => [...new Set([...prev, ...filtered.map(q => q._id)])]);
  const deselectAll = () => { const ids = new Set(filtered.map(q => q._id)); setSelected(prev => prev.filter(i => !ids.has(i))); };

  const selectedInFiltered = filtered.filter(q => selected.includes(q._id)).length;
  const allSelected = filtered.length > 0 && selectedInFiltered === filtered.length;

  const handleSave = async (publish = false) => {
    if (!form.name.trim()) { showToast('Le nom est requis', 'error'); return; }
    setLoading(true);
    try {
      const payload = { ...form, questions: selected };
      if (publish) payload.status = 'published';
      const url = isEdit ? `${API_BASE}/quizzes/${id}` : `${API_BASE}/quizzes`;
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      showToast(publish ? 'Quiz publie !' : 'Quiz enregistre', 'success');
      navigate('/quiz-management');
    } catch {
      showToast('Erreur de sauvegarde', 'error');
    } finally {
      setLoading(false);
    }
  };

  const totalPoints = useMemo(() => {
    return questions.filter(q => selected.includes(q._id)).reduce((sum, q) => sum + (q.points || 1), 0);
  }, [questions, selected]);

  return (
    <div className="h-full flex flex-col">
      {/* ─── TOP BAR ─────────────────────────────────────── */}
      <div className="flex-shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <IconButton icon={ArrowLeft} variant="ghost" size="sm" onClick={() => navigate('/quiz-management')} />
          <input
            value={form.name}
            onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Nom du quiz..."
            className="flex-1 text-base font-semibold bg-transparent border-none outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          <div className="flex items-center gap-1.5">
            <Badge variant={form.status === 'published' ? 'success' : 'default'} size="sm">
              {form.status === 'published' ? 'Publie' : 'Brouillon'}
            </Badge>
            <Badge variant="info" size="sm">{selected.length} question{selected.length !== 1 ? 's' : ''}</Badge>
            <Badge variant="muted" size="sm">{totalPoints} pts</Badge>
            <div className="w-px h-5 bg-[var(--border-subtle)] mx-1" />
            <IconButton
              icon={Settings}
              variant={showSettings ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
              title="Parametres du quiz"
            />
            <Button variant="ghost" size="sm" onClick={() => handleSave(false)} disabled={loading}>
              <Save size={18} /> Sauver
            </Button>
            {form.status !== 'published' && (
              <Button variant="primary" size="sm" onClick={() => handleSave(true)} disabled={loading || selected.length === 0}>
                <Send size={18} /> Publier
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ─── SETTINGS DRAWER ─────────────────────────────── */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] ${showSettings ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0 border-b-0'}`}>
        <div className="px-6 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <FormField label="Type">
              <Select fullWidth value={form.type} onChange={val => setForm(p => ({ ...p, type: val }))}
                options={[
                  { value: 'admission', label: "Test d'admission" },
                  { value: 'technical', label: 'Test technique' },
                  { value: 'language', label: 'Test de langue' },
                  { value: 'other', label: 'Autre' },
                ]}
              />
            </FormField>
            <FormField label="Specialite">
              <Select fullWidth value={form.specialty} onChange={val => setForm(p => ({ ...p, specialty: val }))}
                options={[
                  { value: '', label: 'Aucune' },
                  { value: 'coding', label: 'Coding' },
                  { value: 'cybersecurity', label: 'Cybersecurite' },
                  { value: 'data', label: 'Data & IA' },
                  { value: 'cloud', label: 'Cloud' },
                ]}
              />
            </FormField>
            <FormField label="Duree (min)">
              <NumberInput value={form.duration / 60} onChange={v => setForm(p => ({ ...p, duration: v * 60 }))} min={1} max={180} />
            </FormField>
            <FormField label="Score passage (%)">
              <NumberInput value={form.passingScore} onChange={v => setForm(p => ({ ...p, passingScore: v }))} min={0} max={100} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FormField label="Tentatives max">
              <NumberInput value={form.maxAttempts} onChange={v => setForm(p => ({ ...p, maxAttempts: v }))} min={1} max={10} />
            </FormField>
            <div className="col-span-3 flex items-end gap-6 pb-1">
              <Checkbox label="Melanger questions" checked={form.randomizeQuestions} onChange={v => setForm(p => ({ ...p, randomizeQuestions: v }))} />
              <Checkbox label="Melanger choix" checked={form.randomizeChoices} onChange={v => setForm(p => ({ ...p, randomizeChoices: v }))} />
              <Checkbox label="Afficher correction" checked={form.showCorrectAnswers} onChange={v => setForm(p => ({ ...p, showCorrectAnswers: v }))} />
            </div>
          </div>
          {/* Description — collapsible */}
          <div className="mt-3">
            <Textarea
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              rows={1}
              placeholder="Description du quiz (optionnel)..."
            />
          </div>
        </div>
      </div>

      {/* ─── QUESTIONS (full remaining height) ───────────── */}
      <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-secondary)]">
        {/* Search + filter bar */}
        <div className="flex-shrink-0 px-4 py-3 bg-[var(--bg-primary)] border-b border-[var(--border-subtle)]">
          <div className="max-w-4xl mx-auto flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Rechercher une question..."
                className="w-full pl-9 pr-8 py-3 text-base bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  <X size={18} />
                </button>
              )}
            </div>
            {categories.length > 0 && (
              <Select value={catFilter} onChange={setCatFilter}
                options={[{ value: '', label: 'Categorie' }, ...categories.map(c => ({ value: c, label: c }))]}
              />
            )}
            <Select value={diffFilter} onChange={setDiffFilter}
              options={[
                { value: '', label: 'Difficulte' },
                { value: 'easy', label: 'Facile' },
                { value: 'medium', label: 'Moyen' },
                { value: 'hard', label: 'Difficile' },
              ]}
            />
            <div className="w-px h-6 bg-[var(--border-subtle)]" />
            <button
              onClick={allSelected ? deselectAll : selectAll}
              className="flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] whitespace-nowrap transition-colors"
            >
              {allSelected ? <Square size={18} /> : <CheckSquare size={18} />}
              {allSelected ? 'Deselectionner' : 'Tout selectionner'}
            </button>
            <Caption className="whitespace-nowrap text-[var(--text-muted)]">
              {selectedInFiltered}/{filtered.length}
            </Caption>
          </div>
        </div>

        {/* Question list — fills remaining space, single scroll */}
        <div className="flex-1 overflow-y-auto scrollbar-minimal">
          <div className="max-w-4xl mx-auto py-2">
            {sorted.length === 0 ? (
              <div className="text-center py-16 text-[var(--text-muted)]">
                <BookOpen size={32} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">{questions.length === 0 ? 'Aucune question dans la banque' : 'Aucun resultat'}</p>
                <Caption className="mt-1">
                  {questions.length === 0
                    ? 'Importez ou creez des questions depuis QCM & Tests'
                    : 'Modifiez vos filtres pour voir plus de questions'}
                </Caption>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {sorted.map(q => {
                  const isSel = selected.includes(q._id);
                  return (
                    <button
                      key={q._id}
                      type="button"
                      onClick={() => toggle(q._id)}
                      className={`w-full text-left px-4 py-4 flex items-start gap-3 transition-all duration-150 ${
                        isSel
                          ? 'bg-[var(--accent-primary)]/5'
                          : 'hover:bg-[var(--bg-elevated)]/50'
                      }`}
                    >
                      {/* Checkbox */}
                      <div className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-colors ${
                        isSel ? 'bg-[var(--accent-primary)] text-white' : 'border border-[var(--border-default)]'
                      }`}>
                        {isSel && <Check size={16} strokeWidth={3} />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-base leading-relaxed ${isSel ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}`}>
                          {q.text}
                        </p>
                        <Inline gap={2} className="mt-1">
                          {q.category && (
                            <span className="text-sm px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)]">{q.category}</span>
                          )}
                          <Badge variant={DIFF_COLORS[q.difficulty] || 'default'} size="sm">
                            {DIFF_LABELS[q.difficulty] || q.difficulty}
                          </Badge>
                          <span className="text-sm text-[var(--text-muted)]">{q.choices?.length || 0} choix</span>
                          {q.points && q.points !== 1 && <span className="text-sm text-[var(--text-muted)]">{q.points} pts</span>}
                        </Inline>
                      </div>

                      {/* Selection order */}
                      {isSel && (
                        <span className="text-xs font-mono text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0">
                          {selected.indexOf(q._id) + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
