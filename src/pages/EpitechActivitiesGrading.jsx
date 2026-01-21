import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, BookOpen, Users, Award, Cpu, ChevronRight,
  Calendar, Clock, Target, FileText, Download, Filter
} from 'lucide-react';
import { EpitechGradingModal } from '../components/grading/EpitechGradingModal';
import { getApiUrl } from '../config/api';

const API_URL = `${getApiUrl()}/api`;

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
        const [studentsRes, modulesRes] = await Promise.all([
          fetch(`${API_URL}/students`),
          fetch(`${API_URL}/modules`)
        ]);

        if (!studentsRes.ok || !modulesRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const studentsData = await studentsRes.json();
        const modulesData = await modulesRes.json();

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
      const response = await fetch(`${API_URL}/grades/epitech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gradeData),
      });

      if (!response.ok) {
        throw new Error('Failed to save grade');
      }

      const result = await response.json();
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
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  // Vue: Liste des modules
  if (!selectedModule) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Notation Epitech</h1>
          <p className="text-gray-600">
            Gérez la notation des activités avec critères, compétences et moulinette
          </p>
        </div>

        {/* Statistiques globales */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-4 border border-primary-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center">
                <BookOpen size={20} className="text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{epitechModules.length}</p>
                <p className="text-sm text-gray-600">Modules Epitech</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 border border-blue-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
                <Target size={20} className="text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {epitechModules.reduce((sum, m) =>
                    sum + (m.phases?.filter(p => p.gradingSchema)?.length || 0), 0
                  )}
                </p>
                <p className="text-sm text-gray-600">Activités notables</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 border border-purple-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-purple-500 flex items-center justify-center">
                <Cpu size={20} className="text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {epitechModules.reduce((sum, m) =>
                    sum + (m.phases?.filter(p => p.gradingSchema?.gradingSystem?.hasMoulinette)?.length || 0), 0
                  )}
                </p>
                <p className="text-sm text-gray-600">Moulinettes</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-4 border border-emerald-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                <Users size={20} className="text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{students.length}</p>
                <p className="text-sm text-gray-600">Étudiants</p>
              </div>
            </div>
          </div>
        </div>

        {/* Liste des modules */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un module..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-violet-100 flex items-center justify-center">
                          <BookOpen size={24} className="text-primary-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{module.name}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <p className="text-sm text-gray-500">{module.code}</p>
                            <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs font-medium">
                              {module.credits} ECTS
                            </span>
                            {moulinetteCount > 0 && (
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium flex items-center gap-1">
                                <Cpu size={12} />
                                {moulinetteCount} moulinette{moulinetteCount > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {activitiesWithSchema.length} activités
                          </p>
                          <p className="text-xs text-gray-500">à noter</p>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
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
        <div className="mb-6">
          <button
            onClick={() => setSelectedModule(null)}
            className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center gap-2"
          >
            ← Retour aux modules
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedModule.name}</h1>
              <p className="text-gray-600">{selectedModule.code} • {selectedModule.credits} crédits ECTS</p>
            </div>
          </div>
        </div>

        {/* Stats module */}
        {stats && (
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-2xl font-bold text-gray-900">{stats.activitiesCount}</p>
              <p className="text-sm text-gray-600">Activités</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-2xl font-bold text-purple-600">{stats.withMoulinette}</p>
              <p className="text-sm text-gray-600">Moulinettes</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-2xl font-bold text-blue-600">{stats.studentsGraded}</p>
              <p className="text-sm text-gray-600">Notés</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-2xl font-bold text-emerald-600">{stats.avgGrade}</p>
              <p className="text-sm text-gray-600">Moyenne</p>
            </div>
          </div>
        )}

        {/* Filtres */}
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-gray-400" />
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterType === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Toutes
          </button>
          <button
            onClick={() => setFilterType('project')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterType === 'project'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Projets
          </button>
          <button
            onClick={() => setFilterType('defense')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterType === 'defense'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Soutenances
          </button>
        </div>

        {/* Liste des activités */}
        <div className="grid grid-cols-1 gap-4">
          {filteredActivities.map((activity, idx) => {
            const hasMoulinette = activity.gradingSchema?.gradingSystem?.hasMoulinette;
            const criteriaCount = activity.gradingSchema?.criteria?.length || 0;
            const skillsCount = activity.gradingSchema?.skills?.length || 0;

            return (
              <div
                key={idx}
                onClick={() => setSelectedActivity(activity)}
                className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg hover:border-primary-200 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900 text-lg">{activity.name}</h3>
                      {hasMoulinette && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium flex items-center gap-1">
                          <Cpu size={14} />
                          Moulinette
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {activity.startDate || 'Date à définir'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {activity.hours}h
                      </span>
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs font-medium capitalize">
                        {activity.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2 text-blue-600">
                        <Target size={16} />
                        <span>{criteriaCount} critères</span>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-600">
                        <Award size={16} />
                        <span>{skillsCount} compétences</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400 mt-2" />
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
      <div className="mb-6">
        <button
          onClick={() => setSelectedActivity(null)}
          className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center gap-2"
        >
          ← Retour aux activités
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedActivity.name}</h1>
            <p className="text-gray-600">{selectedModule.name} • {selectedModule.code}</p>
          </div>
          {selectedActivity.gradingSchema?.gradingSystem?.hasMoulinette && (
            <div className="px-4 py-2 bg-purple-100 text-purple-700 rounded-xl font-medium flex items-center gap-2">
              <Cpu size={20} />
              Notation avec Moulinette
            </div>
          )}
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="mb-6">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un étudiant..."
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Liste des étudiants */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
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
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold">
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {student.firstName} {student.lastName}
                      </h3>
                      <p className="text-sm text-gray-500">{student.matricule}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {/* TODO: Afficher la note si existe */}
                    <ChevronRight size={20} className="text-gray-400" />
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Modal de notation */}
      {selectedStudent && (
        <EpitechGradingModal
          activity={selectedActivity}
          student={selectedStudent}
          gradingSchema={selectedActivity.gradingSchema}
          onClose={() => setSelectedStudent(null)}
          onSave={handleGradeSave}
          existingGrade={null} // TODO: Récupérer depuis le store
        />
      )}
    </div>
  );
}

export default EpitechActivitiesGrading;
