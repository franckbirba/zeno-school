import React, { useState, useMemo } from 'react';
import {
  Check, Target, BarChart3, TrendingUp, Users,
} from 'lucide-react';
import {
  Modal,
  Stack,
  Flex,
  Inline,
  ActionBar,
  Button,
  Badge,
  Card,
  Divider,
  Avatar,
  Muted,
  Title,
  Strong,
  Text,
  Input,
  SearchField,
  DataList,
  StatsGrid,
  StatCard,
} from '../../../../components/ui';

const getId = (obj) => obj._id || obj.id;

/**
 * Compute the score for a single competency from activity grades
 */
function computeCompetencyScore(competencyId, activityGrades, phases) {
  let totalWeighted = 0;
  let totalWeight = 0;

  for (const phase of phases) {
    const cw = (phase.competencyWeights || []).find(c => c.competencyId === competencyId);
    if (!cw || cw.weight <= 0) continue;

    const phaseId = phase._id || phase.id;
    const grade = activityGrades[phaseId];
    if (grade != null && grade !== '' && !isNaN(parseFloat(grade))) {
      totalWeighted += parseFloat(grade) * cw.weight;
      totalWeight += cw.weight;
    }
  }

  return totalWeight > 0 ? totalWeighted / totalWeight : null;
}

/**
 * Compute the module final grade from competency scores
 */
function computeFinalGrade(competencyTargets, competencyScores) {
  let totalWeighted = 0;
  let totalWeight = 0;

  for (const ct of competencyTargets) {
    const score = competencyScores[ct.competencyId];
    if (score != null) {
      totalWeighted += score * ct.weight;
      totalWeight += ct.weight;
    }
  }

  return totalWeight > 0 ? totalWeighted / totalWeight : null;
}

function ScoreBar({ score, threshold = 10 }) {
  if (score == null) return <Muted className="text-xs">--</Muted>;
  const pct = (score / 20) * 100;
  const validated = score >= threshold;

  return (
    <Flex gap={2} align="center" className="w-full">
      <div className="flex-1 h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${validated ? 'bg-[var(--accent-success)]' : 'bg-[var(--accent-error)]'}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <Strong className={`text-sm w-12 text-right ${validated ? 'text-[var(--accent-success)]' : 'text-[var(--accent-error)]'}`}>
        {score.toFixed(1)}
      </Strong>
    </Flex>
  );
}

