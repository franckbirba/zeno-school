import React, { useState } from 'react';
import {
  Search, Filter, Plus, Eye, Edit2, Trash2, X, ChevronRight,
  Users, Calendar, Code, GitBranch, Target, Award, Clock,
  CheckCircle, AlertCircle, ExternalLink, User, Download
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

// Project status configurations
const PROJECT_STATUSES = {
  planning: { label: 'Planification', color: 'bg-blue-500/10 text-blue-600', icon: Target },
  in_progress: { label: 'En cours', color: 'bg-amber-500/10 text-amber-600', icon: Clock },
  review: { label: 'En revision', color: 'bg-purple-500/10 text-purple-600', icon: Eye },
  completed: { label: 'Termine', color: 'bg-emerald-500/10 text-emerald-600', icon: CheckCircle },
  archived: { label: 'Archive', color: 'bg-gray-500/10 text-gray-600', icon: Award },
};

// Project types
const PROJECT_TYPES = [
  { value: 'individual', label: 'Individuel' },
  { value: 'team', label: 'Equipe' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'thesis', label: 'Memoire' },
  { value: 'internship', label: 'Stage' },
];

// Technologies/Stack options
const TECH_STACK = [
  'React', 'Node.js', 'Python', 'Django', 'Flask', 'Java', 'Spring Boot',
  'Angular', 'Vue.js', 'C++', 'C#', '.NET', 'Go', 'Rust',
  'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'GCP', 'TensorFlow', 'PyTorch', 'Flutter', 'React Native'
];

function StatusBadge({ status }) {
  const config = PROJECT_STATUSES[status] || PROJECT_STATUSES.planning;
  const Icon = config.icon;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.color} flex items-center gap-1 w-fit`}>
      <Icon size={14} strokeWidth={1.75} />
      {config.label}
    </span>
  );
}

function ProjectCard({ project, onClick, onEdit, onDelete }) {
  const { students } = useAppStore();
  const projectStudents = students.filter(s => project.students?.includes(s.id));

  return (
    <div className="bg-gray-50 rounded-2xl p-6 hover:bg-gray-100 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{project.name}</h3>
          <p className="text-sm text-gray-500 line-clamp-2">{project.description}</p>
        </div>
        <div className="flex items-center gap-1 ml-3">
          <button
            onClick={() => onClick(project)}
            className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
          >
            <Eye size={16} strokeWidth={1.75} className="text-gray-500" />
          </button>
          <button
            onClick={() => onEdit(project)}
            className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
          >
            <Edit2 size={16} strokeWidth={1.75} className="text-gray-500" />
          </button>
          <button
            onClick={() => onDelete(project.id)}
            className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
          >
            <Trash2 size={16} strokeWidth={1.75} className="text-red-500" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <StatusBadge status={project.status} />
          <span className="px-2.5 py-1 bg-violet-500/10 text-violet-600 rounded-full text-xs font-medium">
            {PROJECT_TYPES.find(t => t.value === project.type)?.label}
          </span>
        </div>

        {project.technologies && project.technologies.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Code size={14} strokeWidth={1.75} className="text-gray-400" />
            {project.technologies.slice(0, 3).map(tech => (
              <span key={tech} className="px-2 py-1 bg-gray-200 text-gray-600 rounded-lg text-xs">
                {tech}
              </span>
            ))}
            {project.technologies.length > 3 && (
              <span className="text-xs text-gray-500">+{project.technologies.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-500">
            <Users size={14} strokeWidth={1.75} />
            <span>{projectStudents.length} membre{projectStudents.length > 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500">
            <Calendar size={14} strokeWidth={1.75} />
            <span>{new Date(project.startDate).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>

        {project.repository && (
          <a
            href={project.repository}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
            onClick={(e) => e.stopPropagation()}
          >
            <GitBranch size={14} strokeWidth={1.75} />
            <span>Repository</span>
            <ExternalLink size={12} strokeWidth={1.75} />
          </a>
        )}

        {/* Progress bar */}
        {project.milestones && project.milestones.length > 0 && (
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progression</span>
              <span>{Math.round((project.milestones.filter(m => m.completed).length / project.milestones.length) * 100)}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 rounded-full transition-all"
                style={{ width: `${(project.milestones.filter(m => m.completed).length / project.milestones.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AddEditProjectModal({ project, onClose, onSave }) {
  const { students, promotions } = useAppStore();
  const [formData, setFormData] = useState(project || {
    name: '',
    description: '',
    type: 'team',
    promotionId: '',
    students: [],
    team: '',
    repository: '',
    startDate: '',
    endDate: '',
    technologies: [],
    status: 'planning',
    milestones: [],
  });

  const [selectedTech, setSelectedTech] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addTechnology = () => {
    if (selectedTech && !formData.technologies.includes(selectedTech)) {
      setFormData(prev => ({
        ...prev,
        technologies: [...prev.technologies, selectedTech]
      }));
      setSelectedTech('');
    }
  };

  const removeTechnology = (tech) => {
    setFormData(prev => ({
      ...prev,
      technologies: prev.technologies.filter(t => t !== tech)
    }));
  };

  const addMilestone = () => {
    setFormData(prev => ({
      ...prev,
      milestones: [...prev.milestones, { title: '', date: '', completed: false }]
    }));
  };

  const updateMilestone = (index, field, value) => {
    setFormData(prev => {
      const updated = [...prev.milestones];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, milestones: updated };
    });
  };

  const removeMilestone = (index) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index)
    }));
  };

  const toggleStudent = (studentId) => {
    setFormData(prev => ({
      ...prev,
      students: prev.students.includes(studentId)
        ? prev.students.filter(id => id !== studentId)
        : [...prev.students, studentId]
    }));
  };

  const filteredStudents = formData.promotionId
    ? students.filter(s => s.promotionId === formData.promotionId)
    : students;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {project ? 'Modifier le projet' : 'Nouveau projet'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 pt-0">
          <div className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Informations generales</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom du projet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    placeholder="Mon super projet"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    placeholder="Description detaillee du projet..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => handleChange('type', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                  >
                    {PROJECT_TYPES.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Promotion <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.promotionId}
                    onChange={(e) => handleChange('promotionId', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                  >
                    <option value="">Selectionner une promotion</option>
                    {promotions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de debut <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => handleChange('startDate', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de fin <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => handleChange('endDate', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Statut
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                  >
                    {Object.entries(PROJECT_STATUSES).map(([key, config]) => (
                      <option key={key} value={key}>{config.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom de l equipe (optionnel)
                  </label>
                  <input
                    type="text"
                    value={formData.team}
                    onChange={(e) => handleChange('team', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    placeholder="Team Alpha"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Repository Git (URL)
                  </label>
                  <input
                    type="url"
                    value={formData.repository}
                    onChange={(e) => handleChange('repository', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    placeholder="https://github.com/username/project"
                  />
                </div>
              </div>
            </div>

            {/* Technologies */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Technologies utilisees</h3>
              <div className="flex gap-2 mb-3">
                <select
                  value={selectedTech}
                  onChange={(e) => setSelectedTech(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                >
                  <option value="">Selectionner une technologie</option>
                  {TECH_STACK.map(tech => (
                    <option key={tech} value={tech}>{tech}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addTechnology}
                  className="px-4 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
                >
                  <Plus size={18} strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.technologies.map(tech => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 bg-primary-500/10 text-primary-600 rounded-xl text-sm flex items-center gap-2"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => removeTechnology(tech)}
                      className="hover:text-primary-800"
                    >
                      <X size={14} strokeWidth={1.75} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Student Assignment */}
            {formData.promotionId && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">
                  Etudiants assignes ({formData.students.length})
                </h3>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-3 bg-gray-50 rounded-2xl">
                  {filteredStudents.map(student => (
                    <label
                      key={student.id}
                      className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-xl cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={formData.students.includes(student.id)}
                        onChange={() => toggleStudent(student.id)}
                        className="rounded text-primary-500 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">
                        {student.firstName} {student.lastName}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Milestones */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Jalons du projet</h3>
                <button
                  type="button"
                  onClick={addMilestone}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors flex items-center gap-1"
                >
                  <Plus size={16} strokeWidth={1.75} />
                  Ajouter un jalon
                </button>
              </div>
              <div className="space-y-2">
                {formData.milestones.map((milestone, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-2xl">
                    <input
                      type="checkbox"
                      checked={milestone.completed}
                      onChange={(e) => updateMilestone(index, 'completed', e.target.checked)}
                      className="rounded text-primary-500 focus:ring-primary-500"
                    />
                    <input
                      type="text"
                      value={milestone.title}
                      onChange={(e) => updateMilestone(index, 'title', e.target.value)}
                      placeholder="Titre du jalon"
                      className="flex-1 px-3 py-2 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    />
                    <input
                      type="date"
                      value={milestone.date}
                      onChange={(e) => updateMilestone(index, 'date', e.target.value)}
                      className="px-3 py-2 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => removeMilestone(index)}
                      className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
                    >
                      <Trash2 size={16} strokeWidth={1.75} className="text-red-500" />
                    </button>
                  </div>
                ))}
                {formData.milestones.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    Aucun jalon defini. Cliquez sur "Ajouter un jalon" pour commencer.
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
          >
            {project ? 'Enregistrer' : 'Creer le projet'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProjectDetailModal({ project, onClose, onEdit }) {
  const { students, addProjectEvaluation, updateProjectMilestone } = useAppStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [newEvaluation, setNewEvaluation] = useState({ criterion: '', score: '', comment: '' });

  const projectStudents = students.filter(s => project.students?.includes(s.id));

  const handleAddEvaluation = () => {
    if (newEvaluation.criterion && newEvaluation.score) {
      addProjectEvaluation(project.id, {
        ...newEvaluation,
        evaluator: 'Current User', // Should be replaced with actual user
        date: new Date().toISOString().split('T')[0],
      });
      setNewEvaluation({ criterion: '', score: '', comment: '' });
    }
  };

  const toggleMilestone = (index) => {
    const milestone = project.milestones[index];
    updateProjectMilestone(project.id, index, { completed: !milestone.completed });
  };

  const tabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: Eye },
    { id: 'team', label: 'Equipe', icon: Users },
    { id: 'milestones', label: 'Jalons', icon: Target },
    { id: 'evaluations', label: 'Evaluations', icon: Award },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-primary-500 to-violet-500" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        {/* Title Section */}
        <div className="px-6 py-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{project.name}</h2>
              <p className="text-gray-600">{project.description}</p>
            </div>
            <button
              onClick={onEdit}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
            >
              <Edit2 size={16} strokeWidth={1.75} />
              Modifier
            </button>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={project.status} />
            <span className="px-3 py-1 bg-violet-500/10 text-violet-600 rounded-full text-sm font-medium">
              {PROJECT_TYPES.find(t => t.value === project.type)?.label}
            </span>
            {project.team && (
              <span className="px-3 py-1 bg-blue-500/10 text-blue-600 rounded-full text-sm font-medium">
                {project.team}
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 py-3 bg-gray-50">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-white text-primary-600'
                    : 'text-gray-600 hover:bg-white/50'
                }`}
              >
                <Icon size={16} strokeWidth={1.75} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Info Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-blue-500/10 rounded-2xl">
                  <div className="flex items-center gap-2 text-blue-600 mb-2">
                    <Calendar size={18} strokeWidth={1.75} />
                    <span className="text-sm font-medium">Periode</span>
                  </div>
                  <p className="text-sm text-gray-700">
                    {new Date(project.startDate).toLocaleDateString('fr-FR')} - {new Date(project.endDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="p-4 bg-emerald-500/10 rounded-2xl">
                  <div className="flex items-center gap-2 text-emerald-600 mb-2">
                    <Users size={18} strokeWidth={1.75} />
                    <span className="text-sm font-medium">Equipe</span>
                  </div>
                  <p className="text-sm text-gray-700">{projectStudents.length} membre{projectStudents.length > 1 ? 's' : ''}</p>
                </div>
                <div className="p-4 bg-purple-500/10 rounded-2xl">
                  <div className="flex items-center gap-2 text-purple-600 mb-2">
                    <Target size={18} strokeWidth={1.75} />
                    <span className="text-sm font-medium">Progression</span>
                  </div>
                  <p className="text-sm text-gray-700">
                    {project.milestones ? Math.round((project.milestones.filter(m => m.completed).length / project.milestones.length) * 100) : 0}%
                  </p>
                </div>
              </div>

              {/* Technologies */}
              {project.technologies && project.technologies.length > 0 && (
                <div className="p-6 bg-gray-50 rounded-2xl">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Code size={18} strokeWidth={1.75} />
                    Technologies utilisees
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map(tech => (
                      <span key={tech} className="px-3 py-1.5 bg-white text-gray-700 rounded-xl text-sm">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Repository */}
              {project.repository && (
                <div className="p-6 bg-gradient-to-r from-primary-500/10 to-violet-500/10 rounded-2xl">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <GitBranch size={18} strokeWidth={1.75} />
                    Repository Git
                  </h3>
                  <a
                    href={project.repository}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
                  >
                    {project.repository}
                    <ExternalLink size={16} strokeWidth={1.75} />
                  </a>
                </div>
              )}
            </div>
          )}

          {activeTab === 'team' && (
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Membres de l equipe ({projectStudents.length})</h3>
              {projectStudents.map(student => (
                <div key={student.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                    <p className="text-sm text-gray-500">{student.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary-600">{student.gpa.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">GPA</p>
                  </div>
                </div>
              ))}
              {projectStudents.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  Aucun etudiant assigne a ce projet
                </div>
              )}
            </div>
          )}

          {activeTab === 'milestones' && (
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Jalons du projet</h3>
              {project.milestones && project.milestones.length > 0 ? (
                project.milestones.map((milestone, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-4 p-4 rounded-2xl transition-colors ${
                      milestone.completed ? 'bg-emerald-500/10' : 'bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => toggleMilestone(index)}
                      className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        milestone.completed
                          ? 'bg-emerald-500'
                          : 'bg-gray-200 hover:bg-primary-500/20'
                      }`}
                    >
                      {milestone.completed && <CheckCircle size={16} strokeWidth={1.75} className="text-white" />}
                    </button>
                    <div className="flex-1">
                      <p className={`font-medium ${milestone.completed ? 'text-emerald-900 line-through' : 'text-gray-900'}`}>
                        {milestone.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(milestone.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    {milestone.completed && (
                      <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600" />
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  Aucun jalon defini pour ce projet
                </div>
              )}
            </div>
          )}

          {activeTab === 'evaluations' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Ajouter une evaluation</h3>
                <div className="p-6 bg-gray-50 rounded-2xl space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Critere</label>
                    <input
                      type="text"
                      value={newEvaluation.criterion}
                      onChange={(e) => setNewEvaluation(prev => ({ ...prev, criterion: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                      placeholder="Ex: Qualite du code, Design, Documentation..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Note (/20)</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.5"
                        value={newEvaluation.score}
                        onChange={(e) => setNewEvaluation(prev => ({ ...prev, score: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                        placeholder="15"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire</label>
                      <input
                        type="text"
                        value={newEvaluation.comment}
                        onChange={(e) => setNewEvaluation(prev => ({ ...prev, comment: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
                        placeholder="Optionnel"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleAddEvaluation}
                    className="w-full px-4 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
                  >
                    Ajouter l evaluation
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Evaluations existantes</h3>
                {project.evaluations && project.evaluations.length > 0 ? (
                  <div className="space-y-3">
                    {project.evaluations.map(evaluation => (
                      <div key={evaluation.id} className="p-4 bg-gray-50 rounded-2xl">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{evaluation.criterion}</p>
                            <p className="text-sm text-gray-500">
                              Par {evaluation.evaluator} - {new Date(evaluation.date).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary-600">{evaluation.score}</p>
                            <p className="text-xs text-gray-500">/20</p>
                          </div>
                        </div>
                        {evaluation.comment && (
                          <p className="text-sm text-gray-600 mt-2 p-2 bg-gray-100 rounded-xl">
                            {evaluation.comment}
                          </p>
                        )}
                      </div>
                    ))}
                    <div className="p-4 bg-gradient-to-r from-primary-500/10 to-violet-500/10 rounded-2xl">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900">Moyenne generale</span>
                        <span className="text-3xl font-bold text-primary-600">
                          {(project.evaluations.reduce((acc, e) => acc + parseFloat(e.score), 0) / project.evaluations.length).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    Aucune evaluation pour ce projet
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const {
    projects,
    promotions,
    addProject,
    updateProject,
    deleteProject,
  } = useAppStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterPromo, setFilterPromo] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const handleSaveProject = (formData) => {
    if (editingProject) {
      updateProject(editingProject.id, formData);
    } else {
      addProject(formData);
    }
    setShowAddModal(false);
    setEditingProject(null);
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowAddModal(true);
    setSelectedProject(null);
  };

  const handleDelete = (projectId) => {
    if (window.confirm('Etes-vous sur de vouloir supprimer ce projet ?')) {
      deleteProject(projectId);
    }
  };

  const filteredProjects = projects.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPromo = filterPromo === 'all' || p.promotionId === filterPromo;
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchType = filterType === 'all' || p.type === filterType;
    return matchSearch && matchPromo && matchStatus && matchType;
  });

  // Calculate stats
  const stats = {
    total: projects.length,
    inProgress: projects.filter(p => p.status === 'in_progress').length,
    completed: projects.filter(p => p.status === 'completed').length,
    avgProgress: projects.length > 0
      ? Math.round(projects.reduce((acc, p) => {
          const progress = p.milestones && p.milestones.length > 0
            ? (p.milestones.filter(m => m.completed).length / p.milestones.length) * 100
            : 0;
          return acc + progress;
        }, 0) / projects.length)
      : 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projets Etudiants</h1>
          <p className="text-gray-500">{projects.length} projet{projects.length > 1 ? 's' : ''} au total</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors flex items-center gap-2"
        >
          <Plus size={18} strokeWidth={1.75} />
          Nouveau projet
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="p-6 bg-gray-50 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <Target size={20} strokeWidth={1.75} className="text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Projets totaux</p>
            </div>
          </div>
        </div>
        <div className="p-6 bg-gray-50 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
              <Clock size={20} strokeWidth={1.75} className="text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.inProgress}</p>
              <p className="text-sm text-gray-500">En cours</p>
            </div>
          </div>
        </div>
        <div className="p-6 bg-gray-50 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
              <p className="text-sm text-gray-500">Termines</p>
            </div>
          </div>
        </div>
        <div className="p-6 bg-gray-50 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
              <Award size={20} strokeWidth={1.75} className="text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.avgProgress}%</p>
              <p className="text-sm text-gray-500">Progression moy.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-2xl p-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[250px] relative">
            <Search size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un projet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
            />
          </div>
          <select
            value={filterPromo}
            onChange={(e) => setFilterPromo(e.target.value)}
            className="px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
          >
            <option value="all">Toutes les promotions</option>
            {promotions.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
          >
            <option value="all">Tous les types</option>
            {PROJECT_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 bg-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
          >
            <option value="all">Tous les statuts</option>
            {Object.entries(PROJECT_STATUSES).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-500">
        {filteredProjects.length} resultat{filteredProjects.length > 1 ? 's' : ''} trouve{filteredProjects.length > 1 ? 's' : ''}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProjects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            onClick={setSelectedProject}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
        {filteredProjects.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            Aucun projet trouve
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <AddEditProjectModal
          project={editingProject}
          onClose={() => {
            setShowAddModal(false);
            setEditingProject(null);
          }}
          onSave={handleSaveProject}
        />
      )}

      {/* Detail Modal */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onEdit={() => handleEdit(selectedProject)}
        />
      )}
    </div>
  );
}
