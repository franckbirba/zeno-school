import React, { useState, useMemo, useEffect } from 'react';
import {
  Download, Eye, Check,
  ChevronRight, BookOpen, Users, Award, TrendingUp,
  BarChart3, AlertTriangle
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  DataTable,
  DataList,
  Grid,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Modal,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  LabelValue,
  ActionBar,
  Button,
  Badge,
  Tabs,
  Tab,
  TabList,
  TabItem,
  EmptyState,
  LoadingState,
  Avatar,
  Divider,
  Center,
  Muted,
  Title,
  SearchField,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Input,
  EntityLink
} from '../../../components/ui';

function GradeBadge({ grade, type = 'numeric' }) {
  if (type === 'letter') {
    const variants = {
      A: 'success',
      B: 'info',
      C: 'warning',
      D: 'warning',
      F: 'error',
    };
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

function ModuleCard({ module, grades, onClick }) {
  const moduleGrades = grades.filter(g => g.moduleId === (module._id || module.id));
  const avgGrade = moduleGrades.length > 0
    ? moduleGrades.reduce((sum, g) => sum + (g.percentage || g.grade), 0) / moduleGrades.length
    : null;

  return (
    <Card hover onClick={() => onClick(module)}>
      <CardHeader>
        <Flex justify="between" align="start">
          <Inline gap={3}>
            <BookOpen size={14} strokeWidth={1.5} className="text-primary-600" />
            <Stack gap={0}>
              <Title>{module.name}</Title>
              <Muted>{module.code}</Muted>
            </Stack>
          </Inline>
          <Badge variant="info">{module.credits} ECTS</Badge>
        </Flex>
      </CardHeader>

      <CardContent>
        <Muted className="line-clamp-2">{module.description}</Muted>
      </CardContent>

      <CardFooter>
        <Flex justify="between" className="w-full">
          <Inline gap={1}>
            <Users size={14} strokeWidth={1.5} className="text-gray-400" />
            <Muted>{moduleGrades.length} note(s)</Muted>
          </Inline>
          {avgGrade && (
            <Inline gap={2}>
              <Muted>Moyenne:</Muted>
              <GradeBadge grade={avgGrade} />
            </Inline>
          )}
        </Flex>
      </CardFooter>
    </Card>
  );
}

function GradeEntryModal({ module, students, grades, onClose, onSave }) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [gradeEntries, setGradeEntries] = useState(() => {
    const entries = {};
    students.forEach(s => {
      const existingGrade = grades.find(g => g.studentId === s.id && g.moduleId === module.id);

      if (module.gradingScale && module.gradingScale.length > 0) {
        entries[s.id] = {
          breakdown: {},
          final: existingGrade?.grade || null,
        };
        module.gradingScale.forEach(item => {
          entries[s.id].breakdown[item.name] = existingGrade?.breakdown?.[item.name] || '';
        });
      } else {
        entries[s.id] = {
          breakdown: {},
          final: existingGrade?.grade || '',
        };
      }
    });
    return entries;
  });

  const calculateFinalGrade = (studentId) => {
    if (!module.gradingScale || module.gradingScale.length === 0) {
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
        breakdown: {
          ...prev[studentId].breakdown,
          [itemName]: value,
        },
      },
    }));
  };

  const handleLegacyGradeChange = (studentId, value) => {
    setGradeEntries(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        final: value,
      },
    }));
  };

  const handleSave = () => {
    const newGrades = students
      .map(student => {
        const finalGrade = calculateFinalGrade(student.id);
        if (!finalGrade) return null;

        const numGrade = parseFloat(finalGrade);
        return {
          studentId: student.id,
          moduleId: module.id,
          grade: numGrade,
          breakdown: gradeEntries[student.id].breakdown,
          letterGrade: numGrade >= 16 ? 'A' : numGrade >= 14 ? 'B' : numGrade >= 12 ? 'C' : numGrade >= 10 ? 'D' : 'F',
          status: 'validated',
          date: new Date().toISOString().split('T')[0],
        };
      })
      .filter(g => g !== null);

    onSave(newGrades);
    onClose();
  };

  const filteredStudents = students.filter(s => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return (
      s.firstName.toLowerCase().includes(search) ||
      s.lastName.toLowerCase().includes(search) ||
      s.matricule.toLowerCase().includes(search)
    );
  });

  const stats = useMemo(() => {
    const values = students
      .map(s => calculateFinalGrade(s.id))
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

  const hasGradingScale = module.gradingScale && module.gradingScale.length > 0;

  // Student detail view for grading scale
  if (selectedStudent && hasGradingScale) {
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
                const finalGrade = calculateFinalGrade(selectedStudent.id);
                if (finalGrade) {
                  const numGrade = parseFloat(finalGrade);
                  const gradeToSave = {
                    studentId: selectedStudent.id,
                    moduleId: module.id,
                    grade: numGrade,
                    breakdown: gradeEntries[selectedStudent.id].breakdown,
                    letterGrade: numGrade >= 16 ? 'A' : numGrade >= 14 ? 'B' : numGrade >= 12 ? 'C' : numGrade >= 10 ? 'D' : 'F',
                    status: 'validated',
                    date: new Date().toISOString().split('T')[0],
                  };
                  onSave([gradeToSave]);
                  setSelectedStudent(null);
                }
              }}
              disabled={!calculateFinalGrade(selectedStudent.id)}
            >
              Enregistrer cette note
            </Button>
          </ActionBar>
        }
      >
        <Stack gap={3}>
          <Flex gap={3} align="center">
            <Avatar
              firstName={selectedStudent.firstName}
              lastName={selectedStudent.lastName}
              size="lg"
              shape="square"
            />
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
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={gradeEntries[selectedStudent.id]?.breakdown[item.name] || ''}
                    onChange={(e) => handleBreakdownChange(selectedStudent.id, item.name, e.target.value)}
                    className="flex-1 text-center font-medium"
                    placeholder="--"
                  />
                  <Muted>/20</Muted>
                  {gradeEntries[selectedStudent.id]?.breakdown[item.name] && (
                    <GradeBadge grade={gradeEntries[selectedStudent.id].breakdown[item.name]} />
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
                {calculateFinalGrade(selectedStudent.id) ? (
                  <>
                    <Strong className="text-2xl">
                      {calculateFinalGrade(selectedStudent.id)}
                    </Strong>
                    <Muted>/20</Muted>
                    <GradeBadge grade={calculateFinalGrade(selectedStudent.id)} />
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

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={module.name}
      subtitle={`${module.code} - ${module.credits} credits ECTS`}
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
              const finalGrade = calculateFinalGrade(student.id);
              return (
                <Flex
                  key={student.id}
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
                    {finalGrade ? (
                      <>
                        <Text variant="value">{finalGrade}</Text>
                        <Muted>/20</Muted>
                        <GradeBadge grade={finalGrade} />
                      </>
                    ) : (
                      <Muted>Non note</Muted>
                    )}
                    <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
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
            renderItem={(student) => (
              <Flex key={student.id} gap={4} className="p-3">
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
                  <Input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={gradeEntries[student.id]?.final || ''}
                    onChange={(e) => handleLegacyGradeChange(student.id, e.target.value)}
                    className="w-20 text-center font-medium"
                    placeholder="--"
                  />
                  <Muted>/20</Muted>
                  {gradeEntries[student.id]?.final && (
                    <GradeBadge grade={gradeEntries[student.id].final} />
                  )}
                </Inline>
              </Flex>
            )}
          />
        )}
      </Stack>
    </Modal>
  );
}

function StudentGradesView({ student, grades, modules, onClose }) {
  const studentGrades = grades.filter(g => g.studentId === student.id);

  const columns = [
    {
      key: 'module',
      label: 'Module',
      render: (_, grade) => {
        const module = modules.find(m => m.id === grade.moduleId);
        return (
          <Stack gap={0}>
            <EntityLink
              type="module"
              id={grade.moduleId}
              label={module?.name || 'Module inconnu'}
              variant="plain"
              className="font-medium"
            />
            <Muted>{module?.code}</Muted>
          </Stack>
        );
      }
    },
    {
      key: 'credits',
      label: 'Credits',
      align: 'center',
      render: (_, grade) => {
        const module = modules.find(m => m.id === grade.moduleId);
        return module?.credits || '-';
      }
    },
    {
      key: 'grade',
      label: 'Note',
      align: 'center',
      render: (_, grade) => <GradeBadge grade={grade.grade} />
    },
    {
      key: 'letterGrade',
      label: 'Lettre',
      align: 'center',
      render: (_, grade) => <GradeBadge grade={grade.letterGrade} type="letter" />
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: (_, grade) => (
        <Badge variant={grade.grade >= 10 ? 'success' : 'error'} dot>
          {grade.grade >= 10 ? 'Valide' : 'Non valide'}
        </Badge>
      )
    }
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`${student.firstName} ${student.lastName}`}
      subtitle={`${student.matricule} - ${student.promoName}`}
      size="lg"
      footer={
        <ActionBar align="between" className="w-full">
          <Button variant="secondary" onClick={onClose}>
            Fermer
          </Button>
          <Button variant="primary-solid" icon={Download}>
            Exporter releve
          </Button>
        </ActionBar>
      }
    >
      <Stack gap={4}>
        <Flex gap={3} align="center">
          <Avatar
            firstName={student.firstName}
            lastName={student.lastName}
            size="lg"
            shape="square"
          />
          <Stack gap={0} className="flex-1">
            <Title>{student.firstName} {student.lastName}</Title>
            <Muted>{student.matricule} - {student.promoName}</Muted>
          </Stack>
          <Stack gap={0} className="text-right">
            <Strong className="text-xl">{student.gpa.toFixed(2)}</Strong>
            <Muted className="uppercase tracking-wide">GPA</Muted>
          </Stack>
        </Flex>

        <StatsGrid columns={4}>
          <StatCard icon={BookOpen} label="MODULES" value={studentGrades.length} color="blue" />
          <StatCard icon={Award} label="CREDITS" value={student.credits} color="green" />
          <StatCard icon={Check} label="VALIDES" value={studentGrades.filter(g => g.grade >= 10).length} color="green" />
          <StatCard icon={TrendingUp} label="PROGRESSION" value={`${Math.round((student.credits / student.totalCredits) * 100)}%`} color="purple" />
        </StatsGrid>

        {studentGrades.length > 0 ? (
          <DataTable
            columns={columns}
            data={studentGrades}
            pageSize={10}
            emptyMessage="Aucune note enregistree"
            emptyIcon={BookOpen}
          />
        ) : (
          <EmptyState
            icon={BookOpen}
            title="Aucune note enregistree"
            description="Cet etudiant n'a pas encore de notes."
          />
        )}
      </Stack>
    </Modal>
  );
}

