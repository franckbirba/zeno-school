import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check, Users, TrendingUp, BarChart3, ArrowLeft,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useURLState, useURLFilter } from '../../../hooks/useURLState';
import { useDatasetUIStore } from '../../../store/datasetUIStore';
import { BulkGradeEntry } from './components';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Card,
  Button,
  Badge,
  Avatar,
  Divider,
  Muted,
  Title,
  Strong,
  Text,
  Input,
  DataList,
  StatCard,
  FilterSelect,
  EmptyState,
  Toast,
  useToast,
} from '../../../components/ui';
import { generateModuleTranscriptPDF } from '../../../utils/exportUtils';

function GradeBadge({ grade, type = 'numeric' }) {
  if (type === 'letter') {
    const variants = { A: 'success', B: 'info', C: 'warning', D: 'warning', F: 'error' };
    return <Badge variant={variants[grade] || 'default'}>{grade}</Badge>;
  }
  const numGrade = parseFloat(grade);
  let variant = 'default';
  if (numGrade >= 16) variant = 'success';
  else if (numGrade >= 14) variant = 'info';
  else if (numGrade >= 12) variant = 'warning';
  else if (numGrade >= 10) variant = 'warning';
  else variant = 'error';
  return <Badge variant={variant}>{numGrade.toFixed(1)}</Badge>;
}

const getId = (obj) => obj._id || obj.id;

function letterGrade(num) {
  if (num >= 16) return 'A';
  if (num >= 14) return 'B';
  if (num >= 12) return 'C';
  if (num >= 10) return 'D';
  return 'F';
}

