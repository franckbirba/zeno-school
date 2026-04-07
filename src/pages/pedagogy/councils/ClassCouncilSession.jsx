import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Award, CheckCircle, RefreshCw, RotateCcw, XCircle, AlertTriangle,
  Clock, Users, CheckSquare, ArrowRight, Play, Lock,
  AlertCircle, BookOpen, MessageSquare, ChevronRight, Edit3, Plus, X,
} from 'lucide-react';
import apiService from '../../../services/apiService';
import {
  Page, PageHeader, Card, CardContent, Stack, Inline, Badge, Text, Muted,
  Button, LoadingState, EmptyState, Title, Modal, Avatar,
} from '../../../components/ui';

// ── Decision catalogue ────────────────────────────────────────────────
// Default state is neutral — color only activates when selected.
const DECISIONS = [
  { key: 'pass',             label: 'Passage',        iconColor: 'text-emerald-600', active: 'bg-emerald-600 text-white border-emerald-600', badge: 'success',  icon: CheckCircle },
  { key: 'honors',           label: 'Félicitations',  iconColor: 'text-purple-600',  active: 'bg-purple-600 text-white border-purple-600',   badge: 'purple',   icon: Award },
  { key: 'conditional_pass', label: 'Rattrapage',     iconColor: 'text-amber-500',   active: 'bg-amber-500 text-white border-amber-500',     badge: 'warning',  icon: RefreshCw },
  { key: 'warning_academic', label: 'Avertissement',  iconColor: 'text-orange-500',  active: 'bg-orange-500 text-white border-orange-500',   badge: 'warning',  icon: AlertTriangle },
  { key: 'repeat',           label: 'Redoublement',   iconColor: 'text-red-600',     active: 'bg-red-600 text-white border-red-600',         badge: 'error',    icon: RotateCcw },
  { key: 'exclusion',        label: 'Exclusion',      iconColor: 'text-red-900',     active: 'bg-red-900 text-white border-red-900',         badge: 'error',    icon: XCircle },
];

function decisionMeta(key) {
  return DECISIONS.find(d => d.key === key);
}

// ── Risk badge ────────────────────────────────────────────────────────
function RiskBadge({ gpa, attendanceRate, size = 'sm' }) {
  const lowGpa = typeof gpa === 'number' && gpa < 2;
  const lowAttendance = typeof attendanceRate === 'number' && attendanceRate < 75;
  const iconSize = size === 'sm' ? 10 : 12;

  if (lowGpa && lowAttendance) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
      <AlertCircle size={iconSize} /> Critique
    </span>
  );
  if (lowGpa) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-xs font-semibold">
      <BookOpen size={iconSize} /> Académique
    </span>
  );
  if (lowAttendance) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold">
      <Clock size={iconSize} /> Absences
    </span>
  );
  return null;
}

// ── Add/remove list editor ────────────────────────────────────────────
function ItemList({ items, onChange, placeholder }) {
  const [input, setInput] = useState('');

  const add = () => {
    const v = input.trim();
    if (!v) return;
    onChange([...items, v]);
    setInput('');
  };

  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-card)]">
      {items.length === 0 && (
        <div className="px-4 py-3 text-sm text-[var(--text-muted)] italic">Aucun élément ajouté.</div>
      )}
      {items.map((item, i) => (
        <div key={i} className="group flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)] last:border-0">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] flex-shrink-0" />
          <span className="flex-1 text-sm text-[var(--text-primary)] leading-relaxed">{item}</span>
          <button
            type="button"
            onClick={() => remove(i)}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-50 transition-all"
          >
            <X size={13} />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-2 px-3 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-base)]">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className="flex-1 text-sm bg-transparent py-1.5 outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
        <button
          type="button"
          onClick={add}
          disabled={!input.trim()}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-sm font-medium disabled:opacity-40 hover:opacity-90 transition-opacity"
        >
          <Plus size={13} />
          Ajouter
        </button>
      </div>
    </div>
  );
}

