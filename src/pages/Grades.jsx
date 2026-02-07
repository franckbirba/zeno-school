import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, Download, Eye, Check,
  ChevronRight, BookOpen, Users, Award, TrendingUp,
  BarChart3, AlertTriangle
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import {
  LoadingSpinner,
  Modal,
  Button,
  SearchInput,
  Select,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  StatCard,
  Badge
} from '../components/ui';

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

function ModuleCard({ module, grades, students, onClick }) {
  const moduleGrades = grades.filter(g => g.moduleId === (module._id || module.id));
  const avgGrade = moduleGrades.length > 0
    ? moduleGrades.reduce((sum, g) => sum + (g.percentage || g.grade), 0) / moduleGrades.length
    : null;

  return (
    <div
      onClick={() => onClick(module)}
      className="border border-gray-100 rounded-lg p-4 hover:border-gray-200 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <BookOpen size={14} strokeWidth={1.5} className="text-primary-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">{module.name}</h3>
            <p className="text-xs text-gray-400">{module.code}</p>
          </div>
        </div>
        <Badge variant="info">{module.credits} ECTS</Badge>
      </div>

      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{module.description}</p>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Users size={14} strokeWidth={1.5} />
          {moduleGrades.length} note(s)
        </div>
        {avgGrade && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Moyenne:</span>
            <GradeBadge grade={avgGrade} />
          </div>
        )}
      </div>
    </div>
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
  }, [gradeEntries, students]);

  const hasGradingScale = module.gradingScale && module.gradingScale.length > 0;

  // Student detail view for grading scale
  if (selectedStudent && hasGradingScale) {
    return (
      <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
        <div className="bg-white border border-gray-100 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedStudent(null)}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Retour
              </button>
              <button
                onClick={onClose}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <span className="sr-only">Fermer</span>
                &times;
              </button>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-medium">
                {selectedStudent.firstName[0]}{selectedStudent.lastName[0]}
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">
                  {selectedStudent.firstName} {selectedStudent.lastName}
                </h2>
                <p className="text-xs text-gray-400">{module.name} - {module.code}</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {module.gradingScale.map((item, index) => (
              <div key={index} className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{item.type}</p>
                  </div>
                  <Badge variant="info">{item.weight}%</Badge>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={gradeEntries[selectedStudent.id]?.breakdown[item.name] || ''}
                    onChange={(e) => handleBreakdownChange(selectedStudent.id, item.name, e.target.value)}
                    className="flex-1 px-3 py-2 text-sm bg-gray-50 rounded-lg text-center font-medium focus:bg-gray-100 focus:outline-none"
                    placeholder="--"
                  />
                  <span className="text-xs text-gray-400">/20</span>
                  {gradeEntries[selectedStudent.id]?.breakdown[item.name] && (
                    <GradeBadge grade={gradeEntries[selectedStudent.id].breakdown[item.name]} />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="px-5 py-4 border-t border-gray-100 space-y-4">
            <div className="border border-gray-100 rounded-lg p-4 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-900">Note finale calculee</span>
              <div className="flex items-center gap-3">
                {calculateFinalGrade(selectedStudent.id) ? (
                  <>
                    <span className="text-2xl font-semibold text-gray-900">
                      {calculateFinalGrade(selectedStudent.id)}
                    </span>
                    <span className="text-xs text-gray-400">/20</span>
                    <GradeBadge grade={calculateFinalGrade(selectedStudent.id)} />
                  </>
                ) : (
                  <span className="text-xs text-gray-400">Aucune note saisie</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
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
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <BookOpen size={14} strokeWidth={1.5} className="text-primary-600" />
              <div>
                <h2 className="text-base font-medium text-gray-900">{module.name}</h2>
                <p className="text-xs text-gray-400">{module.code} - {module.credits} credits ECTS</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <span className="sr-only">Fermer</span>
              &times;
            </button>
          </div>

          {stats && (
            <div className="flex items-center gap-6 py-3 border-t border-gray-100">
              <StatCard icon={BarChart3} label="NOTES" value={stats.count} color="gray" />
              <StatCard icon={TrendingUp} label="MOYENNE" value={stats.avg} color="blue" />
              <StatCard label="MIN" value={stats.min} color="red" />
              <StatCard label="MAX" value={stats.max} color="green" />
              <StatCard icon={Check} label="VALIDES" value={stats.passed} color="green" />
            </div>
          )}

          {hasGradingScale && (
            <div className="border border-gray-100 rounded-lg p-3 mt-4">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                Bareme de notation
              </p>
              <div className="flex flex-wrap gap-2">
                {module.gradingScale.map((item, i) => (
                  <span key={i} className="text-xs text-gray-600">
                    {item.name} ({item.weight}%)
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un etudiant..."
              className="max-w-xs"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {hasGradingScale ? (
            <div className="space-y-2">
              {filteredStudents.map(student => {
                const finalGrade = calculateFinalGrade(student.id);
                return (
                  <div
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className="flex items-center gap-4 p-3 border border-gray-100 rounded-lg hover:border-gray-200 cursor-pointer transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-medium">
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                      <p className="text-xs text-gray-400">{student.matricule}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {finalGrade ? (
                        <>
                          <span className="text-sm font-semibold text-gray-900">{finalGrade}</span>
                          <span className="text-xs text-gray-400">/20</span>
                          <GradeBadge grade={finalGrade} />
                        </>
                      ) : (
                        <span className="text-xs text-gray-400">Non note</span>
                      )}
                      <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredStudents.map(student => (
                <div key={student.id} className="flex items-center gap-4 p-3 border border-gray-100 rounded-lg">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-medium">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                    <p className="text-xs text-gray-400">{student.matricule}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={gradeEntries[student.id]?.final || ''}
                      onChange={(e) => handleLegacyGradeChange(student.id, e.target.value)}
                      className="w-20 px-3 py-2 text-sm bg-gray-50 rounded-lg text-center font-medium focus:bg-gray-100 focus:outline-none"
                      placeholder="--"
                    />
                    <span className="text-xs text-gray-400">/20</span>
                    {gradeEntries[student.id]?.final && (
                      <GradeBadge grade={gradeEntries[student.id].final} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary-solid" icon={Check} onClick={handleSave}>
            Publier les notes
          </Button>
        </div>
      </div>
    </div>
  );
}

function StudentGradesView({ student, grades, modules, onClose }) {
  const studentGrades = grades.filter(g => g.studentId === student.id);

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-medium">
                {student.firstName[0]}{student.lastName[0]}
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">{student.firstName} {student.lastName}</h2>
                <p className="text-xs text-gray-400">{student.matricule} - {student.promoName}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xl font-semibold text-gray-900">{student.gpa.toFixed(2)}</p>
                <p className="text-xs text-gray-400 uppercase tracking-wide">GPA</p>
              </div>
              <button
                onClick={onClose}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <span className="sr-only">Fermer</span>
                &times;
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6 pt-4 mt-4 border-t border-gray-100">
            <StatCard icon={BookOpen} label="MODULES" value={studentGrades.length} color="blue" />
            <StatCard icon={Award} label="CREDITS" value={student.credits} color="green" />
            <StatCard icon={Check} label="VALIDES" value={studentGrades.filter(g => g.grade >= 10).length} color="green" />
            <StatCard icon={TrendingUp} label="PROGRESSION" value={`${Math.round((student.credits / student.totalCredits) * 100)}%`} color="purple" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="border border-gray-100 rounded-lg overflow-hidden">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Module</TableHeader>
                  <TableHeader align="center">Credits</TableHeader>
                  <TableHeader align="center">Note</TableHeader>
                  <TableHeader align="center">Lettre</TableHeader>
                  <TableHeader align="center">Statut</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {studentGrades.map(grade => {
                  const module = modules.find(m => m.id === grade.moduleId);
                  return (
                    <TableRow key={grade.id}>
                      <TableCell>
                        <p className="text-sm font-medium text-gray-900">{module?.name || 'Module inconnu'}</p>
                        <p className="text-xs text-gray-400">{module?.code}</p>
                      </TableCell>
                      <TableCell align="center">{module?.credits || '-'}</TableCell>
                      <TableCell align="center">
                        <GradeBadge grade={grade.grade} />
                      </TableCell>
                      <TableCell align="center">
                        <GradeBadge grade={grade.letterGrade} type="letter" />
                      </TableCell>
                      <TableCell align="center">
                        <Badge variant={grade.grade >= 10 ? 'success' : 'error'} dot>
                          {grade.grade >= 10 ? 'Valide' : 'Non valide'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {studentGrades.length === 0 && (
              <div className="p-8 text-center text-xs text-gray-400">
                Aucune note enregistree
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
          <Button variant="secondary" onClick={onClose}>
            Fermer
          </Button>
          <Button variant="primary-solid" icon={Download}>
            Exporter releve
          </Button>
        </div>
      </div>
    </div>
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

  const { cursus } = useAppStore();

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
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-xs text-gray-400">Chargement des notes...</p>
        </div>
      </div>
    );
  }

  if (errors.students || errors.modules || errors.grades || errors.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500 mx-auto mb-4" />
          <p className="text-sm font-medium text-gray-900 mb-2">Erreur de chargement</p>
          <p className="text-xs text-gray-400 mb-4">
            {errors.students || errors.modules || errors.grades || errors.promotions}
          </p>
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
        </div>
      </div>
    );
  }

  const views = [
    { id: 'modules', label: 'Par Module', icon: BookOpen },
    { id: 'students', label: 'Par Etudiant', icon: Users },
    { id: 'rankings', label: 'Classement', icon: Award },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-gray-900">Gestion des Notes</h1>
          <p className="text-xs text-gray-400 mt-1">Saisie et consultation des resultats academiques</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 border border-gray-100 rounded-lg p-1">
            {views.map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-all ${
                  activeView === view.id
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <view.icon size={14} strokeWidth={1.5} />
                <span className="hidden md:inline">{view.label}</span>
              </button>
            ))}
          </div>
          <Button variant="primary-solid" icon={Download}>
            Exporter
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher..."
          className="w-64"
        />
        <Select
          value={filterPromo}
          onChange={(e) => setFilterPromo(e.target.value)}
          className="w-auto"
        >
          <option value="all">Toutes les promotions</option>
          {promotions.map(p => (
            <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
          ))}
        </Select>
      </div>

      {activeView === 'modules' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModules.map(module => (
            <ModuleCard
              key={module._id || module.id}
              module={module}
              grades={validGrades}
              students={filteredStudents}
              onClick={setSelectedModule}
            />
          ))}
        </div>
      )}

      {activeView === 'students' && (
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Etudiant</TableHeader>
                <TableHeader>Promotion</TableHeader>
                <TableHeader align="center">GPA</TableHeader>
                <TableHeader align="center">Credits</TableHeader>
                <TableHeader align="center">Modules notes</TableHeader>
                <TableHeader align="right">Actions</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.map(student => {
                const studentGrades = grades.filter(g => g.studentId === student.id);
                return (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-medium">
                          {student.firstName[0]}{student.lastName[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                          <p className="text-xs text-gray-400">{student.matricule}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-600">{student.promoName}</span>
                    </TableCell>
                    <TableCell align="center">
                      <span className={`text-sm font-medium ${student.gpa >= 3.5 ? 'text-emerald-600' : student.gpa >= 2.5 ? 'text-primary-600' : 'text-red-600'}`}>
                        {student.gpa.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell align="center">
                      <span className="text-sm text-gray-600">{student.credits}/{student.totalCredits}</span>
                    </TableCell>
                    <TableCell align="center">
                      <span className="text-sm text-gray-600">{studentGrades.length}</span>
                    </TableCell>
                    <TableCell align="right">
                      <button
                        onClick={() => setSelectedStudent(student)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Eye size={14} strokeWidth={1.5} />
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {activeView === 'rankings' && (
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
              <Award size={14} strokeWidth={1.5} className="text-amber-500" />
              Classement General
            </h3>
          </div>
          <div>
            {rankings.map((student, index) => (
              <div key={student.id} className="flex items-center gap-4 px-5 py-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium ${
                  index === 0 ? 'bg-amber-100 text-amber-600' :
                  index === 1 ? 'bg-gray-100 text-gray-600' :
                  index === 2 ? 'bg-orange-100 text-orange-600' :
                  'bg-gray-50 text-gray-400'
                }`}>
                  {index + 1}
                </div>
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-medium">
                  {student.firstName[0]}{student.lastName[0]}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                  <p className="text-xs text-gray-400">{student.promoName}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">{student.gpa.toFixed(2)}</p>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">GPA</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{student.credits}</p>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">credits</p>
                </div>
              </div>
            ))}
          </div>
        </div>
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
    </div>
  );
}
