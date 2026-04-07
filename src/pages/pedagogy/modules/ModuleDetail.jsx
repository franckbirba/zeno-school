import React, { useState, useEffect } from 'react';
import { useURLTab, useEntityDetail } from '../../../hooks';
import {
  BookOpen,
  Clock,
  Users,
  Award,
  Edit,
  CheckCircle,
  BarChart3,
  Calendar,
  Target,
  TrendingUp,
  Percent,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Divider,
  ContentGrid,
  StatsGrid,
  StatCard,
  DataTable,
  Badge,
  Card,
  CardContent,
  ActionBar,
  Title,
  Muted,
  Button,
  EmptyState,
  LoadingState,
  Tabs,
  Tab,
  TabPanel,
  EntityLink,
  Description,
  Strong,
  Text,
  ProgressBar,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { MODULE_CATEGORIES, SEMESTERS, calculateModuleHours } from './components/constants';

/**
 * ModuleDetail - Full page view for a module
 * Accessible via /modules/:moduleId
 */
export default function ModuleDetail() {
  const { entity: module, loading, id: moduleId, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'modules',
    fetchAction: 'fetchModules',
  });
  const { grades, students, cursus, fetchGrades, fetchStudents, fetchCursus } = useApiStore();

  const [activeTab, setActiveTab] = useURLTab('overview');

  useEffect(() => {
    if (grades.length === 0) fetchGrades();
    if (students.length === 0) fetchStudents();
    if (cursus.length === 0) fetchCursus();
  }, [fetchGrades, fetchStudents, fetchCursus, grades.length, students.length, cursus.length]);

  const handleBack = () => navigate('/modules');

  if (loading || !module) {
    return (
      <Page>
        <LoadingState message="Chargement du module..." />
      </Page>
    );
  }

  // Get module metadata
  const category = MODULE_CATEGORIES.find(c => c.id === module.category);
  const CategoryIcon = category?.icon || BookOpen;
  const semester = SEMESTERS.find(s => s.id === module.semester);
  const moduleCursus = cursus.find(c => String(c._id || c.id) === String(module.cursusId));

  // Get grades for this module — deduplicate to one row per student
  // Prefer module-level grades (with letterGrade), fall back to best activity grade
  const allModuleGrades = grades.filter(g => g.moduleId === (module._id || module.id));
  const moduleGrades = (() => {
    const byStudent = {};
    allModuleGrades.forEach(g => {
      const sid = g.studentId;
      if (!byStudent[sid]) byStudent[sid] = { module: null, activities: [] };
      if (g.letterGrade) {
        byStudent[sid].module = g;
      } else {
        byStudent[sid].activities.push(g);
      }
    });
    return Object.entries(byStudent).map(([sid, data]) => {
      if (data.module) return data.module;
      // No module grade: synthesize from activity average
      const scores = data.activities.filter(a => a.score != null);
      const avg = scores.length > 0 ? scores.reduce((s, a) => s + a.score, 0) / scores.length : null;
      return { ...data.activities[0], grade: avg, score: avg, _synthetic: true };
    });
  })();

  // Get enrolled students
  const enrolledStudentIds = [...new Set(moduleGrades.map(g => g.studentId))];
  const enrolledStudents = students.filter(s => enrolledStudentIds.includes(s.id || s._id));

  // Helper to get the numeric score from a grade record
  const getScore = (g) => parseFloat(g.finalGrade) || g.score || g.grade || 0;

  // Calculate stats
  const stats = {
    credits: module.credits || 0,
    hours: calculateModuleHours(module),
    enrolled: enrolledStudents.length,
    averageGrade: moduleGrades.length > 0
      ? (moduleGrades.reduce((sum, g) => sum + getScore(g), 0) / moduleGrades.length).toFixed(1)
      : null,
    passed: moduleGrades.filter(g => getScore(g) >= 10 || ['A', 'B', 'C', 'Acquis'].includes(g.letterGrade)).length,
    passRate: moduleGrades.length > 0
      ? Math.round((moduleGrades.filter(g => getScore(g) >= 10 || ['A', 'B', 'C', 'Acquis'].includes(g.letterGrade)).length / moduleGrades.length) * 100)
      : null,
  };

  // Student grades columns
  const gradeColumns = [
    {
      key: 'index',
      label: '#',
      render: (_, row, idx) => idx + 1,
    },
    {
      key: 'student',
      label: 'Étudiant',
      render: (_, grade) => {
        const student = students.find(s => (s.id || s._id) === grade.studentId);
        return student ? (
          <EntityLink type="student" entity={student} variant="default" />
        ) : (
          <Muted>Étudiant inconnu</Muted>
        );
      },
    },
    {
      key: 'grade',
      label: 'Note',
      align: 'center',
      render: (_, grade) => {
        const score = getScore(grade);
        const passed = score >= 10 || ['A', 'B', 'C', 'Acquis'].includes(grade.letterGrade);
        return (
          <Badge variant={passed ? 'success' : 'error'}>
            {score > 0 ? `${score}/20` : '/20'}
          </Badge>
        );
      },
    },
    {
      key: 'letterGrade',
      label: 'Lettre',
      align: 'center',
      render: (_, grade) => grade.letterGrade || '-',
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: (_, grade) => {
        const passed = grade.isPassed || getScore(grade) >= 10 || ['A', 'B', 'C', 'Acquis'].includes(grade.letterGrade);
        return (
          <Badge variant={passed ? 'success' : 'error'} dot>
            {passed ? 'Valide' : 'Non valide'}
          </Badge>
        );
      },
    },
  ];

  return (
    <Page>
      <PageHeader
        title={module.name}
        subtitle={
          <Inline gap={2}>
            <Text className="font-mono">{module.code}</Text>
            {category && (
              <>
                <Text>-</Text>
                <Badge variant="info">{category.label}</Badge>
              </>
            )}
            {semester && (
              <>
                <Text>-</Text>
                <Text>{semester.label}</Text>
              </>
            )}
          </Inline>
        }
        backAction={handleBack}
        actions={
          <Flex gap={2}>
            <Button
              variant="secondary"
              icon={Edit}
              onClick={() => navigate(`/modules/${moduleId}/edit`)}
            >
              Modifier
            </Button>
          </Flex>
        }
      />

      {/* Performance Summary */}
      {moduleGrades.length > 0 && (
        <StatsGrid columns={4} className="mt-4">
          <StatCard
            icon={BarChart3}
            label="Moyenne generale"
            value={stats.averageGrade ? `${stats.averageGrade}/20` : '-'}
            color="blue"
          />
          <StatCard
            icon={Percent}
            label="Taux de reussite"
            value={stats.passRate != null ? `${stats.passRate}%` : '-'}
            subtitle={`${stats.passed}/${moduleGrades.length} etudiant(s) >= 10/20`}
            color={stats.passRate >= 50 ? 'green' : 'red'}
          />
          <StatCard
            icon={Users}
            label="Etudiants inscrits"
            value={stats.enrolled}
            color="purple"
          />
          <StatCard
            icon={TrendingUp}
            label="Notes saisies"
            value={moduleGrades.length}
            color="orange"
          />
        </StatsGrid>
      )}

      {/* Tabs */}
      <Card className="mt-4">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="overview" icon={BarChart3}>Vue d'ensemble</Tab>
          {module.competencyTargets?.length > 0 && (
            <Tab value="competencies" icon={Target} count={module.competencyTargets.length}>Competences</Tab>
          )}
          <Tab value="grades" icon={Award} count={moduleGrades.length}>Notes</Tab>
          <Tab value="planning" icon={Calendar}>Planning</Tab>
        </Tabs>
      </Card>

      {/* Tab Content */}
      <div className="mt-4">
        {/* Overview Tab */}
        <TabPanel value="overview" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Stats Cards */}
            <StatsGrid columns={4}>
              <StatCard
                icon={Award}
                label="Credits ECTS"
                value={stats.credits}
                color="purple"
              />
              <StatCard
                icon={Clock}
                label="Volume horaire"
                value={`${stats.hours}h`}
                color="blue"
              />
              <StatCard
                icon={Users}
                label="Étudiants inscrits"
                value={stats.enrolled}
                color="green"
              />
              <StatCard
                icon={BarChart3}
                label="Moyenne"
                value={stats.averageGrade || '-'}
                color="orange"
              />
            </StatsGrid>

            {/* Description */}
            <Card>
              <CardContent>
                <Stack gap={4}>
                  <Title>Description</Title>
                  <Description>{module.description || 'Aucune description disponible.'}</Description>
                </Stack>
              </CardContent>
            </Card>

            {/* Objectives */}
            {module.objectives && module.objectives.length > 0 && (
              <Card>
                <CardContent>
                  <Stack gap={4}>
                    <Title>Objectifs pedagogiques</Title>
                    <Stack gap={2}>
                      {module.objectives.map((obj, i) => (
                        <Inline key={i} gap={2} align="start">
                          <CheckCircle size={18} strokeWidth={1.5} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                          <Text className="text-sm">{obj}</Text>
                        </Inline>
                      ))}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Info Section */}
            <Card>
              <CardContent>
                <ContentGrid columns={2}>
                  <Stack gap={1}>
                    <Muted>Cursus</Muted>
                    {moduleCursus ? (
                      <EntityLink
                        type="cursus"
                        id={moduleCursus.id}
                        label={moduleCursus.name}
                      />
                    ) : (
                      <Muted className="text-sm">Non defini</Muted>
                    )}
                  </Stack>
                  <Stack gap={1}>
                    <Muted>Responsable</Muted>
                    <Text className="text-sm">{module.instructor || 'N/A'}</Text>
                  </Stack>
                </ContentGrid>
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

        {/* Competencies Tab */}
        {module.competencyTargets?.length > 0 && (
          <TabPanel value="competencies" activeValue={activeTab}>
            <Stack gap={4}>
              {/* Per-competency cards */}
              {module.competencyTargets.map(ct => {
                const comp = (moduleCursus?.competencies || []).find(c => String(c._id) === ct.competencyId);
                if (!comp) return null;

                // Find activities targeting this competency
                const linkedActivities = (module.phases || []).filter(p =>
                  (p.competencyWeights || []).some(cw => cw.competencyId === ct.competencyId && cw.weight > 0)
                );

                // Compute stats from grades
                const gradesWithComp = moduleGrades.filter(g =>
                  g.competencyScores?.some(cs => cs.competencyId === ct.competencyId)
                );
                const scores = gradesWithComp
                  .map(g => g.competencyScores.find(cs => cs.competencyId === ct.competencyId)?.score)
                  .filter(s => s != null);
                const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
                const validatedCount = gradesWithComp.filter(g =>
                  g.competencyScores.find(cs => cs.competencyId === ct.competencyId)?.validated
                ).length;

                return (
                  <Card key={ct.competencyId}>
                    <CardContent>
                      <Stack gap={3}>
                        <Flex justify="between" align="start">
                          <Inline gap={2}>
                            <Badge variant="default" className="font-mono">{comp.code}</Badge>
                            <Title>{comp.name}</Title>
                          </Inline>
                          <Inline gap={2}>
                            <Badge variant="info">Poids: {ct.weight}</Badge>
                            <Badge variant={comp.category === 'technique' ? 'info' : comp.category === 'soft-skills' ? 'warning' : 'default'}>
                              {comp.category || 'technique'}
                            </Badge>
                          </Inline>
                        </Flex>

                        <Muted className="text-xs">Seuil de validation: {comp.validationThreshold ?? 10}/20</Muted>

                        {/* Linked activities */}
                        {linkedActivities.length > 0 && (
                          <Stack gap={1}>
                            <Muted className="text-xs uppercase tracking-wide">Activités liées</Muted>
                            <Inline wrap gap={1}>
                              {linkedActivities.map((phase, i) => {
                                const cw = phase.competencyWeights.find(w => w.competencyId === ct.competencyId);
                                return (
                                  <Badge key={i} variant="default" className="text-xs">
                                    {phase.name} (poids {cw?.weight || 0})
                                  </Badge>
                                );
                              })}
                            </Inline>
                          </Stack>
                        )}

                        {/* Stats */}
                        {scores.length > 0 && (
                          <Flex gap={6} className="pt-2 border-t border-[var(--border-secondary)]">
                            <Stack gap={0}>
                              <Muted className="text-xs">Moyenne</Muted>
                              <Strong className={avgScore >= (comp.validationThreshold ?? 10) ? 'text-[var(--accent-success)]' : 'text-[var(--accent-error)]'}>
                                {avgScore.toFixed(1)}/20
                              </Strong>
                            </Stack>
                            <Stack gap={0}>
                              <Muted className="text-xs">Valides</Muted>
                              <Strong className="text-[var(--accent-success)]">
                                {validatedCount}/{scores.length}
                              </Strong>
                            </Stack>
                            <Stack gap={0}>
                              <Muted className="text-xs">Taux de validation</Muted>
                              <Strong>{Math.round((validatedCount / scores.length) * 100)}%</Strong>
                            </Stack>
                            <div className="flex-1">
                              <ProgressBar
                                value={validatedCount}
                                max={scores.length}
                                color={validatedCount / scores.length >= 0.5 ? 'success' : 'error'}
                              />
                            </div>
                          </Flex>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}

              {/* Student-competency table */}
              {moduleGrades.some(g => g.competencyScores?.length > 0) && (
                <Card>
                  <CardContent>
                    <Stack gap={3}>
                      <Title className="text-sm">Tableau des scores par etudiant</Title>
                      <div className="overflow-x-auto">
                        <DataTable
                          columns={[
                            {
                              key: 'student',
                              label: 'Étudiant',
                              render: (_, grade) => {
                                const student = students.find(s => (s.id || s._id) === grade.studentId);
                                return student ? (
                                  <EntityLink type="student" entity={student} variant="default" />
                                ) : (
                                  <Muted>Inconnu</Muted>
                                );
                              },
                            },
                            ...module.competencyTargets.map(ct => {
                              const comp = (moduleCursus?.competencies || []).find(c => String(c._id) === ct.competencyId);
                              return {
                                key: `comp-${ct.competencyId}`,
                                label: comp?.code || '?',
                                align: 'center',
                                render: (_, grade) => {
                                  const cs = grade.competencyScores?.find(s => s.competencyId === ct.competencyId);
                                  if (!cs || cs.score == null) return <Muted>--</Muted>;
                                  return (
                                    <Badge variant={cs.validated ? 'success' : 'error'} className="text-xs">
                                      {cs.score.toFixed(1)}
                                    </Badge>
                                  );
                                },
                              };
                            }),
                            {
                              key: 'final',
                              label: 'Note finale',
                              align: 'center',
                              render: (_, grade) => (
                                <Badge variant={grade.grade >= 10 ? 'success' : 'error'}>
                                  {grade.grade?.toFixed(1)}/20
                                </Badge>
                              ),
                            },
                          ]}
                          data={moduleGrades.filter(g => g.competencyScores?.length > 0)}
                          pageSize={20}
                        />
                      </div>
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Stack>
          </TabPanel>
        )}

        {/* Grades Tab */}
        <TabPanel value="grades" activeValue={activeTab}>
          <Stack gap={4}>
            {moduleGrades.length > 0 ? (
              <>
                <Inline gap={4}>
                  <Muted>{moduleGrades.length} note(s) enregistree(s)</Muted>
                  <Muted>-</Muted>
                  <Muted>{stats.passed} validee(s)</Muted>
                </Inline>
                <DataTable
                  columns={gradeColumns}
                  data={moduleGrades}
                  pageSize={20}
                />
              </>
            ) : (
              <EmptyState
                icon={Award}
                title="Aucune note"
                description="Aucune note n'a encore ete saisie pour ce module."
              />
            )}
          </Stack>
        </TabPanel>

        {/* Planning Tab */}
        <TabPanel value="planning" activeValue={activeTab}>
          <EmptyState
            icon={Calendar}
            title="Planning du module"
            description="Les sessions planifiees pour ce module seront affichees ici."
          />
        </TabPanel>
      </div>
    </Page>
  );
}
