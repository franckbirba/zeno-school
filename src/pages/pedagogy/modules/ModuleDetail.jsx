import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useURLTab } from '../../../hooks';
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
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { MODULE_CATEGORIES, SEMESTERS, calculateModuleHours } from './components/constants';

/**
 * ModuleDetail - Full page view for a module
 * Accessible via /modules/:moduleId
 */
export default function ModuleDetail() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const {
    modules,
    grades,
    students,
    cursus,
    loading,
    fetchModules,
    fetchGrades,
    fetchStudents,
    fetchCursus,
  } = useApiStore();

  const [activeTab, setActiveTab] = useURLTab('overview');
  const [module, setModule] = useState(null);

  // Fetch data on mount
  useEffect(() => {
    if (modules.length === 0) fetchModules();
    if (grades.length === 0) fetchGrades();
    if (students.length === 0) fetchStudents();
    if (cursus.length === 0) fetchCursus();
  }, [fetchModules, fetchGrades, fetchStudents, fetchCursus, modules.length, grades.length, students.length, cursus.length]);

  // Find module when data is loaded
  useEffect(() => {
    if (modules.length > 0 && moduleId) {
      const found = modules.find(
        m => String(m._id || m.id) === String(moduleId)
      );
      setModule(found || null);
    }
  }, [modules, moduleId]);

  // Navigate back to modules list
  const handleBack = () => navigate('/modules');

  // Loading state
  if (loading.modules || !module) {
    if (loading.modules) {
      return (
        <Page>
          <LoadingState message="Chargement du module..." />
        </Page>
      );
    }
    // Module not found
    return (
      <Page>
        <EmptyState
          title="Module introuvable"
          description="Ce module n'existe pas ou a ete supprime."
          action={handleBack}
          actionLabel="Retour aux modules"
        />
      </Page>
    );
  }

  // Get module metadata
  const category = MODULE_CATEGORIES.find(c => c.id === module.category);
  const CategoryIcon = category?.icon || BookOpen;
  const semester = SEMESTERS.find(s => s.id === module.semester);
  const moduleCursus = cursus.find(c => c.id === module.cursusId);

  // Get grades for this module
  const moduleGrades = grades.filter(g => g.moduleId === (module._id || module.id));

  // Get enrolled students
  const enrolledStudentIds = moduleGrades.map(g => g.studentId);
  const enrolledStudents = students.filter(s => enrolledStudentIds.includes(s.id || s._id));

  // Calculate stats
  const stats = {
    credits: module.credits || 0,
    hours: calculateModuleHours(module),
    enrolled: enrolledStudents.length,
    averageGrade: moduleGrades.length > 0
      ? (moduleGrades.reduce((sum, g) => sum + (g.grade || 0), 0) / moduleGrades.length).toFixed(1)
      : null,
    passed: moduleGrades.filter(g => g.grade >= 10).length,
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
      label: 'Etudiant',
      render: (_, grade) => {
        const student = students.find(s => (s.id || s._id) === grade.studentId);
        return student ? (
          <EntityLink type="student" entity={student} variant="default" />
        ) : (
          <Muted>Etudiant inconnu</Muted>
        );
      },
    },
    {
      key: 'grade',
      label: 'Note',
      align: 'center',
      render: (_, grade) => (
        <Badge variant={grade.grade >= 10 ? 'success' : 'error'}>
          {grade.grade}/20
        </Badge>
      ),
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
      render: (_, grade) => (
        <Badge variant={grade.grade >= 10 ? 'success' : 'error'} dot>
          {grade.grade >= 10 ? 'Valide' : 'Non valide'}
        </Badge>
      ),
    },
  ];

  return (
    <Page>
      <PageHeader
        title={module.name}
        subtitle={
          <Inline gap={2}>
            <span className="font-mono">{module.code}</span>
            {category && (
              <>
                <span>-</span>
                <Badge variant="info">{category.label}</Badge>
              </>
            )}
            {semester && (
              <>
                <span>-</span>
                <span>{semester.label}</span>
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

      {/* Tabs */}
      <Card className="mt-4">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="overview" icon={BarChart3}>Vue d'ensemble</Tab>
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
                label="Etudiants inscrits"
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
                          <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{obj}</span>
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
                      <span className="text-sm">Non defini</span>
                    )}
                  </Stack>
                  <Stack gap={1}>
                    <Muted>Responsable</Muted>
                    <span className="text-sm">{module.instructor || 'N/A'}</span>
                  </Stack>
                </ContentGrid>
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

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