export default function GradeEntryPage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toastProps, showToast } = useToast();
  const {
    students, modules, grades, promotions,
    fetchStudents, fetchModules, fetchGrades, fetchPromotions,
    upsertGrade,
  } = useApiStore();

  const searchQuery = searchParams.get('q') || '';
  const [mode, setMode] = useURLState('view', 'bulk');
  const [selectedPromo, setSelectedPromo] = useURLFilter('promotion', '');
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Register with datasetUIStore so the Header renders search + views + actions
  const { register, update, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    fetchPromotions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    registeredRef.current = true;
    register({
      config: {
        id: 'grade-entry',
        label: 'Étudiant',
        labelPlural: 'Étudiants',
        icon: 'ClipboardCheck',
        search: { placeholder: 'Rechercher un etudiant...' },
        views: [
          { id: 'bulk', label: 'Grille', default: true },
          { id: 'individual', label: 'Individuel' },
        ],
        actions: {
          header: [
            { id: 'export-pdf', label: 'Exporter PDF', icon: 'FileDown', variant: 'secondary' },
            { id: 'save-all', label: 'Enregistrer tout', icon: 'Check', variant: 'primary-solid' },
          ],
        },
      },
      filterConfigs: [],
      totalCount: students.length,
      filteredCount: 0,
      onAction: (actionId) => {
        if (actionId === 'export-pdf') handleExportPDF();
        if (actionId === 'save-all') handleSave();
      },
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []);

  const module = useMemo(() => {
    return modules.find(m => getId(m) === moduleId);
  }, [modules, moduleId]);

  const validGrades = useMemo(() => {
    const moduleIds = new Set(modules.map(m => getId(m)));
    return grades.filter(g => moduleIds.has(g.moduleId));
  }, [grades, modules]);

  const moduleGrades = useMemo(() => {
    return validGrades.filter(g => g.moduleId === moduleId);
  }, [validGrades, moduleId]);

  const [gradeEntries, setGradeEntries] = useState({});

  // Initialize grade entries when module and filtered students change
  useEffect(() => {
    if (!module || filteredStudents.length === 0) return;
    setGradeEntries(prev => {
      const entries = { ...prev };
      filteredStudents.forEach(s => {
        const sid = getId(s);
        // Skip if already initialized (preserves user edits)
        if (entries[sid]) return;
        const existingGrade = validGrades.find(g => g.studentId === sid && g.moduleId === moduleId);
        if (module.gradingScale && module.gradingScale.length > 0) {
          entries[sid] = { breakdown: {}, final: existingGrade?.grade || null };
          module.gradingScale.forEach(item => {
            entries[sid].breakdown[item.name] = existingGrade?.breakdown?.[item.name] || '';
          });
        } else {
          entries[sid] = { breakdown: {}, final: existingGrade?.grade ?? '' };
        }
      });
      return entries;
    });
  }, [module, filteredStudents, validGrades, moduleId]);

  const calculateFinalGrade = (studentId) => {
    if (!module?.gradingScale || module.gradingScale.length === 0) {
      return gradeEntries[studentId]?.final || null;
    }
    let totalWeightedGrade = 0;
    let totalWeight = 0;
    module.gradingScale.forEach(item => {
      const grade = parseFloat(gradeEntries[studentId]?.breakdown[item.name]);
      if (!isNaN(grade) && grade !== '') {
        totalWeightedGrade += (grade * item.weight) / 100;
        totalWeight += item.weight;
      }
    });
    if (totalWeight === 0) return null;
    return (totalWeightedGrade * 100 / totalWeight).toFixed(2);
  };

  const handleBreakdownChange = (studentId, itemName, value) => {
    setGradeEntries(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        breakdown: { ...prev[studentId].breakdown, [itemName]: value },
      },
    }));
  };

  const handleLegacyGradeChange = (studentId, value) => {
    setGradeEntries(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], final: value },
    }));
  };

  const handleSave = async () => {
    const newGrades = filteredStudents
      .map(student => {
        const sid = getId(student);
        const finalGrade = calculateFinalGrade(sid);
        if (!finalGrade) return null;
        const numGrade = parseFloat(finalGrade);
        return {
          studentId: sid,
          moduleId: moduleId,
          grade: numGrade,
          breakdown: gradeEntries[sid]?.breakdown || {},
          letterGrade: letterGrade(numGrade),
          status: 'validated',
          date: new Date().toISOString().split('T')[0],
        };
      })
      .filter(g => g !== null);

    try {
      await Promise.all(newGrades.map(grade => upsertGrade(grade)));
      showToast('Notes enregistrees', 'success');
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    }
  };

  // Bulk mode callbacks
  const handleBulkSaveAll = useCallback(async (gradesMap) => {
    const newGrades = Object.entries(gradesMap).map(([studentId, data]) => ({
      studentId,
      moduleId,
      grade: data.grade,
      breakdown: data.breakdown,
      letterGrade: letterGrade(data.grade),
      status: 'validated',
      date: new Date().toISOString().split('T')[0],
    }));
    await Promise.all(newGrades.map(grade => upsertGrade(grade)));
  }, [moduleId, upsertGrade]);

  const handleBulkSaveOne = useCallback(async (studentId, data) => {
    await upsertGrade({
      studentId,
      moduleId,
      grade: data.grade,
      breakdown: data.breakdown,
      letterGrade: letterGrade(data.grade),
      status: 'validated',
      date: new Date().toISOString().split('T')[0],
    });
  }, [moduleId, upsertGrade]);

  // The promotion filter value can be a promotionId or a cursusId (from Grades dataset filter)
  // Build a set of matching promotion IDs
  const matchingPromoIds = useMemo(() => {
    if (!selectedPromo) return null;
    // Direct match: the value IS a promotion ID
    const directMatch = promotions.find(p => (p._id || p.id) === selectedPromo);
    if (directMatch) return new Set([selectedPromo]);
    // Indirect match: the value is a cursusId — find all promotions with that cursusId
    const byField = promotions.filter(p => p.cursusId === selectedPromo || (p._id || p.id) === selectedPromo);
    return new Set(byField.map(p => p._id || p.id));
  }, [selectedPromo, promotions]);

  const filteredStudents = useMemo(() => students.filter(s => {
    // Require promotion selection
    if (!matchingPromoIds) return false;
    if (!matchingPromoIds.has(s.promotionId)) return false;
    // Global search from Header
    if (searchQuery) {
      const search = searchQuery.toLowerCase();
      return (
        s.firstName?.toLowerCase().includes(search) ||
        s.lastName?.toLowerCase().includes(search) ||
        s.matricule?.toLowerCase().includes(search) ||
        s.email?.toLowerCase().includes(search)
      );
    }
    return true;
  }), [students, matchingPromoIds, searchQuery]);

  // Keep Header counts in sync
  useEffect(() => {
    if (registeredRef.current) {
      update({ totalCount: students.length, filteredCount: filteredStudents.length });
    }
  }, [students.length, filteredStudents.length]);

  const promotionOptions = [
    { value: '', label: 'Sélectionner une promotion' },
    ...promotions.map(p => ({ value: p.cursusId || p._id || p.id, label: p.name })),
  ];

  const stats = useMemo(() => {
    const values = filteredStudents
      .map(s => calculateFinalGrade(getId(s)))
      .filter(v => v !== null)
      .map(Number);
    if (values.length === 0) return null;
    const sum = values.reduce((a, b) => a + b, 0);
    return {
      count: values.length,
      avg: (sum / values.length).toFixed(2),
      min: Math.min(...values).toFixed(1),
      max: Math.max(...values).toFixed(1),
      passed: values.filter(v => v >= 10).length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeEntries, filteredStudents]);

  if (!module) {
    return (
      <Page>
        <PageHeader
          title="Module introuvable"
          actions={<Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/grades')}>Retour</Button>}
        />
      </Page>
    );
  }

  const hasGradingScale = module.gradingScale && module.gradingScale.length > 0;
  const isBulkMode = mode === 'bulk';

  // Student detail view for grading scale (individual mode only)
  if (selectedStudent && hasGradingScale && !isBulkMode) {
    return (
      <Page>
        <PageHeader
          title={`${selectedStudent.firstName} ${selectedStudent.lastName}`}
          subtitle={`${module.name} - ${module.code}`}
          backAction={() => setSelectedStudent(null)}
          actions={
            <Button
              variant="primary-solid"
              icon={Check}
              onClick={() => {
                const sid = getId(selectedStudent);
                const finalGrade = calculateFinalGrade(sid);
                if (finalGrade) {
                  const numGrade = parseFloat(finalGrade);
                  const gradeToSave = {
                    studentId: sid,
                    moduleId: moduleId,
                    grade: numGrade,
                    breakdown: gradeEntries[sid].breakdown,
                    letterGrade: letterGrade(numGrade),
                    status: 'validated',
                    date: new Date().toISOString().split('T')[0],
                  };
                  upsertGrade(gradeToSave).then(() => {
                    showToast('Note enregistree', 'success');
                    setSelectedStudent(null);
                  }).catch(err => showToast(`Erreur: ${err.message}`, 'error'));
                }
              }}
              disabled={!calculateFinalGrade(getId(selectedStudent))}
            >
              Enregistrer cette note
            </Button>
          }
        />

        <Stack gap={3}>
          <Flex gap={3} align="center">
            <Avatar firstName={selectedStudent.firstName} lastName={selectedStudent.lastName} size="lg" shape="square" />
            <Stack gap={0}>
              <Title>{selectedStudent.firstName} {selectedStudent.lastName}</Title>
              <Muted>{module.name} - {module.code}</Muted>
            </Stack>
          </Flex>

          <Divider />

          <Stack gap={3}>
            {module.gradingScale.map((item, index) => (
              <Card key={index} bordered>
                <Flex justify="between" align="start" className="mb-3">
                  <Stack gap={0}>
                    <Title>{item.name}</Title>
                    <Muted className="capitalize">{item.type}</Muted>
                  </Stack>
                  <Badge variant="info">{item.weight}%</Badge>
                </Flex>
                <Flex gap={3} align="center">
                  <Input
                    type="number" min="0" max="20" step="0.5"
                    value={gradeEntries[getId(selectedStudent)]?.breakdown[item.name] || ''}
                    onChange={(e) => handleBreakdownChange(getId(selectedStudent), item.name, e.target.value)}
                    className="flex-1 text-center font-medium"
                    placeholder="--"
                  />
                  <Muted>/20</Muted>
                  {gradeEntries[getId(selectedStudent)]?.breakdown[item.name] && (
                    <GradeBadge grade={gradeEntries[getId(selectedStudent)].breakdown[item.name]} />
                  )}
                </Flex>
              </Card>
            ))}
          </Stack>

          <Divider />

          <Card>
            <Flex justify="between" align="center">
              <Title>Note finale calculee</Title>
              <Inline gap={3}>
                {calculateFinalGrade(getId(selectedStudent)) ? (
                  <>
                    <Strong className="text-2xl">{calculateFinalGrade(getId(selectedStudent))}</Strong>
                    <Muted>/20</Muted>
                    <GradeBadge grade={calculateFinalGrade(getId(selectedStudent))} />
                  </>
                ) : (
                  <Muted>Aucune note saisie</Muted>
                )}
              </Inline>
            </Flex>
          </Card>
        </Stack>
        <Toast {...toastProps} />
      </Page>
    );
  }

  const handleExportPDF = () => {
    generateModuleTranscriptPDF(module, filteredStudents, moduleGrades, {
      calculateFinalGrade,
    });
    showToast('PDF genere avec succes', 'success');
  };

  // Main view
  return (
    <Page fillHeight>
      {/* Promotion filter + stats summary */}
      <Flex gap={3} align="center" className="flex-shrink-0 flex-wrap">
        <FilterSelect
          value={selectedPromo}
          onChange={setSelectedPromo}
          options={promotionOptions}
        />

        {hasGradingScale && selectedPromo && (
          <Inline gap={2}>
            {module.gradingScale.map((item, i) => (
              <Badge key={i} variant="default">{item.name} ({item.weight}%)</Badge>
            ))}
          </Inline>
        )}

        <Muted className="text-base">
          {filteredStudents.length} / {moduleGrades.length} notes saisies
        </Muted>
        {stats && (
          <Badge variant={parseFloat(stats.avg) >= 10 ? 'success' : 'warning'}>{stats.avg}%</Badge>
        )}
      </Flex>

      {!selectedPromo ? (
        <EmptyState
          icon={Users}
          title="Selectionnez une promotion"
          description="Veuillez selectionner une promotion pour saisir les notes."
        />
      ) : filteredStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun etudiant"
          description="Aucun etudiant ne correspond aux criteres de recherche."
        />
      ) : isBulkMode ? (
        <BulkGradeEntry
          students={filteredStudents}
          module={module}
          existingGrades={moduleGrades}
          onSaveAll={handleBulkSaveAll}
          onSaveOne={handleBulkSaveOne}
        />
      ) : (
        /* Individual mode: list view */
        <Stack gap={4}>
          {stats && (
            <Flex gap={6} align="center" className="py-3 border-b border-[var(--border-default)]">
              <StatCard icon={BarChart3} label="NOTES" value={stats.count} color="gray" />
              <StatCard icon={TrendingUp} label="MOYENNE" value={stats.avg} color="blue" />
              <StatCard label="MIN" value={stats.min} color="red" />
              <StatCard label="MAX" value={stats.max} color="green" />
              <StatCard icon={Check} label="VALIDES" value={stats.passed} color="green" />
            </Flex>
          )}

          {hasGradingScale ? (
            <DataList
              data={filteredStudents}
              pageSize={20}
              emptyMessage="Aucun etudiant"
              emptyIcon={Users}
              renderItem={(student) => {
                const finalGrade = calculateFinalGrade(getId(student));
                return (
                  <Flex
                    key={getId(student)}
                    gap={4}
                    className="p-3 hover:bg-[var(--bg-base)] cursor-pointer transition-colors"
                    onClick={() => setSelectedStudent(student)}
                  >
                    <Avatar firstName={student.firstName} lastName={student.lastName} size="sm" shape="square" />
                    <Stack gap={0} className="flex-1">
                      <Title>{student.firstName} {student.lastName}</Title>
                      <Muted>{student.matricule}</Muted>
                    </Stack>
                    <Inline gap={3}>
                      {finalGrade ? (
                        <>
                          <Text variant="value">{finalGrade}</Text>
                          <Muted>/20</Muted>
                          <GradeBadge grade={finalGrade} />
                        </>
                      ) : (
                        <Muted>Non note</Muted>
                      )}
                    </Inline>
                  </Flex>
                );
              }}
            />
          ) : (
            <DataList
              data={filteredStudents}
              pageSize={20}
              emptyMessage="Aucun etudiant"
              emptyIcon={Users}
              renderItem={(student) => {
                const sid = getId(student);
                return (
                  <Flex key={sid} gap={4} className="p-3">
                    <Avatar firstName={student.firstName} lastName={student.lastName} size="sm" shape="square" />
                    <Stack gap={0} className="flex-1">
                      <Title>{student.firstName} {student.lastName}</Title>
                      <Muted>{student.matricule}</Muted>
                    </Stack>
                    <Inline gap={3}>
                      <Input
                        type="number" min="0" max="20" step="0.5"
                        value={gradeEntries[sid]?.final || ''}
                        onChange={(e) => handleLegacyGradeChange(sid, e.target.value)}
                        className="w-20 text-center font-medium"
                        placeholder="--"
                      />
                      <Muted>/20</Muted>
                      {gradeEntries[sid]?.final && <GradeBadge grade={gradeEntries[sid].final} />}
                    </Inline>
                  </Flex>
                );
              }}
            />
          )}
        </Stack>
      )}
      <Toast {...toastProps} />
    </Page>
  );
}
