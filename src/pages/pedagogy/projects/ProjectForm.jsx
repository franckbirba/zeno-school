import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Target, Info, Users, GitBranch, Plus, X } from 'lucide-react';
import { useAppStore } from '../../../store/appStore';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Stack,
  Inline,
  Input,
  Select,
  Textarea,
  Badge,
  IconButton,
  DateInput,
} from '../../../components/ui';

const PROJECT_TYPES = [
  { value: 'individual', label: 'Individuel' },
  { value: 'team', label: 'Equipe' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'thesis', label: 'Memoire' },
  { value: 'internship', label: 'Stage' },
];

const PROJECT_STATUS = [
  { value: 'planning', label: 'Planification' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'review', label: 'En revision' },
  { value: 'completed', label: 'Termine' },
  { value: 'archived', label: 'Archive' },
];

/**
 * ProjectForm - Create/Edit student project form page
 */
export default function ProjectForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects, addProject, updateProject, getProjectById } = useAppStore();
  const { promotions, students, fetchPromotions, fetchStudents } = useApiStore();

  const isEdit = Boolean(id);
  const existingProject = isEdit ? getProjectById(id) : null;

  const [formData, setFormData] = useState({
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
  });

  const [newTechnology, setNewTechnology] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Load dependencies
  useEffect(() => {
    fetchPromotions();
    fetchStudents();
  }, [fetchPromotions, fetchStudents]);

  // Load existing project data in edit mode
  useEffect(() => {
    if (existingProject) {
      setFormData({
        name: existingProject.name || '',
        description: existingProject.description || '',
        type: existingProject.type || 'team',
        promotionId: existingProject.promotionId || '',
        students: existingProject.students || [],
        team: existingProject.team || '',
        repository: existingProject.repository || '',
        startDate: existingProject.startDate || '',
        endDate: existingProject.endDate || '',
        technologies: existingProject.technologies || [],
        status: existingProject.status || 'planning',
      });
    }
  }, [existingProject]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const addTechnology = () => {
    if (newTechnology.trim() && !formData.technologies.includes(newTechnology.trim())) {
      setFormData(prev => ({
        ...prev,
        technologies: [...prev.technologies, newTechnology.trim()]
      }));
      setNewTechnology('');
    }
  };

  const removeTechnology = (tech) => {
    setFormData(prev => ({
      ...prev,
      technologies: prev.technologies.filter(t => t !== tech)
    }));
  };

  const addStudent = (studentId) => {
    if (studentId && !formData.students.includes(studentId)) {
      setFormData(prev => ({
        ...prev,
        students: [...prev.students, studentId]
      }));
    }
  };

  const removeStudent = (studentId) => {
    setFormData(prev => ({
      ...prev,
      students: prev.students.filter(id => id !== studentId)
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom du projet est requis';
    }
    if (!formData.promotionId) {
      newErrors.promotionId = 'La promotion est requise';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);

    try {
      const projectData = {
        ...formData,
        name: formData.name.trim(),
        description: formData.description.trim(),
        team: formData.team.trim(),
        repository: formData.repository.trim(),
      };

      if (isEdit) {
        updateProject(id, projectData);
      } else {
        addProject(projectData);
      }

      navigate('/projects');
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  // Get student name by ID
  const getStudentName = (studentId) => {
    const student = students.find(s => (s._id || s.id) === studentId);
    return student ? `${student.firstName} ${student.lastName}` : studentId;
  };

  // Get available students from the selected promotion
  const availableStudents = students.filter(s => {
    const studentPromoId = String(s.promotionId);
    const selectedPromoId = String(formData.promotionId);
    return studentPromoId === selectedPromoId && !formData.students.includes(s._id || s.id);
  });

  const sections = [
    {
      title: 'Informations du projet',
      icon: Info,
      content: (
        <>
          <FormField label="Nom du projet" required error={errors.name}>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Ex: Application de gestion de taches"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Decrivez le projet, ses objectifs..."
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Type de projet" required>
              <Select
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
              >
                {PROJECT_TYPES.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Statut" required>
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {PROJECT_STATUS.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Promotion" required error={errors.promotionId}>
              <Select
                value={formData.promotionId}
                onChange={(e) => handleChange('promotionId', e.target.value)}
              >
                <option value="">Selectionner une promotion</option>
                {promotions.map(promo => (
                  <option key={promo._id || promo.id} value={promo._id || promo.id}>
                    {promo.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Nom de l'equipe">
              <Input
                type="text"
                value={formData.team}
                onChange={(e) => handleChange('team', e.target.value)}
                placeholder="Ex: Team Alpha"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Date de debut">
              <DateInput
                value={formData.startDate}
                onChange={(value) => handleChange('startDate', value)}
              />
            </FormField>
            <FormField label="Date de fin">
              <DateInput
                value={formData.endDate}
                onChange={(value) => handleChange('endDate', value)}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Membres du projet',
      icon: Users,
      content: (
        <>
          <FormField label="Ajouter des membres">
            <Stack gap={2}>
              <Inline gap={2}>
                <Select
                  className="flex-1"
                  onChange={(e) => {
                    if (e.target.value) {
                      addStudent(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  disabled={!formData.promotionId}
                >
                  <option value="">
                    {formData.promotionId
                      ? 'Selectionner un etudiant...'
                      : 'Selectionnez d\'abord une promotion'}
                  </option>
                  {availableStudents.map(student => (
                    <option key={student._id || student.id} value={student._id || student.id}>
                      {student.firstName} {student.lastName}
                    </option>
                  ))}
                </Select>
              </Inline>
              {formData.students.length > 0 && (
                <Inline gap={2} className="flex-wrap">
                  {formData.students.map((studentId) => (
                    <Badge key={studentId} variant="info" className="inline-flex items-center gap-1">
                      {getStudentName(studentId)}
                      <button
                        type="button"
                        onClick={() => removeStudent(studentId)}
                        className="ml-1 hover:text-primary-800"
                      >
                        <X size={12} strokeWidth={1.5} />
                      </button>
                    </Badge>
                  ))}
                </Inline>
              )}
              {formData.students.length === 0 && (
                <p className="text-sm text-[var(--text-secondary)]">
                  Aucun membre ajoute
                </p>
              )}
            </Stack>
          </FormField>
        </>
      ),
    },
    {
      title: 'Technologies et depot',
      icon: GitBranch,
      content: (
        <>
          <FormField label="Depot Git">
            <Input
              type="url"
              value={formData.repository}
              onChange={(e) => handleChange('repository', e.target.value)}
              placeholder="https://github.com/..."
            />
          </FormField>

          <FormField label="Technologies utilisees">
            <Stack gap={2}>
              <Inline gap={2}>
                <Input
                  type="text"
                  value={newTechnology}
                  onChange={(e) => setNewTechnology(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTechnology())}
                  placeholder="Ex: React, Node.js, Python..."
                  className="flex-1"
                />
                <IconButton icon={Plus} onClick={addTechnology} variant="secondary" />
              </Inline>
              {formData.technologies.length > 0 && (
                <Inline gap={2} className="flex-wrap">
                  {formData.technologies.map((tech, i) => (
                    <Badge key={i} variant="purple" className="inline-flex items-center gap-1">
                      {tech}
                      <button
                        type="button"
                        onClick={() => removeTechnology(tech)}
                        className="ml-1 hover:text-primary-800"
                      >
                        <X size={12} strokeWidth={1.5} />
                      </button>
                    </Badge>
                  ))}
                </Inline>
              )}
              {formData.technologies.length === 0 && (
                <p className="text-sm text-[var(--text-secondary)]">
                  Aucune technologie ajoutee
                </p>
              )}
            </Stack>
          </FormField>
        </>
      ),
    },
  ];

  return (
    <FormPage
      title={isEdit ? 'Modifier le projet' : 'Nouveau projet'}
      subtitle={isEdit ? formData.name : 'Creer un nouveau projet etudiant'}
      icon={Target}
      backPath="/projects"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Creer le projet'}
      submitting={submitting}
      sections={sections}
    />
  );
}