export default function CompetencyGradeEntryModal({
  module,
  students,
  grades,
  cursusCompetencies,
  onClose,
  onSave,
}) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const moduleId = getId(module);
  const phases = module.phases || [];
  const competencyTargets = module.competencyTargets || [];

  // Activity grades: { studentId: { phaseId: gradeValue } }
  const [activityGrades, setActivityGrades] = useState(() => {
    const entries = {};
    students.forEach(s => {
      const sid = getId(s);
      entries[sid] = {};

      // Load existing activity-level grades if any
      const existingGrades = grades.filter(g => g.studentId === sid && g.moduleId === moduleId);
      existingGrades.forEach(g => {
        if (g.activityId) {
          entries[sid][g.activityId] = g.grade ?? '';
        }
      });

      // Also load from breakdown if stored in the old format
      const moduleGrade = existingGrades.find(g => !g.activityId);
      if (moduleGrade?.breakdown) {
        phases.forEach(phase => {
          const pid = phase._id || phase.id;
          if (moduleGrade.breakdown[phase.name] != null && !entries[sid][pid]) {
            entries[sid][pid] = moduleGrade.breakdown[phase.name];
          }
        });
      }
    });
    return entries;
  });

  const handleGradeChange = (studentId, phaseId, value) => {
    setActivityGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [phaseId]: value,
      },
    }));
  };

  // Compute scores for a student
  const getStudentScores = (studentId) => {
    const studentGrades = activityGrades[studentId] || {};
    const competencyScores = {};

    for (const ct of competencyTargets) {
      const comp = cursusCompetencies.find(c => String(c._id) === ct.competencyId);
      const score = computeCompetencyScore(ct.competencyId, studentGrades, phases);
      competencyScores[ct.competencyId] = {
        score,
        validated: score != null && score >= (comp?.validationThreshold ?? 10),
        threshold: comp?.validationThreshold ?? 10,
        name: comp?.name || '?',
        code: comp?.code || '?',
      };
    }

    const finalGrade = computeFinalGrade(competencyTargets, Object.fromEntries(
      Object.entries(competencyScores).map(([id, data]) => [id, data.score])
    ));

    return { competencyScores, finalGrade };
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

  // Global stats
  const stats = useMemo(() => {
    const finalGrades = students
      .map(s => getStudentScores(getId(s)).finalGrade)
      .filter(v => v != null);

    if (finalGrades.length === 0) return null;
    const sum = finalGrades.reduce((a, b) => a + b, 0);
    return {
      count: finalGrades.length,
      avg: (sum / finalGrades.length).toFixed(2),
      min: Math.min(...finalGrades).toFixed(1),
      max: Math.max(...finalGrades).toFixed(1),
      passed: finalGrades.filter(v => v >= 10).length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityGrades, students]);

  const handleSave = () => {
    const newGrades = students
      .map(student => {
        const sid = getId(student);
        const { competencyScores, finalGrade } = getStudentScores(sid);
        if (finalGrade == null) return null;

        return {
          studentId: sid,
          moduleId,
          grade: parseFloat(finalGrade.toFixed(2)),
          breakdown: activityGrades[sid] || {},
          competencyScores: Object.entries(competencyScores).map(([compId, data]) => ({
            competencyId: compId,
            competencyName: data.name,
            score: data.score != null ? parseFloat(data.score.toFixed(2)) : null,
            validated: data.validated,
            threshold: data.threshold,
          })),
          computedFinalGrade: parseFloat(finalGrade.toFixed(2)),
          gradingMode: 'competency',
          letterGrade: finalGrade >= 16 ? 'A' : finalGrade >= 14 ? 'B' : finalGrade >= 12 ? 'C' : finalGrade >= 10 ? 'D' : 'F',
          status: 'validated',
          date: new Date().toISOString().split('T')[0],
        };
      })
      .filter(g => g !== null);

    onSave(newGrades);
    onClose();
  };

  // --- Student detail view ---
  if (selectedStudent) {
    const sid = getId(selectedStudent);
    const { competencyScores, finalGrade } = getStudentScores(sid);

    return (
      <Modal
        isOpen={true}
        onClose={onClose}
        title={`${selectedStudent.firstName} ${selectedStudent.lastName}`}
        subtitle={`${module.name} - ${module.code}`}
        size="lg"
        footer={
          <ActionBar align="between" className="w-full">
            <Button variant="secondary" onClick={() => setSelectedStudent(null)}>
              Retour a la liste
            </Button>
            <Button
              variant="primary-solid"
              icon={Check}
              onClick={() => {
                if (finalGrade != null) {
                  const gradeToSave = {
                    studentId: sid,
                    moduleId,
                    grade: parseFloat(finalGrade.toFixed(2)),
                    breakdown: activityGrades[sid] || {},
                    competencyScores: Object.entries(competencyScores).map(([compId, data]) => ({
                      competencyId: compId,
                      competencyName: data.name,
                      score: data.score != null ? parseFloat(data.score.toFixed(2)) : null,
                      validated: data.validated,
                      threshold: data.threshold,
                    })),
                    computedFinalGrade: parseFloat(finalGrade.toFixed(2)),
                    gradingMode: 'competency',
                    letterGrade: finalGrade >= 16 ? 'A' : finalGrade >= 14 ? 'B' : finalGrade >= 12 ? 'C' : finalGrade >= 10 ? 'D' : 'F',
                    status: 'validated',
                    date: new Date().toISOString().split('T')[0],
                  };
                  onSave([gradeToSave]);
                  setSelectedStudent(null);
                }
              }}
              disabled={finalGrade == null}
            >
              Enregistrer cette note
            </Button>
          </ActionBar>
        }
      >
        <Stack gap={4}>
          <Flex gap={3} align="center">
            <Avatar
              firstName={selectedStudent.firstName}
              lastName={selectedStudent.lastName}
              size="lg"
              shape="square"
            />
            <Stack gap={0}>
              <Title>{selectedStudent.firstName} {selectedStudent.lastName}</Title>
              <Muted>{selectedStudent.matricule}</Muted>
            </Stack>
          </Flex>

          <Divider />

          {/* Activity grades */}
          <Stack gap={3}>
            <Inline gap={2}>
              <BarChart3 size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
              <Title className="text-sm">Notes par activite</Title>
            </Inline>

            {phases.map((phase, index) => {
              const phaseId = phase._id || phase.id;
              const targetedComps = (phase.competencyWeights || [])
                .filter(cw => cw.weight > 0)
                .map(cw => {
                  const comp = cursusCompetencies.find(c => String(c._id) === cw.competencyId);
                  return comp?.code || '?';
                });

              return (
                <Card key={phaseId || index} bordered>
                  <Flex justify="between" align="start" className="mb-3">
                    <Stack gap={0}>
                      <Inline gap={2}>
                        <Muted className="font-mono text-xs">#{index + 1}</Muted>
                        <Title className="text-sm">{phase.name}</Title>
                      </Inline>
                      {targetedComps.length > 0 && (
                        <Inline gap={1} className="mt-1">
                          {targetedComps.map(code => (
                            <Badge key={code} variant="default" className="text-[10px]">{code}</Badge>
                          ))}
                        </Inline>
                      )}
                    </Stack>
                    <Badge variant="info" className="text-xs capitalize">{phase.type}</Badge>
                  </Flex>
                  <Flex gap={3} align="center">
                    <Input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={activityGrades[sid]?.[phaseId] ?? ''}
                      onChange={(e) => handleGradeChange(sid, phaseId, e.target.value)}
                      className="flex-1 text-center font-medium"
                      placeholder="--"
                    />
                    <Muted>/20</Muted>
                  </Flex>
                </Card>
              );
            })}
          </Stack>

          <Divider />

          {/* Competency scores */}
          <Stack gap={3}>
            <Inline gap={2}>
              <Target size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
              <Title className="text-sm">Scores par competence</Title>
            </Inline>

            {competencyTargets.map(ct => {
              const data = competencyScores[ct.competencyId];
              if (!data) return null;

              return (
                <Flex key={ct.competencyId} gap={3} align="center" className="p-2 rounded-lg bg-[var(--bg-secondary)]">
                  <Badge variant="default" className="font-mono text-xs flex-shrink-0">{data.code}</Badge>
                  <Stack gap={1} className="flex-1 min-w-0">
                    <Title className="text-sm truncate">{data.name}</Title>
                    <ScoreBar score={data.score} threshold={data.threshold} />
                  </Stack>
                  <Flex className="flex-shrink-0">
                    {data.score != null ? (
                      <Badge variant={data.validated ? 'success' : 'error'} dot>
                        {data.validated ? 'Valide' : 'Non valide'}
                      </Badge>
                    ) : (
                      <Muted className="text-xs">--</Muted>
                    )}
                  </Flex>
                </Flex>
              );
            })}
          </Stack>

          <Divider />

          {/* Final grade */}
          <Card>
            <Flex justify="between" align="center">
              <Title>Note finale calculee</Title>
              <Inline gap={3}>
                {finalGrade != null ? (
                  <>
                    <Strong className="text-2xl">{finalGrade.toFixed(2)}</Strong>
                    <Muted>/20</Muted>
                    <Badge variant={finalGrade >= 10 ? 'success' : 'error'}>
                      {finalGrade >= 16 ? 'A' : finalGrade >= 14 ? 'B' : finalGrade >= 12 ? 'C' : finalGrade >= 10 ? 'D' : 'F'}
                    </Badge>
                  </>
                ) : (
                  <Muted>Aucune note saisie</Muted>
                )}
              </Inline>
            </Flex>
          </Card>
        </Stack>
      </Modal>
    );
  }

  // --- Main list view ---
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={module.name}
      subtitle={`${module.code} - ${module.credits} credits ECTS - Mode competences`}
      size="full"
      footer={
        <ActionBar align="between" className="w-full">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary-solid" icon={Check} onClick={handleSave}>
            Publier les notes
          </Button>
        </ActionBar>
      }
    >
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

        {/* Competency overview */}
        <Card className="p-3">
          <Muted className="uppercase tracking-wide mb-2 block">Competences ciblees</Muted>
          <Flex wrap gap={2}>
            {competencyTargets.map(ct => {
              const comp = cursusCompetencies.find(c => String(c._id) === ct.competencyId);
              return (
                <Badge key={ct.competencyId} variant="info">
                  {comp?.code || '?'}: {comp?.name || '?'} (poids {ct.weight})
                </Badge>
              );
            })}
          </Flex>
        </Card>

        <SearchField
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Rechercher un etudiant..."
          className="max-w-xs"
        />

        <DataList
          data={filteredStudents}
          pageSize={20}
          emptyMessage="Aucun etudiant"
          emptyIcon={Users}
          renderItem={(student) => {
            const sid = getId(student);
            const { competencyScores, finalGrade } = getStudentScores(sid);
            const validatedCount = Object.values(competencyScores).filter(d => d.validated).length;

            return (
              <Flex
                key={sid}
                gap={4}
                className="p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => setSelectedStudent(student)}
              >
                <Avatar
                  firstName={student.firstName}
                  lastName={student.lastName}
                  size="sm"
                  shape="square"
                />
                <Stack gap={0} className="flex-1">
                  <Title>{student.firstName} {student.lastName}</Title>
                  <Muted>{student.matricule}</Muted>
                </Stack>
                <Inline gap={3}>
                  {finalGrade != null ? (
                    <>
                      <Text variant="value">{finalGrade.toFixed(1)}</Text>
                      <Muted>/20</Muted>
                      <Badge variant={finalGrade >= 10 ? 'success' : 'error'}>
                        {finalGrade >= 16 ? 'A' : finalGrade >= 14 ? 'B' : finalGrade >= 12 ? 'C' : finalGrade >= 10 ? 'D' : 'F'}
                      </Badge>
                    </>
                  ) : (
                    <Muted>Non note</Muted>
                  )}
                  <Muted className="text-xs">
                    {validatedCount}/{competencyTargets.length} comp.
                  </Muted>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Inline>
              </Flex>
            );
          }}
        />
      </Stack>
    </Modal>
  );
}
