import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen, Users, Award, Cpu, ChevronRight,
  Calendar, Clock, Target, FileText
} from 'lucide-react';
import { EpitechGradingView } from './components';
import { apiService } from '../../../services/apiService';
import { useURLSearch, useURLFilter, useURLState } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  SectionHeader,
  Stack,
  Flex,
  Inline,
  Center,
  Card,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  DataList,
  Badge,
  Avatar,
  LoadingSpinner,
  Muted,
  Strong,
  Text,
  InfoRow,
  Toast,
  useToast
} from '../../../components/ui';

/**
 * Page de gestion des activites et notation Epitech
 * Uses URL state for navigation: ?student=<id> shows the grading view
 */
function EpitechActivitiesGrading() {
  const { toastProps, showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [gradingStudentId, setGradingStudentId] = useURLState('student', '');
  const [searchQuery, setSearchQuery] = useURLSearch();
  const [filterType, setFilterType] = useURLFilter('type', 'all');

  // Modules avec gradingSchema Epitech
  const epitechModules = useMemo(() => {
    return modules.filter(m =>
      m.phases?.some(phase => phase.gradingSchema)
    );
  }, [modules]);

  // Activites du module selectionne
  const activities = useMemo(() => {
    if (!selectedModule) return [];
    return selectedModule.phases?.filter(phase => phase.gradingSchema) || [];
  }, [selectedModule]);

  // Filtrer activites par type
  const filteredActivities = useMemo(() => {
    if (filterType === 'all') return activities;
    return activities.filter(a => {
      const type = a.type?.toLowerCase() || '';
      return type.includes(filterType);
    });
  }, [activities, filterType]);

  // Statistiques
  const stats = useMemo(() => {
    if (!selectedModule) return null;

    const activitiesCount = activities.length;
    const withMoulinette = activities.filter(a =>
      a.gradingSchema?.gradingSystem?.hasMoulinette
    ).length;

    const studentsGraded = 0;
    const avgGrade = 'N/A';

    return {
      activitiesCount,
      withMoulinette,
      studentsGraded,
      avgGrade,
    };
  }, [selectedModule, activities]);

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [studentsData, modulesData] = await Promise.all([
          apiService.getStudents(),
          apiService.getModules()
        ]);

        setStudents(studentsData);
        setModules(modulesData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Find the selected student from URL param
  const selectedStudent = useMemo(() => {
    if (!gradingStudentId) return null;
    return students.find(s => String(s.id || s._id) === gradingStudentId) || null;
  }, [gradingStudentId, students]);

  const handleGradeSave = async (gradeData) => {
    try {
      await apiService.request('/grades/epitech', {
        method: 'POST',
        body: JSON.stringify(gradeData),
      });

      setGradingStudentId('');
      showToast('Note enregistree avec succes', 'success');
    } catch (error) {
      console.error('Error saving grade:', error);
      showToast('Erreur lors de l\'enregistrement de la note', 'error');
    }
  };

  // Filtrer les modules par recherche
  const filteredModules = useMemo(() => {
    if (!searchQuery) return epitechModules;
    const search = searchQuery.toLowerCase();
    return epitechModules.filter(m =>
      m.name.toLowerCase().includes(search) ||
      m.code.toLowerCase().includes(search)
    );
  }, [epitechModules, searchQuery]);

  // Filtrer les etudiants par recherche
  const filteredStudents = useMemo(() => {
    if (!searchQuery) return students;
    const search = searchQuery.toLowerCase();
    return students.filter(s =>
      s.firstName.toLowerCase().includes(search) ||
      s.lastName.toLowerCase().includes(search) ||
      s.matricule.toLowerCase().includes(search)
    );
  }, [students, searchQuery]);

  // Loading state
  if (loading) {
    return (
      <Page>
        <Center className="h-96">
          <Stack gap={4} className="items-center">
            <LoadingSpinner size="lg" />
            <Muted>Chargement des donnees...</Muted>
          </Stack>
        </Center>
      </Page>
    );
  }

  // Vue: Grading view for a selected student (URL-driven)
  if (selectedStudent && selectedActivity) {
    return (
      <>
        <EpitechGradingView
          activity={selectedActivity}
          student={selectedStudent}
          gradingSchema={selectedActivity.gradingSchema}
          onBack={() => setGradingStudentId('')}
          onSave={handleGradeSave}
          existingGrade={null}
        />
        <Toast {...toastProps} />
      </>
    );
  }

  // Vue: Liste des modules
  if (!selectedModule) {
    return (
      <Page>
        <PageHeader
          title="Notation Epitech"
          subtitle="Gerez la notation des activites avec criteres, competences et moulinette"
        />

        <StatsGrid columns={4}>
          <StatCard icon={BookOpen} label="Modules Epitech" value={epitechModules.length} color="primary" />
          <StatCard icon={Target} label="Activités notables" value={epitechModules.reduce((sum, m) => sum + (m.phases?.filter(p => p.gradingSchema)?.length || 0), 0)} color="blue" />
          <StatCard icon={Cpu} label="Moulinettes" value={epitechModules.reduce((sum, m) => sum + (m.phases?.filter(p => p.gradingSchema?.gradingSystem?.hasMoulinette)?.length || 0), 0)} color="purple" />
          <StatCard icon={Users} label="Étudiants" value={students.length} color="green" />
        </StatsGrid>

        <Stack gap={0}>
          <FilterBar
            search={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Rechercher un module..."
          />

          <DataList
            data={filteredModules}
            emptyMessage="Aucun module trouve"
            emptyIcon={BookOpen}
            renderItem={(module) => {
              const activitiesWithSchema = module.phases?.filter(p => p.gradingSchema) || [];
              const moulinetteCount = activitiesWithSchema.filter(a =>
                a.gradingSchema?.gradingSystem?.hasMoulinette
              ).length;

              return (
                <Card
                  key={module.id}
                  hover
                  onClick={() => setSelectedModule(module)}
                  className="p-4"
                >
                  <Flex justify="between" align="center">
                    <Inline gap={4}>
                      <Center className="w-10 h-10 rounded-lg bg-primary-50">
                        <BookOpen size={18} strokeWidth={1.5} className="text-primary-600" />
                      </Center>
                      <Stack gap={1}>
                        <Strong className="text-[var(--text-primary)] text-sm">{module.name}</Strong>
                        <Inline gap={3}>
                          <Muted>{module.code}</Muted>
                          <Badge variant="info" size="sm">{module.credits} ECTS</Badge>
                          {moulinetteCount > 0 && (
                            <Inline gap={1}>
                              <Cpu size={10} strokeWidth={1.5} className="text-[var(--dash-violet)]" />
                              <Badge variant="purple" size="sm">
                                {moulinetteCount} moulinette{moulinetteCount > 1 ? 's' : ''}
                              </Badge>
                            </Inline>
                          )}
                        </Inline>
                      </Stack>
                    </Inline>
                    <Inline gap={4}>
                      <Text className="text-sm text-[var(--text-primary)]">
                        {activitiesWithSchema.length} activites
                      </Text>
                      <ChevronRight size={18} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    </Inline>
                  </Flex>
                </Card>
              );
            }}
          />
        </Stack>
      </Page>
    );
  }

  // Vue: Activites du module avec liste des etudiants
  if (!selectedActivity) {
    const filterOptions = [
      { value: 'all', label: 'Toutes' },
      { value: 'project', label: 'Projets' },
      { value: 'defense', label: 'Soutenances' },
    ];

    return (
      <Page>
        <PageHeader
          title={selectedModule.name}
          subtitle={`${selectedModule.code} - ${selectedModule.credits} credits ECTS`}
          backAction={() => setSelectedModule(null)}
        />

        {stats && (
          <StatsGrid columns={4}>
            <StatCard icon={Target} label="Activités" value={stats.activitiesCount} color="gray" />
            <StatCard icon={Cpu} label="Moulinettes" value={stats.withMoulinette} color="purple" />
            <StatCard icon={FileText} label="Notes" value={stats.studentsGraded} color="blue" />
            <StatCard icon={Award} label="Moyenne" value={stats.avgGrade} color="green" />
          </StatsGrid>
        )}

        <Stack gap={0}>
          <FilterBar>
            <FilterSelect
              value={filterType}
              onChange={setFilterType}
              options={filterOptions}
            />
          </FilterBar>

          <DataList
            data={filteredActivities}
            emptyMessage="Aucune activite trouvee"
            emptyIcon={Target}
            renderItem={(activity, idx) => {
              const hasMoulinette = activity.gradingSchema?.gradingSystem?.hasMoulinette;
              const criteriaCount = activity.gradingSchema?.criteria?.length || 0;
              const skillsCount = activity.gradingSchema?.skills?.length || 0;

              return (
                <Card
                  key={idx}
                  hover
                  onClick={() => setSelectedActivity(activity)}
                  className="p-4"
                >
                  <Flex justify="between" align="start">
                    <Stack gap={2} className="flex-1">
                      <Inline gap={3}>
                        <Strong className="text-[var(--text-primary)] text-sm">{activity.name}</Strong>
                        {hasMoulinette && (
                          <Inline gap={1}>
                            <Cpu size={10} strokeWidth={1.5} className="text-[var(--dash-violet)]" />
                            <Badge variant="purple" size="sm">Moulinette</Badge>
                          </Inline>
                        )}
                      </Inline>
                      <Inline gap={4}>
                        <InfoRow icon={Calendar}>
                          {activity.startDate || 'Date a definir'}
                        </InfoRow>
                        <InfoRow icon={Clock}>
                          {activity.hours}h
                        </InfoRow>
                        <Muted className="capitalize">{activity.type}</Muted>
                      </Inline>
                      <Inline gap={4}>
                        <Inline gap={1}>
                          <Target size={16} strokeWidth={1.5} className="text-[var(--dash-blue)]" />
                          <Badge variant="info" size="sm">{criteriaCount} criteres</Badge>
                        </Inline>
                        <Inline gap={1}>
                          <Award size={16} strokeWidth={1.5} className="text-[var(--dash-emerald)]" />
                          <Badge variant="success" size="sm">{skillsCount} competences</Badge>
                        </Inline>
                      </Inline>
                    </Stack>
                    <ChevronRight size={18} strokeWidth={1.5} className="text-[var(--text-muted)] mt-1" />
                  </Flex>
                </Card>
              );
            }}
          />
        </Stack>
      </Page>
    );
  }

  // Vue: Liste des etudiants pour une activite
  return (
    <Page>
      <PageHeader
        title={selectedActivity.name}
        subtitle={`${selectedModule.name} - ${selectedModule.code}`}
        backAction={() => setSelectedActivity(null)}
        actions={
          selectedActivity.gradingSchema?.gradingSystem?.hasMoulinette && (
            <Inline gap={1}>
              <Cpu size={18} strokeWidth={1.5} className="text-[var(--dash-violet)]" />
              <Badge variant="purple">Notation avec Moulinette</Badge>
            </Inline>
          )
        }
      />

      <Stack gap={0}>
        <FilterBar
          search={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Rechercher un étudiant..."
        />

        <Card>
          <SectionHeader title="Étudiants" />
          <DataList
            data={filteredStudents}
            emptyMessage="Aucun étudiant trouvé"
            emptyIcon={Users}
            renderItem={(student) => (
              <Card
                key={student.id}
                hover
                onClick={() => setGradingStudentId(String(student.id || student._id))}
                className="p-4"
              >
                <Flex justify="between" align="center">
                  <Inline gap={3}>
                    <Avatar
                      firstName={student.firstName}
                      lastName={student.lastName}
                      size="sm"
                      shape="square"
                    />
                    <Stack gap={0}>
                      <Strong className="text-[var(--text-primary)] text-sm">
                        {student.firstName} {student.lastName}
                      </Strong>
                      <Muted>{student.matricule}</Muted>
                    </Stack>
                  </Inline>
                  <ChevronRight size={18} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                </Flex>
              </Card>
            )}
          />
        </Card>
      </Stack>

      <Toast {...toastProps} />
    </Page>
  );
}

export default EpitechActivitiesGrading;
