import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen, Users, Award, Cpu, ChevronRight,
  Calendar, Clock, Target, FileText
} from 'lucide-react';
import { EpitechGradingModal } from '../components/grading/EpitechGradingModal';
import { apiService } from '../services/apiService';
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
  Modal,
  Badge,
  Avatar,
  LoadingSpinner,
  Button,
  Muted,
  InfoRow
} from '../components/ui';

/**
 * Page de gestion des activites et notation Epitech
 */
function EpitechActivitiesGrading() {
  const [students, setStudents] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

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

  const handleGradeSave = async (gradeData) => {
    try {
      const result = await apiService.request('/grades/epitech', {
        method: 'POST',
        body: JSON.stringify(gradeData),
      });

      console.log('Grade saved:', result);

      setSelectedStudent(null);
      setSelectedActivity(null);
    } catch (error) {
      console.error('Error saving grade:', error);
      alert('Erreur lors de l\'enregistrement de la note');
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
          <StatCard icon={Target} label="Activites notables" value={epitechModules.reduce((sum, m) => sum + (m.phases?.filter(p => p.gradingSchema)?.length || 0), 0)} color="blue" />
          <StatCard icon={Cpu} label="Moulinettes" value={epitechModules.reduce((sum, m) => sum + (m.phases?.filter(p => p.gradingSchema?.gradingSystem?.hasMoulinette)?.length || 0), 0)} color="purple" />
          <StatCard icon={Users} label="Etudiants" value={students.length} color="green" />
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
                        <BookOpen size={14} strokeWidth={1.5} className="text-primary-600" />
                      </Center>
                      <Stack gap={1}>
                        <span className="font-medium text-gray-900 text-sm">{module.name}</span>
                        <Inline gap={3}>
                          <Muted>{module.code}</Muted>
                          <Badge variant="info" size="sm">{module.credits} ECTS</Badge>
                          {moulinetteCount > 0 && (
                            <Inline gap={1}>
                              <Cpu size={10} strokeWidth={1.5} className="text-purple-600" />
                              <Badge variant="purple" size="sm">
                                {moulinetteCount} moulinette{moulinetteCount > 1 ? 's' : ''}
                              </Badge>
                            </Inline>
                          )}
                        </Inline>
                      </Stack>
                    </Inline>
                    <Inline gap={4}>
                      <span className="text-sm text-gray-900">
                        {activitiesWithSchema.length} activites
                      </span>
                      <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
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
            <StatCard icon={Target} label="Activites" value={stats.activitiesCount} color="gray" />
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
                        <span className="font-medium text-gray-900 text-sm">{activity.name}</span>
                        {hasMoulinette && (
                          <Inline gap={1}>
                            <Cpu size={10} strokeWidth={1.5} className="text-purple-600" />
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
                          <Target size={12} strokeWidth={1.5} className="text-blue-600" />
                          <Badge variant="info" size="sm">{criteriaCount} criteres</Badge>
                        </Inline>
                        <Inline gap={1}>
                          <Award size={12} strokeWidth={1.5} className="text-emerald-600" />
                          <Badge variant="success" size="sm">{skillsCount} competences</Badge>
                        </Inline>
                      </Inline>
                    </Stack>
                    <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400 mt-1" />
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
              <Cpu size={14} strokeWidth={1.5} className="text-purple-600" />
              <Badge variant="purple">Notation avec Moulinette</Badge>
            </Inline>
          )
        }
      />

      <Stack gap={0}>
        <FilterBar
          search={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Rechercher un etudiant..."
        />

        <Card bordered>
          <SectionHeader title="Etudiants" />
          <DataList
            data={filteredStudents}
            emptyMessage="Aucun etudiant trouve"
            emptyIcon={Users}
            renderItem={(student) => (
              <Card
                key={student.id}
                hover
                onClick={() => setSelectedStudent(student)}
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
                      <span className="font-medium text-gray-900 text-sm">
                        {student.firstName} {student.lastName}
                      </span>
                      <Muted>{student.matricule}</Muted>
                    </Stack>
                  </Inline>
                  <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                </Flex>
              </Card>
            )}
          />
        </Card>
      </Stack>

      {/* Modal de notation */}
      <Modal
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={`Noter ${selectedStudent?.firstName} ${selectedStudent?.lastName}`}
        subtitle={selectedActivity.name}
        size="xl"
      >
        {selectedStudent && (
          <EpitechGradingModal
            activity={selectedActivity}
            student={selectedStudent}
            gradingSchema={selectedActivity.gradingSchema}
            onClose={() => setSelectedStudent(null)}
            onSave={handleGradeSave}
            existingGrade={null}
          />
        )}
      </Modal>
    </Page>
  );
}

export default EpitechActivitiesGrading;