export default function Grades() {
  const {
    students,
    modules,
    grades,
    promotions,
    loading,
    errors,
    fetchStudents,
    fetchModules,
    fetchGrades,
    fetchPromotions,
    addGrade: apiAddGrade,
  } = useApiStore();

  const [activeView, setActiveView] = useState('modules');
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPromo, setFilterPromo] = useState('all');

  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    fetchPromotions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validGrades = useMemo(() => {
    const moduleIds = new Set(modules.map(m => m._id || m.id));
    return grades.filter(g => moduleIds.has(g.moduleId));
  }, [grades, modules]);

  const filteredStudents = students.filter(s => {
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchPromo = filterPromo === 'all' || s.promotionId === filterPromo;
    return matchSearch && matchPromo;
  });

  const filteredModules = useMemo(() => {
    if (filterPromo === 'all') {
      return modules;
    }
    const selectedPromo = promotions.find(p => (p._id || p.id) === filterPromo);
    if (!selectedPromo?.cursusId) {
      return modules;
    }
    return modules.filter(m => m.cursusId === selectedPromo.cursusId);
  }, [modules, filterPromo, promotions]);

  const rankings = useMemo(() => {
    return [...filteredStudents].sort((a, b) => b.gpa - a.gpa);
  }, [filteredStudents]);

  const handleSaveGrades = async (newGrades) => {
    try {
      await Promise.all(newGrades.map(grade => apiAddGrade(grade)));
    } catch (error) {
      console.error('Error saving grades:', error);
      alert(`Erreur lors de l'enregistrement: ${error.message}`);
    }
  };

  if (loading.students || loading.modules || loading.grades || loading.promotions) {
    return (
      <Page>
        <LoadingState message="Chargement des notes..." />
      </Page>
    );
  }

  if (errors.students || errors.modules || errors.grades || errors.promotions) {
    return (
      <Page>
        <Center className="h-96">
          <Stack gap={4} className="text-center">
            <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500 mx-auto" />
            <Title>Erreur de chargement</Title>
            <Muted>
              {errors.students || errors.modules || errors.grades || errors.promotions}
            </Muted>
            <Button
              variant="primary-solid"
              onClick={() => {
                fetchStudents();
                fetchModules();
                fetchGrades();
                fetchPromotions();
              }}
            >
              Reessayer
            </Button>
          </Stack>
        </Center>
      </Page>
    );
  }

  const promoOptions = [
    { value: 'all', label: 'Toutes les promotions' },
    ...promotions.map(p => ({ value: p._id || p.id, label: p.name }))
  ];

  const studentColumns = [
    {
      key: 'student',
      label: 'Etudiant',
      render: (_, student) => (
        <Flex gap={3} align="center">
          <Avatar
            firstName={student.firstName}
            lastName={student.lastName}
            size="sm"
            shape="square"
          />
          <Stack gap={0}>
            <Title>{student.firstName} {student.lastName}</Title>
            <Muted>{student.matricule}</Muted>
          </Stack>
        </Flex>
      )
    },
    {
      key: 'promoName',
      label: 'Promotion',
      render: (value, student) => (
        <EntityLink
          type="promotion"
          id={student.promotionId}
          label={value}
          variant="subtle"
        />
      )
    },
    {
      key: 'gpa',
      label: 'GPA',
      align: 'center',
      sortable: true,
      render: (value) => (
        <Text variant="value" className={value >= 3.5 ? 'text-emerald-600' : value >= 2.5 ? 'text-primary-600' : 'text-red-600'}>
          {value.toFixed(2)}
        </Text>
      )
    },
    {
      key: 'credits',
      label: 'Credits',
      align: 'center',
      render: (value, row) => <Text variant="body" muted>{value}/{row.totalCredits}</Text>
    },
    {
      key: 'modulesGraded',
      label: 'Modules notes',
      align: 'center',
      render: (_, row) => {
        const studentGrades = grades.filter(g => g.studentId === row.id);
        return <Text variant="body" muted>{studentGrades.length}</Text>;
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (_, row) => (
        <Button
          variant="ghost"
          size="sm"
          icon={Eye}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedStudent(row);
          }}
        />
      )
    }
  ];

  return (
    <Page>
      <PageHeader
        title="Gestion des Notes"
        subtitle="Saisie et consultation des resultats academiques"
        actions={
          <Flex gap={3} align="center">
            <TabList value={activeView} onChange={setActiveView}>
              <TabItem value="modules" icon={BookOpen}>
                <Inline gap={1}>
                  <BookOpen size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Par Module</Text>
                </Inline>
              </TabItem>
              <TabItem value="students" icon={Users}>
                <Inline gap={1}>
                  <Users size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Par Etudiant</Text>
                </Inline>
              </TabItem>
              <TabItem value="rankings" icon={Award}>
                <Inline gap={1}>
                  <Award size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Classement</Text>
                </Inline>
              </TabItem>
            </TabList>
            <Button variant="primary-solid" icon={Download}>
              Exporter
            </Button>
          </Flex>
        }
      />

      <FilterBar
        search={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Rechercher..."
      >
        <FilterSelect
          value={filterPromo}
          onChange={setFilterPromo}
          options={promoOptions}
        />
      </FilterBar>

      {activeView === 'modules' && (
        <Grid columns={3} gap={4}>
          {filteredModules.map(module => (
            <ModuleCard
              key={module._id || module.id}
              module={module}
              grades={validGrades}
              onClick={setSelectedModule}
            />
          ))}
        </Grid>
      )}

      {activeView === 'students' && (
        <DataTable
          columns={studentColumns}
          data={filteredStudents}
          pageSize={20}
          emptyMessage="Aucun etudiant trouve"
          emptyIcon={Users}
          onRowClick={setSelectedStudent}
        />
      )}

      {activeView === 'rankings' && (
        <Card>
          <CardHeader>
            <Inline gap={2}>
              <Award size={14} strokeWidth={1.5} className="text-amber-500" />
              <Title>Classement General</Title>
            </Inline>
          </CardHeader>
          <CardContent>
            <DataList
              data={rankings}
              pageSize={20}
              emptyMessage="Aucun etudiant"
              emptyIcon={Users}
              renderItem={(student, index) => (
                <Flex key={student.id} gap={4} className="px-2 py-3 hover:bg-gray-50 transition-colors">
                  <Center className={`w-8 h-8 rounded-lg text-sm font-medium ${
                    index === 0 ? 'bg-amber-100 text-amber-600' :
                    index === 1 ? 'bg-gray-100 text-gray-600' :
                    index === 2 ? 'bg-orange-100 text-orange-600' :
                    'bg-gray-50 text-gray-400'
                  }`}>
                    {index + 1}
                  </Center>
                  <Avatar
                    firstName={student.firstName}
                    lastName={student.lastName}
                    size="md"
                    shape="square"
                  />
                  <Stack gap={0} className="flex-1">
                    <EntityLink type="student" entity={student} variant="plain" className="font-medium" />
                    <EntityLink
                      type="promotion"
                      id={student.promotionId}
                      label={student.promoName}
                      variant="subtle"
                    />
                  </Stack>
                  <Stack gap={0} className="text-right">
                    <Strong className="text-lg">{student.gpa.toFixed(2)}</Strong>
                    <Muted className="uppercase tracking-wide">GPA</Muted>
                  </Stack>
                  <Stack gap={0} className="text-right">
                    <Text variant="value">{student.credits}</Text>
                    <Muted className="uppercase tracking-wide">credits</Muted>
                  </Stack>
                </Flex>
              )}
            />
          </CardContent>
        </Card>
      )}

      {selectedModule && (
        <GradeEntryModal
          module={selectedModule}
          students={filteredStudents}
          grades={validGrades}
          onClose={() => setSelectedModule(null)}
          onSave={handleSaveGrades}
        />
      )}

      {selectedStudent && (
        <StudentGradesView
          student={selectedStudent}
          grades={validGrades}
          modules={modules}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </Page>
  );
}
