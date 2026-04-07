import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download, Check, Save, Pencil,
  BookOpen, Award, TrendingUp,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useDatasetUIStore } from '../../../store/datasetUIStore';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  Stack,
  Flex,
  Inline,
  Button,
  IconButton,
  Badge,
  EmptyState,
  Muted,
  Text,
  Strong,
  Input,
  EntityLink,
  LoadingState,
  Toast,
  useToast,
} from '../../../components/ui';

// ─── Helpers ──────────────────────────────────────────────

const getId = (obj) => obj._id || obj.id;

function letterGrade(num) {
  if (num >= 16) return 'A';
  if (num >= 14) return 'B';
  if (num >= 12) return 'C';
  if (num >= 10) return 'D';
  return 'F';
}

function gradeVariant(num) {
  if (num >= 16) return 'success';
  if (num >= 14) return 'info';
  if (num >= 10) return 'warning';
  return 'error';
}

// ─── Editable Grade Row ──────────────────────────────────

function GradeRow({ grade, module, moduleId, onSave }) {
  const existingGrade = grade?.grade;
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(existingGrade ?? ''));
  const [saving, setSaving] = useState(false);

  const numValue = parseFloat(value);
  const isValid = !isNaN(numValue) && numValue >= 0 && numValue <= 20;
  const hasChanged = isValid && numValue !== existingGrade;

  const handleSave = async () => {
    if (!hasChanged) return;
    setSaving(true);
    try {
      await onSave(grade || { moduleId }, numValue);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') {
      setValue(String(existingGrade ?? ''));
      setEditing(false);
    }
  };

  return (
    <Flex
      align="center"
      className="py-4 px-5 border-b border-[var(--border-default)] last:border-b-0 hover:bg-[var(--bg-base)] transition-colors"
    >
      {/* Module info */}
      <Stack gap={0} className="flex-1 min-w-0">
        <EntityLink
          type="module"
          id={moduleId}
          label={module?.name || 'Module inconnu'}
          variant="plain"
          className="font-medium text-base"
        />
        <Muted>{module?.code}</Muted>
      </Stack>

      {/* Credits */}
      <Text className="w-20 text-center text-base tabular-nums">
        {module?.credits || '-'}
      </Text>

      {/* Grade — editable */}
      <Flex align="center" gap={2} className="w-40 justify-center">
        {editing ? (
          <Flex align="center" gap={1}>
            <Input
              type="number"
              min="0"
              max="20"
              step="0.5"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => { if (!hasChanged) setEditing(false); }}
              className="w-20 text-center text-base font-medium !py-2"
              autoFocus
            />
            <Muted>/20</Muted>
            {hasChanged && (
              <IconButton
                icon={Check}
                variant="ghost"
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="text-[var(--accent-primary)]"
              />
            )}
          </Flex>
        ) : (
          <Flex
            align="center"
            gap={2}
            className="cursor-pointer group"
            onClick={() => setEditing(true)}
          >
            {existingGrade != null ? (
              <Badge variant={gradeVariant(existingGrade)} className="text-base px-3 py-1">
                {parseFloat(existingGrade).toFixed(1)}
              </Badge>
            ) : (
              <Text className="text-base text-[var(--text-muted)] px-3 py-1">--</Text>
            )}
            <Pencil
              size={14}
              className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </Flex>
        )}
      </Flex>

      {/* Letter */}
      <Text className="w-16 text-center">
        {existingGrade != null ? (
          <Badge variant={gradeVariant(existingGrade)}>{letterGrade(existingGrade)}</Badge>
        ) : <Muted>--</Muted>}
      </Text>

      {/* Status */}
      <Flex className="w-28 justify-center">
        {existingGrade != null ? (
          <Badge variant={existingGrade >= 10 ? 'success' : 'error'} dot>
            {existingGrade >= 10 ? 'Validé' : 'Non validé'}
          </Badge>
        ) : (
          <Muted>Non noté</Muted>
        )}
      </Flex>
    </Flex>
  );
}

// ─── StudentGradesPage ───────────────────────────────────

