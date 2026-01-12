import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, Filter, Plus, Download, Eye, Edit2, Check,
  ChevronDown, BookOpen, Users, Award, TrendingUp,
  BarChart3, FileText, X, AlertTriangle
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';

function GradeBadge({ grade, type = 'numeric' }) {
  if (type === 'letter') {
    const colors = {
      A: 'bg-emerald-100 text-emerald-700',
      B: 'bg-blue-100 text-blue-700',
      C: 'bg-amber-100 text-amber-700',
      D: 'bg-orange-100 text-orange-700',
      F: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${colors[grade] || 'bg-gray-100 text-gray-700'}`}>
        {grade}
      </span>
    );
  }

  const numGrade = parseFloat(grade);
  let color = 'bg-gray-100 text-gray-700';
  if (numGrade >= 16) color = 'bg-emerald-100 text-emerald-700';
  else if (numGrade >= 14) color = 'bg-blue-100 text-blue-700';
  else if (numGrade >= 12) color = 'bg-amber-100 text-amber-700';
  else if (numGrade >= 10) color = 'bg-orange-100 text-orange-700';
  else color = 'bg-red-100 text-red-700';

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${color}`}>
      {numGrade.toFixed(1)}
    </span>
  );
}

function ModuleCard({ module, grades, students, onClick }) {
  const moduleGrades = grades.filter(g => g.moduleId === (module._id || module.id));
  const avgGrade = moduleGrades.length > 0
    ? moduleGrades.reduce((sum, g) => sum + (g.percentage || g.grade), 0) / moduleGrades.length
    : null;

  return (
    <div
      onClick={() => onClick(module)}
      className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg hover:border-primary-200 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-violet-100 rounded-xl flex items-center justify-center">
            <BookOpen size={24} className="text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{module.name}</h3>
            <p className="text-sm text-gray-500">{module.code}</p>
          </div>
        </div>
        <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs font-medium">
          {module.credits} ECTS
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{module.description}</p>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Users size={14} />
          {moduleGrades.length} noté(s)
        </div>
        {avgGrade && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Moyenne:</span>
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
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'detail'

  // Initialize grade entries per student with breakdown by grading scale item
  const [gradeEntries, setGradeEntries] = useState(() => {
    const entries = {};
    students.forEach(s => {
      const existingGrade = grades.find(g => g.studentId === s.id && g.moduleId === module.id);

      // If module has grading scale, use it
      if (module.gradingScale && module.gradingScale.length > 0) {
        entries[s.id] = {
          breakdown: {},
          final: existingGrade?.grade || null,
        };
        module.gradingScale.forEach(item => {
          entries[s.id].breakdown[item.name] = existingGrade?.breakdown?.[item.name] || '';
        });
      } else {
        // Legacy: single grade
        entries[s.id] = {
          breakdown: {},
          final: existingGrade?.grade || '',
        };
      }
    });
    return entries;
  });

  // Calculate final grade based on grading scale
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

  // Si le module a un barème, afficher le modal détaillé
  const hasGradingScale = module.gradingScale && module.gradingScale.length > 0;

  if (selectedStudent && hasGradingScale) {
    // Modal détaillé pour un étudiant avec barème
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                ← Retour
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold">
                {selectedStudent.firstName[0]}{selectedStudent.lastName[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {selectedStudent.firstName} {selectedStudent.lastName}
                </h2>
                <p className="text-gray-500">{module.name} • {module.code}</p>
              </div>
            </div>
          </div>

          {/* Grading Scale Items */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {module.gradingScale.map((item, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-500 capitalize">{item.type}</p>
                  </div>
                  <span className="text-sm font-medium text-primary-600">{item.weight}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={gradeEntries[selectedStudent.id]?.breakdown[item.name] || ''}
                    onChange={(e) => handleBreakdownChange(selectedStudent.id, item.name, e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-center font-medium focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="--"
                  />
                  <span className="text-gray-400">/20</span>
                  {gradeEntries[selectedStudent.id]?.breakdown[item.name] && (
                    <GradeBadge grade={gradeEntries[selectedStudent.id].breakdown[item.name]} />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Final Grade */}
          <div className="p-6 border-t border-gray-100 space-y-4">
            <div className="p-4 bg-primary-50 rounded-xl flex items-center justify-between">
              <span className="font-semibold text-primary-900">Note finale calculée</span>
              <div className="flex items-center gap-3">
                {calculateFinalGrade(selectedStudent.id) ? (
                  <>
                    <span className="text-3xl font-bold text-primary-600">
                      {calculateFinalGrade(selectedStudent.id)}
                    </span>
                    <span className="text-gray-400">/20</span>
                    <GradeBadge grade={calculateFinalGrade(selectedStudent.id)} />
                  </>
                ) : (
                  <span className="text-gray-400">Aucune note saisie</span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
              >
                Retour à la liste
              </button>
              <button
                onClick={() => {
                  // Save only this student's grade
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
                className={`px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2 ${
                  calculateFinalGrade(selectedStudent.id)
                    ? 'bg-primary-600 text-white hover:bg-primary-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Check size={18} />
                Enregistrer cette note
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-violet-600 rounded-2xl flex items-center justify-center">
                <BookOpen size={28} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{module.name}</h2>
                <p className="text-gray-500">{module.code} • {module.credits} crédits ECTS</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <X size={24} className="text-gray-400" />
            </button>
          </div>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-5 gap-3 mb-4">
              <div className="p-3 bg-gray-50 rounded-xl text-center">
                <p className="text-xl font-bold text-gray-900">{stats.count}</p>
                <p className="text-xs text-gray-500">Notés</p>
              </div>
              <div className="p-3 bg-primary-50 rounded-xl text-center">
                <p className="text-xl font-bold text-primary-600">{stats.avg}</p>
                <p className="text-xs text-primary-700">Moyenne</p>
              </div>
              <div className="p-3 bg-red-50 rounded-xl text-center">
                <p className="text-xl font-bold text-red-600">{stats.min}</p>
                <p className="text-xs text-red-700">Min</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl text-center">
                <p className="text-xl font-bold text-emerald-600">{stats.max}</p>
                <p className="text-xs text-emerald-700">Max</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl text-center">
                <p className="text-xl font-bold text-blue-600">{stats.passed}</p>
                <p className="text-xs text-blue-700">Validés</p>
              </div>
            </div>
          )}

          {/* Grading Scale Info */}
          {hasGradingScale && (
            <div className="p-3 bg-blue-50 rounded-xl">
              <p className="text-sm text-blue-800 mb-2 font-medium">
                Barème de notation :
              </p>
              <div className="flex flex-wrap gap-2">
                {module.gradingScale.map((item, i) => (
                  <span key={i} className="px-2 py-1 bg-white rounded text-xs font-medium text-gray-700">
                    {item.name} ({item.weight}%)
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Search */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Rechercher un étudiant..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {hasGradingScale ? (
            // Liste avec bouton détail pour chaque étudiant
            <div className="space-y-2">
              {filteredStudents.map(student => {
                const finalGrade = calculateFinalGrade(student.id);
                return (
                  <div
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm">
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                      <p className="text-sm text-gray-500">{student.matricule}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {finalGrade ? (
                        <>
                          <span className="text-lg font-bold text-gray-900">{finalGrade}</span>
                          <span className="text-gray-400">/20</span>
                          <GradeBadge grade={finalGrade} />
                        </>
                      ) : (
                        <span className="text-sm text-gray-400">Non noté</span>
                      )}
                      <ChevronDown className="text-gray-400 rotate-[-90deg]" size={18} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            // Mode legacy: saisie directe
            <div className="space-y-2">
              {filteredStudents.map(student => (
                <div key={student.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                    <p className="text-sm text-gray-500">{student.matricule}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={gradeEntries[student.id]?.final || ''}
                      onChange={(e) => handleLegacyGradeChange(student.id, e.target.value)}
                      className="w-24 px-4 py-2 border border-gray-200 rounded-xl text-center font-medium focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="--"
                    />
                    <span className="text-gray-400">/20</span>
                    {gradeEntries[student.id]?.final && (
                      <GradeBadge grade={gradeEntries[student.id].final} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
          >
            Annuler
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors flex items-center gap-2"
            >
              <Check size={18} />
              Publier les notes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentGradesView({ student, grades, modules, onClose }) {
  const studentGrades = grades.filter(g => g.studentId === student.id);

  const gpa = studentGrades.length > 0
    ? studentGrades.reduce((sum, g) => sum + g.grade, 0) / studentGrades.length
    : 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative">
          <div className="h-24 bg-gradient-to-r from-primary-600 to-violet-600" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors"
          >
            <X size={20} />
          </button>
          <div className="absolute -bottom-10 left-6 flex items-end gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-xl">
              {student.firstName[0]}{student.lastName[0]}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-14">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{student.firstName} {student.lastName}</h2>
              <p className="text-gray-500">{student.matricule} • {student.promoName}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-primary-600">{student.gpa.toFixed(2)}</p>
              <p className="text-sm text-gray-500">GPA</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="p-4 bg-primary-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-primary-600">{studentGrades.length}</p>
              <p className="text-sm text-primary-700">Modules</p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-emerald-600">{student.credits}</p>
              <p className="text-sm text-emerald-700">Crédits</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-amber-600">
                {studentGrades.filter(g => g.grade >= 10).length}
              </p>
              <p className="text-sm text-amber-700">Validés</p>
            </div>
            <div className="p-4 bg-violet-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-violet-600">
                {Math.round((student.credits / student.totalCredits) * 100)}%
              </p>
              <p className="text-sm text-violet-700">Progression</p>
            </div>
          </div>

          {/* Grades table */}
          <div className="bg-gray-50 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Module</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Crédits</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Note</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Lettre</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {studentGrades.map(grade => {
                  const module = modules.find(m => m.id === grade.moduleId);
                  return (
                    <tr key={grade.id} className="bg-white">
                      <td className="px-4 py-4">
                        <p className="font-medium text-gray-900">{module?.name || 'Module inconnu'}</p>
                        <p className="text-sm text-gray-500">{module?.code}</p>
                      </td>
                      <td className="px-4 py-4 text-center text-gray-600">{module?.credits || '-'}</td>
                      <td className="px-4 py-4 text-center">
                        <GradeBadge grade={grade.grade} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <GradeBadge grade={grade.letterGrade} type="letter" />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          grade.grade >= 10 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {grade.grade >= 10 ? 'Validé' : 'Non validé'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {studentGrades.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Aucune note enregistrée
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
          >
            Fermer
          </button>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors flex items-center gap-2">
            <Download size={18} />
            Exporter relevé
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Grades() {
  // API Store - Primary data source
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

  // Legacy store - For non-migrated features (cursus)
  const { cursus } = useAppStore();

  const [activeView, setActiveView] = useState('modules');
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPromo, setFilterPromo] = useState('all');

  // Fetch data on mount
  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    fetchPromotions();
  }, []);

  // Filter grades to only include those with valid module IDs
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

  // Filter modules based on selected promotion's cursus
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

  // Calculate rankings (must be before early returns to satisfy hooks rules)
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

  // Loading state
  if (loading.students || loading.modules || loading.grades || loading.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des notes...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.students || errors.modules || errors.grades || errors.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-medium mb-2">Erreur de chargement</p>
          <p className="text-gray-500 text-sm mb-4">
            {errors.students || errors.modules || errors.grades || errors.promotions}
          </p>
          <button
            onClick={() => {
              fetchStudents();
              fetchModules();
              fetchGrades();
              fetchPromotions();
            }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const views = [
    { id: 'modules', label: 'Par Module', icon: BookOpen },
    { id: 'students', label: 'Par Étudiant', icon: Users },
    { id: 'rankings', label: 'Classement', icon: Award },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Notes</h1>
          <p className="text-gray-500">Saisie et consultation des résultats académiques</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 p-1 rounded-xl">
            {views.map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  activeView === view.id
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <view.icon size={18} />
                <span className="hidden md:inline">{view.label}</span>
              </button>
            ))}
          </div>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors flex items-center gap-2">
            <Download size={18} />
            Exporter
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[250px] relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterPromo}
            onChange={(e) => setFilterPromo(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">Toutes les promotions</option>
            {promotions.map(p => (
              <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Modules View */}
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

      {/* Students View */}
      {activeView === 'students' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Étudiant</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Promotion</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">GPA</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Crédits</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Modules notés</th>
                <th className="px-4 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.map(student => {
                const studentGrades = grades.filter(g => g.studentId === student.id);
                return (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm">
                          {student.firstName[0]}{student.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                          <p className="text-sm text-gray-500">{student.matricule}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600">{student.promoName}</td>
                    <td className="px-4 py-4 text-center">
                      <span className={`font-bold ${student.gpa >= 3.5 ? 'text-emerald-600' : student.gpa >= 2.5 ? 'text-primary-600' : 'text-red-600'}`}>
                        {student.gpa.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center text-gray-600">
                      {student.credits}/{student.totalCredits}
                    </td>
                    <td className="px-4 py-4 text-center text-gray-600">
                      {studentGrades.length}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedStudent(student)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Eye size={16} className="text-gray-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Rankings View */}
      {activeView === 'rankings' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Award size={20} className="text-amber-500" />
              Classement Général
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            {rankings.map((student, index) => (
              <div key={student.id} className="flex items-center gap-4 p-4 hover:bg-gray-50">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                  index === 0 ? 'bg-amber-100 text-amber-700' :
                  index === 1 ? 'bg-gray-200 text-gray-700' :
                  index === 2 ? 'bg-orange-100 text-orange-700' :
                  'bg-gray-100 text-gray-500'
                }`}>
                  {index + 1}
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold">
                  {student.firstName[0]}{student.lastName[0]}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                  <p className="text-sm text-gray-500">{student.promoName}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-600">{student.gpa.toFixed(2)}</p>
                  <p className="text-sm text-gray-500">GPA</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">{student.credits}</p>
                  <p className="text-sm text-gray-500">crédits</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Module Grade Entry Modal */}
      {selectedModule && (
        <GradeEntryModal
          module={selectedModule}
          students={filteredStudents}
          grades={validGrades}
          onClose={() => setSelectedModule(null)}
          onSave={handleSaveGrades}
        />
      )}

      {/* Student Grades Modal */}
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
