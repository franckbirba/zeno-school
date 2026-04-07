import React, { useMemo, useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Users, TrendingUp, CheckCircle, Ghost,
  RefreshCw, Download, ChevronDown, ChevronRight, BookOpen, List, FileText,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useURLState } from '../../../hooks/useURLState';
import { LetterGradeBadge, SkillBreakdown, GradationRules } from './components';
import {
  Page,
  PageHeader,
  Tabs,
  Tab,
  TabPanel,
  Card,
  Button,
  Badge,
  StatCard,
  Stack,
  Flex,
  Inline,
  Muted,
  Title,
  Strong,
  Text,
  EmptyState,
  LoadingState,
  Toast,
  useToast,
} from '../../../components/ui';
import apiService from '../../../services/apiService';

const getId = (obj) => obj?._id || obj?.id;

export default function ModuleDetailPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useURLState('tab', 'results');
  const { toastProps, showToast } = useToast();
  const [expandedRow, setExpandedRow] = useState(null);
  const [computing, setComputing] = useState(false);

  const {
    tesseractModules,
    baremes,
    grades,
    students,
    fetchTesseractModules,
    fetchBaremes,
    fetchGrades,
    fetchStudents,
    loading,
  } = useApiStore();

  useEffect(() => {
    fetchTesseractModules({ moduleCode: code, limit: 100 });
    fetchBaremes({ module: code, limit: 200 });
    fetchGrades({ moduleCode: code, gradingMode: 'epitech_tesseract', limit: 500 });
    fetchStudents({ limit: 500 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  // Build student lookup for displaying names
  const studentMap = useMemo(() => {
    const map = {};
    students.forEach(s => {
      const id = s._id || s.id;
      map[id] = `${s.lastName || ''} ${s.firstName || ''}`.trim() || s.email || s.login || id;
    });
    return map;
  }, [students]);

  // Find the tesseract module definition for this code
  const tesseractModule = useMemo(() => {
    return tesseractModules.find(m => m.moduleCode === code || m.code === code);
  }, [tesseractModules, code]);

  // Filter barèmes linked to this module
  const moduleBaremes = useMemo(() => {
    return baremes.filter(b =>
      b.module === code || b.moduleCode === code ||
      (b.modules && b.modules.includes(code))
    );
  }, [baremes, code]);

  // Filter grades for this module (Tesseract grading mode)
  const moduleGrades = useMemo(() => {
    return grades.filter(g =>
      g.moduleCode === code && g.gradingMode === 'epitech_tesseract'
    );
  }, [grades, code]);

  // Stats
  const stats = useMemo(() => {
    if (moduleGrades.length === 0) return null;

    const graded = moduleGrades.filter(g => g.letterGrade);
    const ghosts = moduleGrades.filter(g => g.ghost);
    const passed = graded.filter(g => g.letterGrade !== 'Echec');

    // Average validated skills
    const avgSkills = graded.length > 0
      ? (graded.reduce((sum, g) => sum + (g.skillsValidated || 0), 0) / graded.length).toFixed(1)
      : '—';

    const passRate = graded.length > 0
      ? Math.round((passed.length / graded.length) * 100)
      : 0;

    return {
      graded: graded.length,
      avgSkills,
      passRate,
      ghosts: ghosts.length,
    };
  }, [moduleGrades]);

  // Recalculate all grades
  const handleRecompute = useCallback(async () => {
    setComputing(true);
    try {
      await apiService.post(`/tesseract/compute/${code}`);
      await fetchGrades({ moduleCode: code }, { force: true });
      showToast('Recalcul terminé', 'success');
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    } finally {
      setComputing(false);
    }
  }, [code, fetchGrades, showToast]);

  // Export CSV
  const handleExportCSV = useCallback(() => {
    if (moduleGrades.length === 0) return;
    const headers = ['Étudiant', 'Login', 'Note', 'Compétences', 'Ghost'];
    const rows = moduleGrades.map(g => [
      g.studentName || g.login || '—',
      g.login || '—',
      g.letterGrade || '—',
      `${g.skillsValidated || 0}/${g.totalSkills || 0}`,
      g.ghost ? 'Oui' : 'Non',
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `module-${code}-grades.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exporté', 'success');
  }, [moduleGrades, code, showToast]);

  const isLoading = loading?.tesseractModules || loading?.grades;

  if (isLoading) {
    return (
      <Page>
        <PageHeader
          title="Chargement..."
          backAction={() => { console.log('BACK CLICKED'); window.history.back(); }}
        />
        <LoadingState message="Chargement du module..." />
      </Page>
    );
  }

  const moduleName = tesseractModule?.name || tesseractModule?.moduleCode || code;

  return (
    <Page>
      <PageHeader
        title={moduleName}
        subtitle={`Module Tesseract · ${code}`}
        backAction={() => { console.log('BACK CLICKED'); window.history.back(); }}
        actions={
          <Inline gap={2}>
            <Button
              variant="secondary"
              icon={Download}
              onClick={handleExportCSV}
              disabled={moduleGrades.length === 0}
            >
              Export CSV
            </Button>
            <Button
              variant="primary-solid"
              icon={RefreshCw}
              onClick={handleRecompute}
              disabled={computing}
            >
              {computing ? 'Calcul...' : 'Recalculer tout'}
            </Button>
          </Inline>
        }
      />

      {/* Mini-dashboard stats */}
      {stats && (
        <Flex gap={4} className="mb-2">
          <StatCard icon={Users} label="Notés" value={stats.graded} color="blue" />
          <StatCard icon={TrendingUp} label="Moy. compétences" value={stats.avgSkills} color="indigo" />
          <StatCard icon={CheckCircle} label="Taux réussite" value={`${stats.passRate}%`} color="green" />
          <StatCard icon={Ghost} label="Ghosts" value={stats.ghosts} color="red" />
        </Flex>
      )}

      <Tabs value={tab} onChange={setTab}>
        <Tab value="results" icon={Users} count={moduleGrades.length}>Résultats</Tab>
        <Tab value="baremes" icon={List} count={moduleBaremes.length}>Barèmes</Tab>
        <Tab value="rules" icon={FileText}>Compétences & Notation</Tab>

        {/* Results tab */}
        <TabPanel value="results" activeValue={tab}>
          {moduleGrades.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Aucun résultat"
              description="Aucune note Tesseract pour ce module. Lancez un recalcul ou importez des barèmes."
            />
          ) : (
            <Card>
              <Stack gap={0}>
                {/* Table header */}
                <Flex className="px-4 py-2 border-b border-[var(--border-default)] bg-[var(--bg-surface-high)]" gap={4}>
                  <Text className="flex-1 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">Étudiant</Text>
                  <Text className="w-24 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] text-center">Compétences</Text>
                  <Text className="w-20 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] text-center">Note</Text>
                  <Text className="w-16 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] text-center">Ghost</Text>
                </Flex>

                {moduleGrades.map((grade) => {
                  const gradeId = getId(grade) || `${grade.login}-${grade.moduleCode}`;
                  const isExpanded = expandedRow === gradeId;

                  return (
                    <div key={gradeId}>
                      <Flex
                        className="px-4 py-3 border-b border-[var(--border-default)] hover:bg-[var(--bg-base)] cursor-pointer transition-colors"
                        gap={4}
                        align="center"
                        onClick={() => setExpandedRow(isExpanded ? null : gradeId)}
                      >
                        <Flex className="flex-1" gap={2} align="center">
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                          <Stack gap={0}>
                            <Strong>{grade.studentName || studentMap[grade.studentId] || grade.login || grade.studentId}</Strong>
                            {grade.evaluationName && <Muted className="text-xs">{grade.evaluationName}</Muted>}
                          </Stack>
                        </Flex>
                        <Text className="w-24 text-center">
                          <Badge variant="default">
                            {grade.skillsValidated || 0}/{grade.totalSkills || 0}
                          </Badge>
                        </Text>
                        <Text className="w-20 text-center">
                          {grade.letterGrade
                            ? <LetterGradeBadge grade={grade.letterGrade} />
                            : <span className="text-sm text-[var(--text-secondary)]">{grade.score ?? '—'}/{grade.maxScore || 20}</span>
                          }
                        </Text>
                        <Text className="w-16 text-center">
                          {grade.ghost && <span title="Ghost">👻</span>}
                        </Text>
                      </Flex>

                      {/* Expanded detail */}
                      {isExpanded && (
                        <div className="px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-base)]">
                          {grade.skillResults ? (
                            <SkillBreakdown skills={
                              grade.skillResults.reduce((acc, s) => {
                                acc[s.name] = { validated: s.validated, points: s.points };
                                return acc;
                              }, {})
                            } />
                          ) : grade.skills && Object.keys(grade.skills).length > 0 ? (
                            <SkillBreakdown skills={grade.skills} />
                          ) : grade.feedback ? (
                            <div className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap font-mono">
                              {grade.feedback.replace(/ -- /g, '\n')}
                            </div>
                          ) : (
                            <Muted className="text-sm">Aucun détail disponible. Lancez "Recalculer tout" pour générer les compétences.</Muted>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </Stack>
            </Card>
          )}
        </TabPanel>

        {/* Barèmes tab */}
        <TabPanel value="baremes" activeValue={tab}>
          {moduleBaremes.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Aucun barème"
              description="Aucun barème lié à ce module."
            />
          ) : (
            <Stack gap={3}>
              {moduleBaremes.map((bareme) => {
                const baremeId = getId(bareme);
                return (
                  <Card
                    key={baremeId}
                    bordered
                    className="cursor-pointer hover:shadow-sm transition-shadow"
                    onClick={() => navigate(`/grades/modules/${code}/baremes/${baremeId}/entry`)}
                  >
                    <Flex justify="between" align="center">
                      <Stack gap={0}>
                        <Title>{bareme.name || bareme.title || `Barème ${baremeId}`}</Title>
                        <Muted>{bareme.description || bareme.activityName || '—'}</Muted>
                      </Stack>
                      <Inline gap={2}>
                        {bareme.type && <Badge variant="info">{bareme.type}</Badge>}
                        {bareme.maxScore != null && (
                          <Badge variant="default">Max: {bareme.maxScore}</Badge>
                        )}
                        <ChevronRight size={18} className="text-[var(--text-muted)]" />
                      </Inline>
                    </Flex>
                  </Card>
                );
              })}
            </Stack>
          )}
        </TabPanel>

        {/* Compétences & Notation tab */}
        <TabPanel value="rules" activeValue={tab}>
          {!tesseractModule ? (
            <EmptyState
              icon={FileText}
              title="Module Tesseract introuvable"
              description={`Aucune définition Tesseract trouvée pour le code « ${code} ».`}
            />
          ) : (
            <Stack gap={6}>
              {/* Gradation rules */}
              <Card bordered>
                <Title className="mb-4">Règles de notation</Title>
                <GradationRules
                  gradation={tesseractModule.gradation}
                  flags={tesseractModule.flags}
                />
              </Card>

              {/* Skills list */}
              <Card bordered>
                <Title className="mb-4">
                  Compétences ({(tesseractModule.skills || []).length})
                </Title>
                <Stack gap={2}>
                  {(tesseractModule.skills || []).map((skill, i) => (
                    <Flex
                      key={i}
                      className="px-3 py-2 rounded-lg bg-[var(--bg-base)]"
                      justify="between"
                      align="center"
                    >
                      <Stack gap={0}>
                        <Strong>{skill.name}</Strong>
                        {skill.tags?.length > 0 && (
                          <Inline gap={1}>
                            {skill.tags.map(tag => (
                              <Badge key={tag} variant="default" size="sm">{tag}</Badge>
                            ))}
                          </Inline>
                        )}
                      </Stack>
                      <Inline gap={2}>
                        {skill.flagOnly && <Badge variant="warning">Flag only</Badge>}
                        {skill.sources?.length > 0 && (
                          <Muted className="text-xs">{skill.sources.length} source(s)</Muted>
                        )}
                      </Inline>
                    </Flex>
                  ))}
                  {(!tesseractModule.skills || tesseractModule.skills.length === 0) && (
                    <Muted>Aucune compétence définie.</Muted>
                  )}
                </Stack>
              </Card>
            </Stack>
          )}
        </TabPanel>
      </Tabs>

      <Toast {...toastProps} />
    </Page>
  );
}