export default function StudentGradesPage() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toastProps, showToast } = useToast();
  const searchQuery = searchParams.get('q') || '';

  const {
    students,
    modules,
    grades,
    promotions,
    fetchStudents,
    fetchModules,
    fetchGrades,
    fetchPromotions,
    upsertGrade,
  } = useApiStore();

  // Register with datasetUIStore so Header renders search + export action
  const { register, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  useEffect(() => {
    registeredRef.current = true;
    register({
      config: {
        id: 'student-grades',
        label: 'Module',
        labelPlural: 'Modules',
        icon: 'BookOpen',
        search: { placeholder: 'Rechercher un module...' },
        views: [],
        actions: {
          header: [
            { id: 'export', label: 'Exporter relevé', icon: 'Download', variant: 'primary-solid' },
          ],
        },
      },
      filterConfigs: [],
      totalCount: 0,
      filteredCount: 0,
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []);

  useEffect(() => {
    if (students.length === 0) fetchStudents();
    if (modules.length === 0) fetchModules();
    if (grades.length === 0) fetchGrades();
    if (promotions.length === 0) fetchPromotions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const student = useMemo(() => {
    if (!studentId || students.length === 0) return null;
    return students.find(s => String(getId(s)) === String(studentId)) || null;
  }, [students, studentId]);

  const promo = useMemo(() => {
    if (!student?.promotionId) return null;
    return promotions.find(p => String(getId(p)) === String(student.promotionId));
  }, [student, promotions]);

  // Build a map of moduleId → module for fast lookup
  const moduleMap = useMemo(() => {
    const map = {};
    modules.forEach(m => { map[getId(m)] = m; });
    return map;
  }, [modules]);

  // All modules from the student's cursus (via promotion)
  const cursusModules = useMemo(() => {
    if (!promo) return modules; // fallback: show all modules
    return modules.filter(m => m.cursusId === promo.cursusId);
  }, [modules, promo]);

  // Grade lookup: moduleId → grade record
  const gradeByModule = useMemo(() => {
    if (!student) return {};
    const sid = getId(student);
    const map = {};
    grades.forEach(g => {
      if (g.studentId === sid) map[g.moduleId] = g;
    });
    return map;
  }, [student, grades]);

  // Merged list: every cursus module with its grade (or null), filtered by search
  const moduleRows = useMemo(() => {
    return cursusModules
      .map(mod => {
        const moduleId = getId(mod);
        return {
          moduleId,
          module: mod,
          grade: gradeByModule[moduleId] || null,
        };
      })
      .filter(row => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          row.module?.name?.toLowerCase().includes(q) ||
          row.module?.code?.toLowerCase().includes(q)
        );
      });
  }, [cursusModules, gradeByModule, searchQuery]);

  const gradedRows = moduleRows.filter(r => r.grade);

  // Compute stats from actual grade data
  const stats = useMemo(() => {
    const graded = moduleRows.filter(r => r.grade);
    const validated = graded.filter(r => r.grade.grade >= 10);
    const totalCredits = moduleRows.reduce((sum, r) => sum + (r.module?.credits || 0), 0);
    const earnedCredits = validated.reduce((sum, r) => sum + (r.module?.credits || 0), 0);
    const gradeValues = graded.map(r => r.grade.grade).filter(v => v != null);
    const avg = gradeValues.length > 0
      ? (gradeValues.reduce((a, b) => a + b, 0) / gradeValues.length)
      : 0;

    return {
      moduleCount: graded.length,
      totalModules: moduleRows.length,
      validated: validated.length,
      totalCredits,
      earnedCredits,
      avg: avg.toFixed(2),
    };
  }, [moduleRows]);

  // Save a single grade inline (create or update)
  const handleSaveGrade = useCallback(async (gradeOrStub, newGradeValue) => {
    try {
      await upsertGrade({
        studentId: getId(student),
        moduleId: gradeOrStub.moduleId,
        grade: newGradeValue,
        letterGrade: letterGrade(newGradeValue),
        status: 'validated',
        date: new Date().toISOString().split('T')[0],
      });
      showToast('Note enregistrée', 'success');
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
      throw error;
    }
  }, [student, upsertGrade, showToast]);

  const loading = students.length === 0;

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement du relevé de notes..." />
      </Page>
    );
  }

  if (!student) {
    return (
      <Page>
        <EmptyState
          icon={BookOpen}
          title="Étudiant introuvable"
          description="L'étudiant demandé n'existe pas ou a été supprimé."
          action={() => navigate('/grades?tab=students')}
          actionLabel="Retour aux notes"
        />
      </Page>
    );
  }

  const promoLabel = promo?.name || student.promoName || '';

  return (
    <Page>
      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={`${student.matricule || ''} ${promoLabel ? `— ${promoLabel}` : ''}`}
        backAction={() => navigate(-1)}
      />

      <Stack gap={6}>
        <StatsGrid columns={4}>
          <StatCard icon={BookOpen} label="Modules notés" value={`${stats.moduleCount}/${stats.totalModules}`} color="blue" />
          <StatCard icon={Award} label="Crédits acquis" value={`${stats.earnedCredits}/${stats.totalCredits}`} color="green" />
          <StatCard icon={Check} label="Validés" value={stats.validated} color="green" />
          <StatCard icon={TrendingUp} label="Moyenne" value={stats.avg} color={parseFloat(stats.avg) >= 10 ? 'green' : 'red'} />
        </StatsGrid>

        {moduleRows.length > 0 ? (
          <Stack gap={0} className="bg-[var(--bg-card)] rounded-2xl shadow-[var(--shadow-sm)] overflow-hidden">
            {/* Table header */}
            <Flex
              align="center"
              className="py-3 px-5 border-b border-[var(--border-default)] bg-[var(--bg-base)]"
            >
              <Text className="flex-1 text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Module</Text>
              <Text className="w-20 text-center text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Crédits</Text>
              <Text className="w-40 text-center text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Note</Text>
              <Text className="w-16 text-center text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Lettre</Text>
              <Text className="w-28 text-center text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Statut</Text>
            </Flex>

            {/* All modules — graded first, then ungraded */}
            {moduleRows
              .sort((a, b) => (a.grade ? 0 : 1) - (b.grade ? 0 : 1))
              .map(row => (
                <GradeRow
                  key={row.moduleId}
                  grade={row.grade}
                  module={row.module}
                  moduleId={row.moduleId}
                  onSave={handleSaveGrade}
                />
              ))}
          </Stack>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="Aucun module"
            description="Aucun module n'est associé à la promotion de cet étudiant."
          />
        )}
      </Stack>

      <Toast {...toastProps} />
    </Page>
  );
}
