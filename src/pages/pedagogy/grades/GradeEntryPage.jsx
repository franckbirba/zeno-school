import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Check, BookOpen, Users, TrendingUp, BarChart3, ArrowLeft,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useURLSearch } from '../../../hooks/useURLState';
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
  SearchField,
  DataList,
  StatCard,
  Toast,
  useToast,
} from '../../../components/ui';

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

export default function GradeEntryPage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();
  const {
    students, modules, grades,
    fetchStudents, fetchModules, fetchGrades,
    addGrade: apiAddGrade,
  } = useApiStore();

  const [searchQuery, setSearchQuery] = useURLSearch();
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const module = useMemo(() => {
    return modules.find(m => (m._id || m.id) === moduleId);
  }, [modules, moduleId]);

  const validGrades = useMemo(() => {
    const moduleIds = new Set(modules.map(m => m._id || m.id));
    return grades.filter(g => moduleIds.has(g.moduleId));
  }, [grades, modules]);

  const getId = (obj) => obj._id || obj.id;

  const [gradeEntries, setGradeEntries] = useState({});

  // Initialize grade entries when module and students load
  useEffect(() => {
    if (!module || students.length === 0) return;
    const entries = {};
    students.forEach(s => {
      const sid = getId(s);
      const existingGrade = validGrades.find(g => g.studentId === sid && g.moduleId === moduleId);
      if (module.gradingScale && module.gradingScale.length > 0) {
        entries[sid] = { breakdown: {}, final: existingGrade?.grade || null };
        module.gradingScale.forEach(item => {
          entries[sid].breakdown[item.name] = existingGrade?.breakdown?.[item.name] || '';
        });
      } else {
        entries[sid] = { breakdown: {}, final: existingGrade?.grade || '' };
      }
    });
    setGradeEntries(entries);
  }, [module, students, validGrades, moduleId]);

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
    const newGrades = students
      .map(student => {
        const sid = getId(student);
        const finalGrade = calculateFinalGrade(sid);
        if (!finalGrade) return null;
        const numGrade = parseFloat(finalGrade);
        return {
          studentId: sid,
          moduleId: moduleId,
          grade: numGrade,
          breakdown: gradeEntries[sid].breakdown,
          letterGrade: numGrade >= 16 ? 'A' : numGrade >= 14 ? 'B' : numGrade >= 12 ? 'C' : numGrade >= 10 ? 'D' : 'F',
          status: 'validated',
          date: new Date().toISOString().split('T')[0],
        };
      })
      .filter(g => g !== null);

    try {
      await Promise.all(newGrades.map(grade => apiAddGrade(grade)));
      showToast('Notes enregistrees', 'success');
      navigate('/grades');
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    }
  };

  const filteredStudents = students.filter(s => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return (
      s.firstName?.toLowerCase().includes(search) ||
      s.lastName?.toLowerCase().includes(search) ||
      s.matricule?.toLowerCase().includes(search)
    );
  });

  const stats = useMemo(() => {
    const values = students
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
  }, [gradeEntries, students]);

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

  // Student detail view for grading scale
  if (selectedStudent && hasGradingScale) {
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
                    letterGrade: numGrade >= 16 ? 'A' : numGrade >= 14 ? 'B' : numGrade >= 12 ? 'C' : numGrade >= 10 ? 'D' : 'F',
                    status: 'validated',
                    date: new Date().toISOString().split('T')[0],
                  };
                  apiAddGrade(gradeToSave).then(() => {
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

  // Main list view
  return (
    <Page>
      <PageHeader
        title={module.name}
        subtitle={`${module.code} - ${module.credits} credits ECTS`}
        backAction={() => navigate('/grades')}
        actions={
          <Button variant="primary-solid" icon={Check} onClick={handleSave}>
            Publier les notes
          </Button>
        }
      />

      <Stack gap={4}>
        {stats && (
          <Flex gap={6} align="center" className="py-3 border-b border-gray-100">
            <StatCard icon={BarChart3} label="NOTES" value={stats.count} color="gray" />
            <StatCard icon={TrendingUp} label="MOYENNE" value={stats.avg} color="blue" />
            <StatCard label="MIN" value={stats.min} color="red" />
            <StatCard label="MAX" value={stats.max} color="green" />
            <StatCard icon={Check} label="VALIDES" value={stats.passed} color="green" />
          </Flex>
        )}

        {hasGradingScale && (
          <Card className="p-3">
            <Muted className="uppercase tracking-wide mb-2 block">Bareme de notation</Muted>
            <Flex wrap gap={2}>
              {module.gradingScale.map((item, i) => (
                <Muted key={i}>{item.name} ({item.weight}%)</Muted>
              ))}
            </Flex>
          </Card>
        )}

        <SearchField
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Rechercher un etudiant..."
          className="max-w-xs"
        />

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
                  className="p-3 hover:bg-gray-50 cursor-pointer transition-colors"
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
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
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
      <Toast {...toastProps} />
    </Page>
  );
}
