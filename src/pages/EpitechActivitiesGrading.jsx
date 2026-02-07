import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, BookOpen, Users, Award, Cpu, ChevronRight,
  Calendar, Clock, Target, FileText, Download, Filter
} from 'lucide-react';
import { EpitechGradingModal } from '../components/grading/EpitechGradingModal';
import { apiService } from '../services/apiService';
import { LoadingSpinner } from '../components/ui';

/**
 * Page de gestion des activités et notation Epitech
 */
function EpitechActivitiesGrading() {
  const [students, setStudents] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, project, defense, workshop

  // Modules avec gradingSchema Epitech
  const epitechModules = useMemo(() => {
    return modules.filter(m =>
      m.phases?.some(phase => phase.gradingSchema)
    );
  }, [modules]);

  // Activités du module sélectionné
  const activities = useMemo(() => {
    if (!selectedModule) return [];
    return selectedModule.phases?.filter(phase => phase.gradingSchema) || [];
  }, [selectedModule]);

  // Filtrer activités par type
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

    // TODO: Récupérer les notes depuis le store
    const studentsGraded = 0; // À implémenter
    const avgGrade = 'N/A'; // À implémenter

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

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">Chargement des donnees...</p>
        </div>
      </div>
    );
  }

  // Vue: Liste des modules
  if (!selectedModule) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Notation Epitech</h1>
          <p className="text-sm text-gray-500">
            Gerez la notation des activites avec criteres, competences et moulinette
          </p>
        </div>

        {/* Statistiques globales */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="border border-gray-100 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <BookOpen size={14} strokeWidth={1.5} className="text-primary-600" />
              <div>
                <p className="text-lg font-semibold text-gray-900">{epitechModules.length}</p>
                <p className="text-xs text-gray-500">Modules</p>
              </div>
            </div>
          </div>

          <div className="border border-gray-100 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Target size={14} strokeWidth={1.5} className="text-blue-600" />
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {epitechModules.reduce((sum, m) =>
                    sum + (m.phases?.filter(p => p.gradingSchema)?.length || 0), 0
                  )}
                </p>
                <p className="text-xs text-gray-500">Activites</p>
              </div>
            </div>
          </div>

          <div className="border border-gray-100 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Cpu size={14} strokeWidth={1.5} className="text-purple-600" />
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {epitechModules.reduce((sum, m) =>
                    sum + (m.phases?.filter(p => p.gradingSchema?.gradingSystem?.hasMoulinette)?.length || 0), 0
                  )}
                </p>
                <p className="text-xs text-gray-500">Moulinettes</p>
              </div>
            </div>
          </div>

          <div className="border border-gray-100 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Users size={14} strokeWidth={1.5} className="text-emerald-600" />
              <div>
                <p className="text-lg font-semibold text-gray-900">{students.length}</p>
                <p className="text-xs text-gray-500">Etudiants</p>
              </div>
            </div>
          </div>
        </div>

        {/* Liste des modules */}
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <div className="relative">
              <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un module..."
                className="w-full pl-9 px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {epitechModules
              .filter(m => {
                if (!searchQuery) return true;
                const search = searchQuery.toLowerCase();
                return m.name.toLowerCase().includes(search) ||
                       m.code.toLowerCase().includes(search);
              })
              .map(module => {
                const activitiesWithSchema = module.phases?.filter(p => p.gradingSchema) || [];
                const moulinetteCount = activitiesWithSchema.filter(a =>
                  a.gradingSchema?.gradingSystem?.hasMoulinette
                ).length;

                return (
                  <div
                    key={module.id}
                    onClick={() => setSelectedModule(module)}
                    className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
                          <BookOpen size={14} strokeWidth={1.5} className="text-primary-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 text-sm">{module.name}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <p className="text-xs text-gray-500">{module.code}</p>
                            <span className="text-xs text-primary-600">
                              {module.credits} ECTS
                            </span>
                            {moulinetteCount > 0 && (
                              <span className="text-xs text-purple-600 flex items-center gap-1">
                                <Cpu size={10} strokeWidth={1.5} />
                                {moulinetteCount} moulinette{moulinetteCount > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm text-gray-900">
                            {activitiesWithSchema.length} activites
                          </p>
                        </div>
                        <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    );
  }

  // Vue: Activités du module avec liste des étudiants
  if (!selectedActivity) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header avec retour */}
        <div className="mb-8">
          <button
            onClick={() => setSelectedModule(null)}
            className="text-sm text-primary-600 hover:text-primary-700 mb-4 flex items-center gap-1"
          >
            <ChevronRight size={14} strokeWidth={1.5} className="rotate-180" />
            Retour aux modules
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">{selectedModule.name}</h1>
              <p className="text-sm text-gray-500">{selectedModule.code} - {selectedModule.credits} credits ECTS</p>
            </div>
          </div>
        </div>

        {/* Stats module */}
        {stats && (
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="border border-gray-100 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Target size={14} strokeWidth={1.5} className="text-gray-500" />
                <div>
                  <p className="text-lg font-semibold text-gray-900">{stats.activitiesCount}</p>
                  <p className="text-xs text-gray-500">Activites</p>
                </div>
              </div>
            </div>
            <div className="border border-gray-100 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Cpu size={14} strokeWidth={1.5} className="text-purple-600" />
                <div>
                  <p className="text-lg font-semibold text-purple-600">{stats.withMoulinette}</p>
                  <p className="text-xs text-gray-500">Moulinettes</p>
                </div>
              </div>
            </div>
            <div className="border border-gray-100 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <FileText size={14} strokeWidth={1.5} className="text-blue-600" />
                <div>
                  <p className="text-lg font-semibold text-blue-600">{stats.studentsGraded}</p>
                  <p className="text-xs text-gray-500">Notes</p>
                </div>
              </div>
            </div>
            <div className="border border-gray-100 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Award size={14} strokeWidth={1.5} className="text-emerald-600" />
                <div>
                  <p className="text-lg font-semibold text-emerald-600">{stats.avgGrade}</p>
                  <p className="text-xs text-gray-500">Moyenne</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filtres */}
        <div className="mb-6 flex items-center gap-3">
          <Filter size={14} strokeWidth={1.5} className="text-gray-400" />
          <button
            onClick={() => setFilterType('all')}
            className={`text-sm transition-colors ${
              filterType === 'all'
                ? 'text-primary-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Toutes
          </button>
          <span className="text-gray-300">|</span>
          <button
            onClick={() => setFilterType('project')}
            className={`text-sm transition-colors ${
              filterType === 'project'
                ? 'text-primary-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Projets
          </button>
          <span className="text-gray-300">|</span>
          <button
            onClick={() => setFilterType('defense')}
            className={`text-sm transition-colors ${
              filterType === 'defense'
                ? 'text-primary-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Soutenances
          </button>
        </div>

        {/* Liste des activités */}
        <div className="border border-gray-100 rounded-lg divide-y divide-gray-100">
          {filteredActivities.map((activity, idx) => {
            const hasMoulinette = activity.gradingSchema?.gradingSystem?.hasMoulinette;
            const criteriaCount = activity.gradingSchema?.criteria?.length || 0;
            const skillsCount = activity.gradingSchema?.skills?.length || 0;

            return (
              <div
                key={idx}
                onClick={() => setSelectedActivity(activity)}
                className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium text-gray-900 text-sm">{activity.name}</h3>
                      {hasMoulinette && (
                        <span className="text-xs text-purple-600 flex items-center gap-1">
                          <Cpu size={10} strokeWidth={1.5} />
                          Moulinette
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} strokeWidth={1.5} />
                        {activity.startDate || 'Date a definir'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} strokeWidth={1.5} />
                        {activity.hours}h
                      </span>
                      <span className="text-gray-400 capitalize">
                        {activity.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="flex items-center gap-1 text-blue-600">
                        <Target size={12} strokeWidth={1.5} />
                        {criteriaCount} criteres
                      </span>
                      <span className="flex items-center gap-1 text-emerald-600">
                        <Award size={12} strokeWidth={1.5} />
                        {skillsCount} competences
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400 mt-1" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Vue: Liste des étudiants pour une activité
  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => setSelectedActivity(null)}
          className="text-sm text-primary-600 hover:text-primary-700 mb-4 flex items-center gap-1"
        >
          <ChevronRight size={14} strokeWidth={1.5} className="rotate-180" />
          Retour aux activites
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">{selectedActivity.name}</h1>
            <p className="text-sm text-gray-500">{selectedModule.name} - {selectedModule.code}</p>
          </div>
          {selectedActivity.gradingSchema?.gradingSystem?.hasMoulinette && (
            <span className="text-sm text-purple-600 flex items-center gap-1">
              <Cpu size={14} strokeWidth={1.5} />
              Notation avec Moulinette
            </span>
          )}
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="mb-6">
        <div className="relative inline-block">
          <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un etudiant..."
            className="pl-9 px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Liste des étudiants */}
      <div className="border border-gray-100 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-medium text-gray-900">Etudiants</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {students
            .filter(s => {
              if (!searchQuery) return true;
              const search = searchQuery.toLowerCase();
              return s.firstName.toLowerCase().includes(search) ||
                     s.lastName.toLowerCase().includes(search) ||
                     s.matricule.toLowerCase().includes(search);
            })
            .map(student => (
              <div
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 text-xs font-medium">
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 text-sm">
                        {student.firstName} {student.lastName}
                      </h3>
                      <p className="text-xs text-gray-500">{student.matricule}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {/* TODO: Afficher la note si existe */}
                    <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Modal de notation */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50">
          <div className="border border-gray-100 rounded-lg bg-white max-w-4xl w-full max-h-[90vh] overflow-auto">
            <EpitechGradingModal
              activity={selectedActivity}
              student={selectedStudent}
              gradingSchema={selectedActivity.gradingSchema}
              onClose={() => setSelectedStudent(null)}
              onSave={handleGradeSave}
              existingGrade={null} // TODO: Récupérer depuis le store
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default EpitechActivitiesGrading;
