import React, { useState } from 'react';
import {
  Plus, Eye, Edit2, Trash2, X,
  Users, Calendar, Code, GitBranch, Target, Award, Clock,
  CheckCircle, ExternalLink
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { Modal } from '../components/ui/Modal';
import { Button, IconButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { StatCard } from '../components/ui/StatCard';
import { Tabs, Tab } from '../components/ui/Tabs';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField, Input, SearchInput, Select, Textarea } from '../components/ui/Form';

// Project status configurations
const PROJECT_STATUSES = {
  planning: { label: 'Planification', variant: 'info', icon: Target },
  in_progress: { label: 'En cours', variant: 'warning', icon: Clock },
  review: { label: 'En revision', variant: 'purple', icon: Eye },
  completed: { label: 'Termine', variant: 'success', icon: CheckCircle },
  archived: { label: 'Archive', variant: 'default', icon: Award },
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
    <Badge variant={config.variant} dot>
      <Icon size={14} strokeWidth={1.5} className="mr-1" />
      {config.label}
    </Badge>
  );
}

function ProjectCard({ project, onClick, onEdit, onDelete }) {
  const { students } = useAppStore();
  const projectStudents = students.filter(s => project.students?.includes(s.id));
  const progress = project.milestones && project.milestones.length > 0
    ? Math.round((project.milestones.filter(m => m.completed).length / project.milestones.length) * 100)
    : 0;

  return (
    <div className="py-4 border-b border-gray-100 last:border-b-0">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-medium text-gray-900 mb-1">{project.name}</h3>
          <p className="text-sm text-gray-500 line-clamp-2">{project.description}</p>
        </div>
        <div className="flex items-center gap-1 ml-3">
          <IconButton icon={Eye} onClick={() => onClick(project)} />
          <IconButton icon={Edit2} onClick={() => onEdit(project)} />
          <IconButton icon={Trash2} variant="danger-ghost" onClick={() => onDelete(project.id)} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <StatusBadge status={project.status} />
          <Badge variant="purple">
            {PROJECT_TYPES.find(t => t.value === project.type)?.label}
          </Badge>
        </div>

        {project.technologies && project.technologies.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Code size={14} strokeWidth={1.5} className="text-gray-400" />
            {project.technologies.slice(0, 3).map(tech => (
              <span key={tech} className="text-xs text-gray-500">
                {tech}
              </span>
            ))}
            {project.technologies.length > 3 && (
              <span className="text-xs text-gray-400">+{project.technologies.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-500">
            <Users size={14} strokeWidth={1.5} />
            <span>{projectStudents.length} membre{projectStudents.length > 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500">
            <Calendar size={14} strokeWidth={1.5} />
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
            <GitBranch size={14} strokeWidth={1.5} />
            <span>Repository</span>
            <ExternalLink size={12} strokeWidth={1.5} />
          </a>
        )}

        {/* Progress bar */}
        {project.milestones && project.milestones.length > 0 && (
          <ProgressBar value={progress} showLabel label="Progression" size="sm" />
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
    <Modal
      isOpen={true}
      onClose={onClose}
      title={project ? 'Modifier le projet' : 'Nouveau projet'}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            {project ? 'Enregistrer' : 'Creer le projet'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Informations generales</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Nom du projet" required className="col-span-2">
              <Input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Mon super projet"
              />
            </FormField>
            <FormField label="Description" required className="col-span-2">
              <Textarea
                required
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
                placeholder="Description detaillee du projet..."
              />
            </FormField>
            <FormField label="Type" required>
              <Select
                required
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
              >
                {PROJECT_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Promotion" required>
              <Select
                required
                value={formData.promotionId}
                onChange={(e) => handleChange('promotionId', e.target.value)}
              >
                <option value="">Selectionner une promotion</option>
                {promotions.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Date de debut" required>
              <Input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
              />
            </FormField>
            <FormField label="Date de fin" required>
              <Input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
              />
            </FormField>
            <FormField label="Statut">
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {Object.entries(PROJECT_STATUSES).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Nom de l equipe (optionnel)">
              <Input
                type="text"
                value={formData.team}
                onChange={(e) => handleChange('team', e.target.value)}
                placeholder="Team Alpha"
              />
            </FormField>
            <FormField label="Repository Git (URL)" className="col-span-2">
              <Input
                type="url"
                value={formData.repository}
                onChange={(e) => handleChange('repository', e.target.value)}
                placeholder="https://github.com/username/project"
              />
            </FormField>
          </div>
        </div>

        {/* Technologies */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Technologies utilisees</h3>
          <div className="flex gap-2 mb-3">
            <Select
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value)}
            >
              <option value="">Selectionner une technologie</option>
              {TECH_STACK.map(tech => (
                <option key={tech} value={tech}>{tech}</option>
              ))}
            </Select>
            <button
              type="button"
              onClick={addTechnology}
              className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg"
            >
              Ajouter
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.technologies.map(tech => (
              <span
                key={tech}
                className="px-2 py-1 text-xs text-primary-600 flex items-center gap-1"
              >
                {tech}
                <button
                  type="button"
                  onClick={() => removeTechnology(tech)}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Student Assignment */}
        {formData.promotionId && (
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Etudiants assignes ({formData.students.length})
            </h3>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {filteredStudents.map(student => (
                <label
                  key={student.id}
                  className="flex items-center gap-2 py-2 border-b border-gray-100 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.students.includes(student.id)}
                    onChange={() => toggleStudent(student.id)}
                    className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-0 focus:ring-offset-0"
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
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-900">Jalons du projet</h3>
            <button
              type="button"
              onClick={addMilestone}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              + Ajouter un jalon
            </button>
          </div>
          <div className="space-y-2">
            {formData.milestones.map((milestone, index) => (
              <div key={index} className="flex items-center gap-2 py-3 border-b border-gray-100">
                <input
                  type="checkbox"
                  checked={milestone.completed}
                  onChange={(e) => updateMilestone(index, 'completed', e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-0 focus:ring-offset-0"
                />
                <Input
                  type="text"
                  value={milestone.title}
                  onChange={(e) => updateMilestone(index, 'title', e.target.value)}
                  placeholder="Titre du jalon"
                  className="flex-1"
                />
                <Input
                  type="date"
                  value={milestone.date}
                  onChange={(e) => updateMilestone(index, 'date', e.target.value)}
                  className="w-auto"
                />
                <IconButton icon={Trash2} variant="danger-ghost" onClick={() => removeMilestone(index)} />
              </div>
            ))}
            {formData.milestones.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                Aucun jalon defini. Cliquez sur "Ajouter un jalon" pour commencer.
              </p>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}

function ProjectDetailModal({ project, onClose, onEdit }) {
  const { students, addProjectEvaluation, updateProjectMilestone } = useAppStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [newEvaluation, setNewEvaluation] = useState({ criterion: '', score: '', comment: '' });

  const projectStudents = students.filter(s => project.students?.includes(s.id));
  const progress = project.milestones
    ? Math.round((project.milestones.filter(m => m.completed).length / project.milestones.length) * 100)
    : 0;

  const handleAddEvaluation = () => {
    if (newEvaluation.criterion && newEvaluation.score) {
      addProjectEvaluation(project.id, {
        ...newEvaluation,
        evaluator: 'Current User',
        date: new Date().toISOString().split('T')[0],
      });
      setNewEvaluation({ criterion: '', score: '', comment: '' });
    }
  };

  const toggleMilestone = (index) => {
    const milestone = project.milestones[index];
    updateProjectMilestone(project.id, index, { completed: !milestone.completed });
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={project.name}
      subtitle={project.description}
      size="full"
      footer={
        <Button variant="primary" icon={Edit2} onClick={onEdit}>
          Modifier
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Status badges */}
        <div className="flex items-center gap-2">
          <StatusBadge status={project.status} />
          <Badge variant="purple">
            {PROJECT_TYPES.find(t => t.value === project.type)?.label}
          </Badge>
          {project.team && (
            <Badge variant="info">{project.team}</Badge>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="overview" icon={Eye}>Vue d'ensemble</Tab>
          <Tab value="team" icon={Users}>Equipe</Tab>
          <Tab value="milestones" icon={Target}>Jalons</Tab>
          <Tab value="evaluations" icon={Award}>Evaluations</Tab>
        </Tabs>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Stats row */}
            <div className="flex gap-8">
              <StatCard
                icon={Calendar}
                label="Periode"
                value={`${new Date(project.startDate).toLocaleDateString('fr-FR')} - ${new Date(project.endDate).toLocaleDateString('fr-FR')}`}
                color="blue"
              />
              <StatCard
                icon={Users}
                label="Equipe"
                value={`${projectStudents.length} membre${projectStudents.length > 1 ? 's' : ''}`}
                color="green"
              />
              <StatCard
                icon={Target}
                label="Progression"
                value={`${progress}%`}
                color="purple"
              />
            </div>

            {/* Technologies */}
            {project.technologies && project.technologies.length > 0 && (
              <div className="py-4 border-b border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <Code size={14} strokeWidth={1.5} />
                  Technologies utilisees
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map(tech => (
                    <span key={tech} className="text-xs text-gray-500">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Repository */}
            {project.repository && (
              <div className="py-4 border-b border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <GitBranch size={14} strokeWidth={1.5} />
                  Repository Git
                </h3>
                <a
                  href={project.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                >
                  {project.repository}
                  <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              </div>
            )}
          </div>
        )}

        {activeTab === 'team' && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-900">Membres de l equipe ({projectStudents.length})</h3>
            {projectStudents.map(student => (
              <div key={student.id} className="flex items-center gap-4 py-4 border-b border-gray-100">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white text-sm font-medium">
                  {student.firstName[0]}{student.lastName[0]}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                  <p className="text-sm text-gray-500">{student.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-primary-600">{student.gpa.toFixed(2)}</p>
                  <p className="text-xs text-gray-400">GPA</p>
                </div>
              </div>
            ))}
            {projectStudents.length === 0 && (
              <EmptyState
                icon={Users}
                title="Aucun etudiant assigne"
                description="Aucun etudiant n'est assigne a ce projet"
              />
            )}
          </div>
        )}

        {activeTab === 'milestones' && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-900">Jalons du projet</h3>
            {project.milestones && project.milestones.length > 0 ? (
              project.milestones.map((milestone, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 py-4 border-b border-gray-100"
                >
                  <button
                    onClick={() => toggleMilestone(index)}
                    className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                      milestone.completed
                        ? 'bg-emerald-500'
                        : 'border border-gray-300 hover:border-primary-500'
                    }`}
                  >
                    {milestone.completed && <CheckCircle size={14} strokeWidth={1.5} className="text-white" />}
                  </button>
                  <div className="flex-1">
                    <p className={`font-medium ${milestone.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                      {milestone.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(milestone.date).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  {milestone.completed && (
                    <Badge variant="success" dot>Complete</Badge>
                  )}
                </div>
              ))
            ) : (
              <EmptyState
                icon={Target}
                title="Aucun jalon"
                description="Aucun jalon defini pour ce projet"
              />
            )}
          </div>
        )}

        {activeTab === 'evaluations' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Ajouter une evaluation</h3>
              <div className="space-y-3">
                <FormField label="Critere">
                  <Input
                    type="text"
                    value={newEvaluation.criterion}
                    onChange={(e) => setNewEvaluation(prev => ({ ...prev, criterion: e.target.value }))}
                    placeholder="Ex: Qualite du code, Design, Documentation..."
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Note (/20)">
                    <Input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={newEvaluation.score}
                      onChange={(e) => setNewEvaluation(prev => ({ ...prev, score: e.target.value }))}
                      placeholder="15"
                      className="w-auto"
                    />
                  </FormField>
                  <FormField label="Commentaire">
                    <Input
                      type="text"
                      value={newEvaluation.comment}
                      onChange={(e) => setNewEvaluation(prev => ({ ...prev, comment: e.target.value }))}
                      placeholder="Optionnel"
                    />
                  </FormField>
                </div>
                <button
                  type="button"
                  onClick={handleAddEvaluation}
                  className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg"
                >
                  Ajouter l evaluation
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Evaluations existantes</h3>
              {project.evaluations && project.evaluations.length > 0 ? (
                <div className="space-y-2">
                  {project.evaluations.map(evaluation => (
                    <div key={evaluation.id} className="py-4 border-b border-gray-100">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{evaluation.criterion}</p>
                          <p className="text-sm text-gray-500">
                            Par {evaluation.evaluator} - {new Date(evaluation.date).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-semibold text-primary-600">{evaluation.score}</p>
                          <p className="text-xs text-gray-400">/20</p>
                        </div>
                      </div>
                      {evaluation.comment && (
                        <p className="text-sm text-gray-600 mt-2">
                          {evaluation.comment}
                        </p>
                      )}
                    </div>
                  ))}
                  <div className="py-4 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">Moyenne generale</span>
                      <span className="text-2xl font-semibold text-primary-600">
                        {(project.evaluations.reduce((acc, e) => acc + parseFloat(e.score), 0) / project.evaluations.length).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={Award}
                  title="Aucune evaluation"
                  description="Aucune evaluation pour ce projet"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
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
      <PageHeader
        title="Projets Etudiants"
        subtitle={`${projects.length} projet${projects.length > 1 ? 's' : ''} au total`}
        actions={
          <Button variant="primary-solid" icon={Plus} onClick={() => setShowAddModal(true)}>
            Nouveau projet
          </Button>
        }
      />

      {/* Stats */}
      <div className="flex gap-8">
        <StatCard icon={Target} label="Total" value={stats.total} color="blue" />
        <StatCard icon={Clock} label="En cours" value={stats.inProgress} color="orange" />
        <StatCard icon={CheckCircle} label="Termines" value={stats.completed} color="green" />
        <StatCard icon={Award} label="Progression moy." value={`${stats.avgProgress}%`} color="purple" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher un projet..."
          className="flex-1 min-w-[250px]"
        />
        <Select
          value={filterPromo}
          onChange={(e) => setFilterPromo(e.target.value)}
        >
          <option value="all">Toutes les promotions</option>
          {promotions.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </Select>
        <Select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">Tous les types</option>
          {PROJECT_TYPES.map(type => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </Select>
        <Select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">Tous les statuts</option>
          {Object.entries(PROJECT_STATUSES).map(([key, config]) => (
            <option key={key} value={key}>{config.label}</option>
          ))}
        </Select>
      </div>

      {/* Results count */}
      <div className="text-xs text-gray-400">
        {filteredProjects.length} resultat{filteredProjects.length > 1 ? 's' : ''} trouve{filteredProjects.length > 1 ? 's' : ''}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProjects.map(project => (
          <div key={project.id} className="border border-gray-100 rounded-lg px-4">
            <ProjectCard
              project={project}
              onClick={setSelectedProject}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        ))}
        {filteredProjects.length === 0 && (
          <div className="col-span-full">
            <EmptyState
              icon={Target}
              title="Aucun projet trouve"
              description="Aucun projet ne correspond a vos criteres de recherche"
              action={() => setShowAddModal(true)}
              actionLabel="Creer un projet"
              actionIcon={Plus}
            />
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
