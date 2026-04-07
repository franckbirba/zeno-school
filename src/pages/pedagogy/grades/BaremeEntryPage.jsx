import React, { useMemo, useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Users } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { computeGradePreview } from '../../../utils/tesseractClient';
import { BaremeSpreadsheet } from './components';
import {
  Page,
  PageHeader,
  Card,
  Button,
  Inline,
  Flex,
  Muted,
  Strong,
  Badge,
  EmptyState,
  LoadingState,
  Toast,
  useToast,
} from '../../../components/ui';
import apiService from '../../../services/apiService';

const getId = (obj) => obj?._id || obj?.id;

export default function BaremeEntryPage() {
  const { code, baremeId } = useParams();
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();

  const [scores, setScores] = useState({});
  const [saving, setSaving] = useState(false);
  const [resultsLoaded, setResultsLoaded] = useState(false);

  const {
    tesseractModules,
    baremes,
    students,
    fetchTesseractModules,
    fetchBaremes,
    fetchStudents,
    loading,
  } = useApiStore();

  // Fetch base data
  useEffect(() => {
    fetchTesseractModules();
    fetchBaremes();
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Find the tesseract module definition for this code
  const tesseractModule = useMemo(() => {
    return tesseractModules.find(m => m.moduleCode === code || m.code === code);
  }, [tesseractModules, code]);

  // Find the bareme
  const bareme = useMemo(() => {
    return baremes.find(b => {
      const bid = getId(b);
      return bid === baremeId || b.sauronId === baremeId;
    });
  }, [baremes, baremeId]);

  // Extract criteria from bareme
  const criteria = useMemo(() => {
    if (!bareme?.criteria) return [];
    return (bareme.criteria || []).map(c => ({
      name: c.name,
      category: c.category || c.block || '',
      requiresValidation: c.requiresValidation || false,
      requiresValue: c.requiresValue !== false,
      maxValue: c.maxValue || c.max || 10,
      weight: c.weight || 0,
      block: c.block || c.category || 'General',
    }));
  }, [bareme]);

  // Student list (simplified for spreadsheet)
  const studentList = useMemo(() => {
    return students.map(s => ({
      id: getId(s),
      name: `${s.lastName || ''} ${s.firstName || ''}`.trim() || s.login || '—',
      lastName: s.lastName,
      firstName: s.firstName,
    }));
  }, [students]);

  // Load existing bareme results
  useEffect(() => {
    if (!baremeId || resultsLoaded) return;

    async function loadResults() {
      try {
        const data = await apiService.get(`/bareme-results/bareme/${baremeId}`);
        const results = Array.isArray(data) ? data : (data.data || []);
        const loaded = {};
        results.forEach(r => {
          const sid = r.studentId || getId(r.student);
          if (!sid) return;
          loaded[sid] = {};
          if (r.scores && typeof r.scores === 'object') {
            Object.entries(r.scores).forEach(([criterionName, scoreData]) => {
              loaded[sid][criterionName] = {
                value: scoreData.value ?? scoreData ?? '',
                validated: scoreData.validated ?? false,
              };
            });
          }
        });
        setScores(loaded);
        setResultsLoaded(true);
      } catch {
        // No existing results, start fresh
        setResultsLoaded(true);
      }
    }

    loadResults();
  }, [baremeId, resultsLoaded]);

  // Handle score change
  const handleScoreChange = useCallback((studentId, criterionName, scoreData) => {
    setScores(prev => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [criterionName]: scoreData,
      },
    }));
  }, []);

  // Compute live grade previews
  const gradePreview = useMemo(() => {
    if (!tesseractModule) return {};

    const previews = {};
    studentList.forEach(student => {
      const studentScores = scores[student.id];
      if (!studentScores || Object.keys(studentScores).length === 0) return;

      // The scaleId key is the bareme's sauronId (or baremeId)
      const scaleId = bareme?.sauronId || baremeId;
      const scoresByScaleId = { [scaleId]: studentScores };

      try {
        previews[student.id] = computeGradePreview(tesseractModule, scoresByScaleId);
      } catch {
        // Preview computation failed, skip
      }
    });
    return previews;
  }, [tesseractModule, studentList, scores, bareme, baremeId]);

  // Save all scores
  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const entries = [];
      Object.entries(scores).forEach(([studentId, studentScores]) => {
        if (Object.keys(studentScores).length === 0) return;
        entries.push({
          baremeId,
          studentId,
          scores: studentScores,
        });
      });

      if (entries.length === 0) {
        showToast('Aucune note a enregistrer', 'warning');
        setSaving(false);
        return;
      }

      await apiService.post('/bareme-results/bulk', { results: entries });
      showToast(`${entries.length} resultat(s) enregistre(s)`, 'success');
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    } finally {
      setSaving(false);
    }
  }, [scores, baremeId, showToast]);

  // Stats
  const entryStats = useMemo(() => {
    const total = studentList.length;
    const filled = studentList.filter(s => {
      const ss = scores[s.id];
      return ss && Object.values(ss).some(v => v.value !== '' && v.value != null);
    }).length;
    return { total, filled, pct: total > 0 ? Math.round((filled / total) * 100) : 0 };
  }, [studentList, scores]);

  const isLoading = loading?.tesseractModules || loading?.baremes || loading?.students;

  if (isLoading) {
    return (
      <Page>
        <PageHeader
          title="Chargement..."
          backAction={() => navigate(`/grades/modules/${code}`)}
        />
        <LoadingState message="Chargement du bareme..." />
      </Page>
    );
  }

  const baremeName = bareme?.name || bareme?.title || `Bareme ${baremeId}`;
  const moduleName = tesseractModule?.name || tesseractModule?.moduleCode || code;

  return (
    <Page>
      <PageHeader
        title={baremeName}
        subtitle={`${moduleName} · Saisie des notes`}
        backAction={() => navigate(`/grades/modules/${code}`)}
        actions={
          <Inline gap={2}>
            <Button
              variant="primary-solid"
              icon={Save}
              onClick={handleSave}
              disabled={saving || entryStats.filled === 0}
            >
              {saving ? 'Enregistrement...' : 'Enregistrer tout'}
            </Button>
          </Inline>
        }
      />

      {/* Status bar */}
      <Flex justify="between" align="center" className="mb-3 px-1">
        <Inline gap={4}>
          <Inline gap={2}>
            <Strong className="text-lg">{entryStats.filled}</Strong>
            <Muted>/ {entryStats.total} etudiants saisis</Muted>
          </Inline>
          <Badge variant={entryStats.pct === 100 ? 'success' : entryStats.pct > 50 ? 'warning' : 'default'}>
            {entryStats.pct}%
          </Badge>
        </Inline>
        <Muted className="text-xs">
          Tab = colonne suivante, Entree = ligne suivante, Fleches = navigation
        </Muted>
      </Flex>

      {/* Legend */}
      <Flex gap={4} className="mb-3 px-1">
        <Inline gap={1}>
          <span className="inline-block w-3 h-3 rounded bg-emerald-100 border border-emerald-300" />
          <Muted className="text-xs">&ge;70%</Muted>
        </Inline>
        <Inline gap={1}>
          <span className="inline-block w-3 h-3 rounded bg-amber-100 border border-amber-300" />
          <Muted className="text-xs">40-70%</Muted>
        </Inline>
        <Inline gap={1}>
          <span className="inline-block w-3 h-3 rounded bg-red-100 border border-red-300" />
          <Muted className="text-xs">&lt;40%</Muted>
        </Inline>
      </Flex>

      {studentList.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun etudiant"
          description="Aucun etudiant trouve pour cette saisie."
        />
      ) : criteria.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun critere"
          description="Ce bareme n'a aucun critere defini."
        />
      ) : (
        <BaremeSpreadsheet
          students={studentList}
          criteria={criteria}
          scores={scores}
          onScoreChange={handleScoreChange}
          gradePreview={gradePreview}
        />
      )}

      <Toast {...toastProps} />
    </Page>
  );
}