// ── Decision modal: context + form ────────────────────────────────────
function DecisionModal({ sc, studentData, onDecide, onClose, saving, hasNext }) {
  const [decision, setDecision] = useState(sc.decision && sc.decision !== 'pending' ? sc.decision : null);
  const [observations, setObservations] = useState(
    sc.decisionDetails
      ? sc.decisionDetails.split('\n').filter(Boolean)
      : []
  );
  const [conditions, setConditions] = useState(Array.isArray(sc.conditions) ? sc.conditions : []);
  const [record, setRecord] = useState(null);
  const [loadingRecord, setLoadingRecord] = useState(true);

  const gpa = studentData?.gpa ?? studentData?.averageGrade ?? null;
  const attendanceRate = studentData?.attendanceRate ?? null;
  const modulesGrades = studentData?.modulesGrades || studentData?.grades || [];

  // Load pedagogical record for comments
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await apiService.getPedagogicalRecord(sc.studentId);
        if (!cancelled) setRecord(data?.record || data);
      } catch (_) {
        // best-effort
      } finally {
        if (!cancelled) setLoadingRecord(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [sc.studentId]);

  const comments = Array.isArray(record?.comments) ? record.comments : [];
  const recentComments = comments.slice(-4).reverse();

  const handleSave = () => {
    if (!decision) return;
    onDecide(sc.studentId, {
      decision,
      decisionDetails: observations.join('\n'),
      conditions,
    });
  };

  const meta = decisionMeta(decision || sc.decision);

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="lg"
      title={
        <Inline gap={3} align="center">
          <Avatar name={sc.name || 'É'} size="sm" />
          <div>
            <div className="font-semibold text-base">{sc.name || 'Étudiant'}</div>
            {sc.matricule && <div className="text-xs text-[var(--text-muted)]">{sc.matricule}</div>}
          </div>
          {(meta && (decision || sc.decision) && (decision || sc.decision) !== 'pending') && (
            <Badge variant={meta.badge}>{meta.label}</Badge>
          )}
        </Inline>
      }
    >
      <div className="grid grid-cols-5 gap-6">

        {/* ── Left: academic context (2/5) ── */}
        <div className="col-span-2 flex flex-col gap-5">

          {/* Stats */}
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">
              Profil académique
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--bg-surface)] p-3 text-center">
                <div className={`text-2xl font-bold font-display ${
                  typeof gpa === 'number' ? (gpa < 2 ? 'text-red-600' : gpa >= 3 ? 'text-emerald-600' : 'text-[var(--text-primary)]') : 'text-[var(--text-muted)]'
                }`}>
                  {typeof gpa === 'number' ? gpa.toFixed(2) : '—'}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">Moyenne</div>
              </div>
              <div className="rounded-xl bg-[var(--bg-surface)] p-3 text-center">
                <div className={`text-2xl font-bold font-display ${
                  typeof attendanceRate === 'number' ? (attendanceRate < 75 ? 'text-amber-600' : 'text-[var(--text-primary)]') : 'text-[var(--text-muted)]'
                }`}>
                  {typeof attendanceRate === 'number' ? `${Math.round(attendanceRate)}%` : '—'}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">Présence</div>
              </div>
            </div>
            <div className="mt-2 flex gap-2 flex-wrap">
              <RiskBadge gpa={gpa} attendanceRate={attendanceRate} />
            </div>
          </div>

          {/* Module grades */}
          {modulesGrades.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                Notes par module
              </div>
              <div className="flex flex-col gap-1.5">
                {modulesGrades.slice(0, 6).map((mg, i) => (
                  <div key={i} className="flex items-center justify-between gap-2">
                    <Text className="text-sm truncate flex-1">{mg.moduleName || mg.name || `Module ${i + 1}`}</Text>
                    <span className={`text-sm font-semibold tabular-nums flex-shrink-0 ${
                      typeof mg.grade === 'number' && mg.grade < 10 ? 'text-red-600' : 'text-[var(--text-primary)]'
                    }`}>
                      {typeof mg.grade === 'number' ? mg.grade.toFixed(1) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pedagogical team comments */}
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MessageSquare size={11} />
              Suivi pédagogique
            </div>
            {loadingRecord ? (
              <div className="space-y-2">
                {[1,2].map(i => <div key={i} className="h-10 rounded-lg bg-[var(--bg-surface)] animate-pulse" />)}
              </div>
            ) : recentComments.length === 0 ? (
              <div className="text-sm text-[var(--text-muted)] italic py-2">
                Aucune observation enregistrée.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {recentComments.map((c, i) => (
                  <div key={i} className="rounded-xl bg-[var(--bg-surface)] px-3 py-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {c.authorName || c.author || 'Équipe pédago'}
                      </span>
                      {c.createdAt && (
                        <span className="text-xs text-[var(--text-muted)]">
                          · {new Date(c.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                      {c.content || c.text || c.comment || '–'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: decision form (3/5) ── */}
        <div className="col-span-3 flex flex-col gap-5">

          {/* Decision buttons */}
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">
              Décision du conseil
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DECISIONS.map(d => {
                const Icon = d.icon;
                const isSelected = decision === d.key;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setDecision(d.key)}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border font-medium text-base transition-all duration-150 ${
                      isSelected
                        ? `${d.active} border-transparent shadow-sm`
                        : 'bg-[var(--bg-base)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-high)] hover:border-[var(--border-default)]'
                    }`}
                  >
                    <Icon
                      size={17}
                      className={`flex-shrink-0 ${isSelected ? 'text-white' : d.iconColor}`}
                    />
                    <span className="truncate">{d.label}</span>
                    {isSelected && (
                      <CheckCircle size={13} className="ml-auto flex-shrink-0 opacity-80" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Observations */}
          <div>
            <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">
              Observations / Motif
            </label>
            <ItemList
              items={observations}
              onChange={setObservations}
              placeholder="Ex: Résultats insuffisants en mathématiques..."
            />
          </div>

          {/* Conditions */}
          <div>
            <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">
              Conditions
            </label>
            <ItemList
              items={conditions}
              onChange={setConditions}
              placeholder="Ex: Rattrapage mathématiques avant juin..."
            />
          </div>

          {/* Actions */}
          <Inline gap={3} justify="end" className="pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" onClick={onClose}>
              Annuler
            </Button>
            <Button
              variant="primary"
              icon={hasNext ? ChevronRight : CheckCircle}
              disabled={!decision}
              loading={saving}
              onClick={handleSave}
            >
              {hasNext ? 'Enregistrer & suivant' : 'Enregistrer'}
            </Button>
          </Inline>
        </div>
      </div>
    </Modal>
  );
}

// ── Flat student row ──────────────────────────────────────────────────
function StudentRow({ sc, studentData, onOpen, isOdd }) {
  const meta = decisionMeta(sc.decision);
  const decided = sc.decision && sc.decision !== 'pending';
  const gpa = studentData?.gpa ?? studentData?.averageGrade ?? null;
  const attendanceRate = studentData?.attendanceRate ?? null;

  return (
    <div
      className={`flex items-center gap-4 px-5 py-4 rounded-2xl cursor-pointer transition-colors hover:bg-[var(--bg-surface)] ${
        isOdd ? 'bg-transparent' : 'bg-[var(--bg-base)]'
      }`}
      onClick={() => onOpen(sc)}
    >
      {/* Status dot */}
      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
        decided ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
      }`} />

      {/* Name + matricule */}
      <div className="flex-1 min-w-0">
        <Text className="font-semibold truncate">{sc.name || 'Étudiant'}</Text>
        {sc.matricule && <Muted className="text-sm">{sc.matricule}</Muted>}
      </div>

      {/* Data strip */}
      <div className="hidden sm:flex items-center gap-5">
        {gpa !== null && (
          <div className="text-right w-16">
            <div className={`text-sm font-bold tabular-nums ${
              typeof gpa === 'number' && gpa < 2 ? 'text-red-600' : typeof gpa === 'number' && gpa >= 3 ? 'text-emerald-600' : 'text-[var(--text-primary)]'
            }`}>
              {typeof gpa === 'number' ? gpa.toFixed(2) : '—'}
            </div>
            <div className="text-xs text-[var(--text-muted)]">Moy.</div>
          </div>
        )}
        {attendanceRate !== null && (
          <div className="text-right w-16">
            <div className={`text-sm font-bold tabular-nums ${
              typeof attendanceRate === 'number' && attendanceRate < 75 ? 'text-amber-600' : 'text-[var(--text-primary)]'
            }`}>
              {typeof attendanceRate === 'number' ? `${Math.round(attendanceRate)}%` : '—'}
            </div>
            <div className="text-xs text-[var(--text-muted)]">Présence</div>
          </div>
        )}
        <div className="w-20">
          <RiskBadge gpa={gpa} attendanceRate={attendanceRate} />
        </div>
      </div>

      {/* Decision badge */}
      <div className="w-32 flex justify-center">
        {decided && meta ? (
          <Badge variant={meta.badge}>{meta.label}</Badge>
        ) : (
          <span className="text-sm text-[var(--text-muted)]">—</span>
        )}
      </div>

      {/* Action */}
      <Button
        variant={decided ? 'secondary' : 'primary'}
        size="sm"
        icon={decided ? Edit3 : ChevronRight}
        onClick={(e) => { e.stopPropagation(); onOpen(sc); }}
      >
        {decided ? 'Modifier' : 'Statuer'}
      </Button>
    </div>
  );
}

// ── Close council inline form ─────────────────────────────────────────
function CloseForm({ onClose, onCancel, closing }) {
  const [summary, setSummary] = useState('');
  const [observations, setObservations] = useState('');
  const [recommendations, setRecommendations] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onClose({
      summary,
      generalObservations: observations,
      recommendations: recommendations.split('\n').filter(Boolean),
    });
  };

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <Stack gap={5}>
            <Inline gap={3} align="center">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <Lock size={18} className="text-emerald-700" />
              </div>
              <Title className="text-lg">Clôturer le conseil</Title>
            </Inline>

            <div>
              <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Résumé du PV</label>
              <Textarea value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Résumé général de la séance..." rows={3} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Bilan de l'année</label>
              <Textarea value={observations} onChange={(e) => setObservations(e.target.value)} placeholder="Observations générales sur la promotion..." rows={3} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">Recommandations (une par ligne)</label>
              <Textarea value={recommendations} onChange={(e) => setRecommendations(e.target.value)} placeholder={"Ex: Renforcer l'accompagnement en mathématiques\nOrganiser un suivi mensuel des étudiants en difficulté"} rows={4} />
            </div>

            <Inline gap={3} justify="end">
              <Button type="button" variant="secondary" onClick={onCancel}>Annuler</Button>
              <Button type="submit" variant="primary" icon={Lock} loading={closing}>Confirmer la clôture</Button>
            </Inline>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}

// ── Main page ─────────────────────────────────────────────────────────
export default function ClassCouncilSession() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [council, setCouncil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [closing, setClosing] = useState(false);
  const [showCloseForm, setShowCloseForm] = useState(false);
  const [error, setError] = useState(null);
  const [activeCase, setActiveCase] = useState(null); // the sc being deliberated
  const [studentDataMap, setStudentDataMap] = useState({});

  const load = useCallback(async () => {
    try {
      const data = await apiService.getClassCouncil(id);
      const council = data?.council || data;
      setCouncil(council);

      // Fetch enrichment data
      if (council?.promotionId) {
        try {
          const studentsResp = await apiService.getStudents({ promotionId: council.promotionId, limit: 200 });
          const students = Array.isArray(studentsResp) ? studentsResp
            : Array.isArray(studentsResp?.data) ? studentsResp.data
            : Array.isArray(studentsResp?.students) ? studentsResp.students
            : [];
          const map = {};
          students.forEach(s => { const key = s._id || s.id; if (key) map[key] = s; });
          setStudentDataMap(map);
        } catch (_) { /* best-effort */ }
      }
    } catch (e) {
      setError('Impossible de charger le conseil');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleStart = async () => {
    setStarting(true);
    try {
      const result = await apiService.startClassCouncil(id);
      const updated = result?.council || result;
      setCouncil(updated);
      // Auto-open first pending
      const firstPending = (updated?.studentCases || []).find(sc => !sc.decision || sc.decision === 'pending');
      if (firstPending) setActiveCase(firstPending);
    } catch (e) {
      console.error(e);
    } finally {
      setStarting(false);
    }
  };

  const handleDecide = async (studentId, decisionData) => {
    setSaving(true);
    try {
      await apiService.recordClassCouncilDecision(id, studentId, decisionData);
      // Optimistic update
      let nextCase = null;
      setCouncil(prev => {
        const updated = {
          ...prev,
          studentCases: prev.studentCases.map(sc =>
            sc.studentId === studentId
              ? { ...sc, ...decisionData, status: 'decided', decidedAt: new Date().toISOString() }
              : sc
          ),
        };
        // Find next pending
        const remaining = updated.studentCases.filter(
          sc => (!sc.decision || sc.decision === 'pending') && sc.studentId !== studentId
        );
        nextCase = remaining[0] || null;
        return updated;
      });
      // Auto-advance to next pending, or close modal
      setActiveCase(nextCase);
    } catch (e) {
      console.error('Decision error:', e);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = async (minutesData) => {
    setClosing(true);
    try {
      await apiService.completeClassCouncil(id, minutesData);
      navigate(`/class-councils/${id}`);
    } catch (e) {
      console.error('Close error:', e);
      setClosing(false);
    }
  };

  const openCase = (sc) => {
    // Refresh sc from current council state
    const fresh = council?.studentCases?.find(c => c.studentId === sc.studentId) || sc;
    setActiveCase(fresh);
  };

  if (loading) return <Page><LoadingState message="Chargement de la séance..." /></Page>;
  if (error || !council) return <Page><EmptyState icon={Users} title="Conseil introuvable" description={error} /></Page>;

  const studentCases = council.studentCases || [];
  const decided = studentCases.filter(sc => sc.decision && sc.decision !== 'pending');
  const pending = studentCases.filter(sc => !sc.decision || sc.decision === 'pending');
  const progress = studentCases.length > 0 ? Math.round((decided.length / studentCases.length) * 100) : 0;
  const allDecided = pending.length === 0 && studentCases.length > 0;

  const isScheduled  = council.status === 'scheduled';
  const isInProgress = council.status === 'in_progress';
  const isCompleted  = council.status === 'completed';

  // Find the next pending after activeCase (for "Suivant" button in modal)
  const hasNextPending = activeCase
    ? pending.some(sc => sc.studentId !== activeCase.studentId)
    : false;

  return (
    <Page>
      <PageHeader
        title={council.sessionCode || 'Séance de délibération'}
        subtitle={`${council.promotionName || ''} — ${council.academicYear || ''} — Semestre ${council.semester || ''}`}
        backAction={() => navigate(`/class-councils/${id}`)}
        actions={
          isInProgress && !isCompleted && (
            <Button
              icon={Lock}
              variant={allDecided ? 'primary' : 'secondary'}
              disabled={!allDecided}
              onClick={() => setShowCloseForm(v => !v)}
              title={!allDecided ? `${pending.length} étudiant(s) sans décision` : undefined}
            >
              {allDecided ? 'Clôturer le conseil' : `Clôturer (${pending.length} en attente)`}
            </Button>
          )
        }
      />

      {/* Decision modal */}
      {activeCase && (
        <DecisionModal
          sc={activeCase}
          studentData={studentDataMap[activeCase.studentId]}
          onDecide={handleDecide}
          onClose={() => setActiveCase(null)}
          saving={saving}
          hasNext={hasNextPending}
        />
      )}

      {/* ── Not started yet ── */}
      {isScheduled && (
        <Card>
          <CardContent>
            <div className="flex flex-col items-center gap-5 py-8 text-center">
              <div className="w-20 h-20 rounded-2xl bg-[var(--accent-primary-subtle)] flex items-center justify-center">
                <Play size={32} className="text-[var(--accent-primary)]" />
              </div>
              <div>
                <Title className="text-2xl mb-2">Démarrer la séance</Title>
                <Muted className="text-base max-w-md">
                  Le conseil est planifié pour le {council.scheduledDate
                    ? new Date(council.scheduledDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
                    : '–'
                  } à {council.startTime || '–'}.
                  Cliquez sur "Démarrer" pour ouvrir la délibération.
                </Muted>
              </div>
              <Button icon={Play} size="lg" loading={starting} onClick={handleStart}>
                Démarrer le conseil
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Completed ── */}
      {isCompleted && (
        <Card>
          <CardContent>
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <div className="w-20 h-20 rounded-2xl bg-emerald-100 flex items-center justify-center">
                <CheckSquare size={32} className="text-emerald-600" />
              </div>
              <Title className="text-2xl">Conseil clôturé</Title>
              <Muted className="text-base">Ce conseil a été clôturé. Consultez le détail ou générez le PV.</Muted>
              <Button variant="secondary" icon={ArrowRight} onClick={() => navigate(`/class-councils/${id}`)}>
                Voir le compte-rendu
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── In progress ── */}
      {isInProgress && (
        <Stack gap={5}>

          {/* Progress bar */}
          <Card>
            <CardContent>
              <div className="flex items-center gap-6">
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <Text className="font-semibold">Progression des délibérations</Text>
                    <Text className="font-bold text-[var(--accent-primary)]">{decided.length} / {studentCases.length}</Text>
                  </div>
                  <div className="h-3 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                    <div className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-500" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="flex gap-4 mt-3 flex-wrap">
                    {[
                      { key: 'honors',           label: 'Félicitations', color: 'text-purple-600' },
                      { key: 'pass',             label: 'Passage',       color: 'text-emerald-600' },
                      { key: 'conditional_pass', label: 'Rattrapage',    color: 'text-amber-600' },
                      { key: 'repeat',           label: 'Redoublement',  color: 'text-red-600' },
                      { key: 'exclusion',        label: 'Exclusion',     color: 'text-red-900' },
                      { key: 'warning_academic', label: 'Avertissement', color: 'text-orange-600' },
                    ].map(({ key, label, color }) => {
                      const count = studentCases.filter(sc => sc.decision === key).length;
                      if (count === 0) return null;
                      return <span key={key} className={`text-sm font-medium ${color}`}>{label} : {count}</span>;
                    })}
                    {pending.length > 0 && (
                      <span className="text-sm font-medium text-[var(--text-muted)]">En attente : {pending.length}</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Close form */}
          {showCloseForm && (
            <CloseForm onClose={handleClose} onCancel={() => setShowCloseForm(false)} closing={closing} />
          )}

          {/* No students */}
          {studentCases.length === 0 && (
            <EmptyState icon={Users} title="Aucun étudiant" description="Ce conseil n'a pas d'étudiants associés." />
          )}

          {/* Table header */}
          {studentCases.length > 0 && (
            <Card>
              {/* Column headers */}
              <div className="flex items-center gap-4 px-5 py-3 border-b border-[var(--border-subtle)]">
                <div className="w-2.5 flex-shrink-0" />
                <div className="flex-1">
                  <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Étudiant</span>
                </div>
                <div className="hidden sm:flex items-center gap-5">
                  <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider w-16 text-right">Moy.</span>
                  <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider w-16 text-right">Présence</span>
                  <span className="w-20" />
                </div>
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider w-32 text-center">Décision</span>
                <span className="w-24" />
              </div>

              {/* Pending students first */}
              {pending.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-5 py-2.5 bg-amber-50 border-b border-amber-100">
                    <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    <Text className="text-sm font-semibold text-amber-700 uppercase tracking-wide">
                      En attente de décision ({pending.length})
                    </Text>
                  </div>
                  {pending.map((sc, i) => (
                    <StudentRow
                      key={sc.studentId}
                      sc={sc}
                      studentData={studentDataMap[sc.studentId]}
                      onOpen={openCase}
                      isOdd={i % 2 === 0}
                    />
                  ))}
                </div>
              )}

              {/* Decided students */}
              {decided.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-5 py-2.5 bg-emerald-50 border-b border-emerald-100 border-t border-[var(--border-subtle)]">
                    <CheckCircle size={14} className="text-emerald-500" />
                    <Text className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">
                      Décisions enregistrées ({decided.length})
                    </Text>
                  </div>
                  {decided.map((sc, i) => (
                    <StudentRow
                      key={sc.studentId}
                      sc={sc}
                      studentData={studentDataMap[sc.studentId]}
                      onOpen={openCase}
                      isOdd={i % 2 === 0}
                    />
                  ))}
                </div>
              )}
            </Card>
          )}
        </Stack>
      )}
    </Page>
  );
}
