import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserCheck, User, BookOpen, Plus, X } from 'lucide-react';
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
  ChipInput,
  SearchableSelect,
} from '../../../components/ui';

const ROLES = [
  { value: 'coordinator', label: 'Coordinateur' },
  { value: 'teacher', label: 'Enseignant' },
  { value: 'tutor', label: 'Tuteur' },
  { value: 'supervisor', label: 'Superviseur' },
  { value: 'counselor', label: 'Conseiller pedagogique' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Actif' },
  { value: 'inactive', label: 'Inactif' },
];

/**
 * PedagogicalTeamForm - Create/Edit pedagogical team member form page
 */
export default function PedagogicalTeamForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    pedagogicalTeam,
    addPedago,
    updatePedago,
    getPedagoById
  } = useAppStore();

  // Get modules from apiStore (where they're actually loaded)
  const { modules, fetchModules } = useApiStore();

  const isEdit = Boolean(id);
  const existingMember = isEdit ? getPedagoById(id) : null;

  // Load modules if not already loaded
  useEffect(() => {
    if (modules.length === 0) {
      fetchModules();
    }
  }, [modules.length, fetchModules]);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'teacher',
    specializations: [],
    status: 'active',
    moduleIds: [],
    bio: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Load existing member data in edit mode
  useEffect(() => {
    if (existingMember) {
      // Handle specializations - could be array or comma-separated string
      let specs = existingMember.specializations || existingMember.specialization || [];
      if (typeof specs === 'string') {
        specs = specs ? specs.split(',').map(s => s.trim()).filter(Boolean) : [];
      }

      setFormData({
        firstName: existingMember.firstName || '',
        lastName: existingMember.lastName || '',
        email: existingMember.email || '',
        phone: existingMember.phone || '',
        role: existingMember.role || 'teacher',
        specializations: specs,
        status: existingMember.status || 'active',
        moduleIds: existingMember.moduleIds || [],
        bio: existingMember.bio || '',
      });
    }
  }, [existingMember]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when field is modified
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const addModule = (moduleId) => {
    if (moduleId && !formData.moduleIds.includes(moduleId)) {
      setFormData(prev => ({
        ...prev,
        moduleIds: [...prev.moduleIds, moduleId]
      }));
    }
  };

  const removeModule = (moduleId) => {
    setFormData(prev => ({
      ...prev,
      moduleIds: prev.moduleIds.filter(id => id !== moduleId)
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prenom est requis';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'L\'email n\'est pas valide';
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
      const memberData = {
        ...formData,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        specializations: formData.specializations,
        // Keep backward compatibility with single specialization field
        specialization: formData.specializations.join(', '),
        bio: formData.bio.trim(),
      };

      if (isEdit) {
        updatePedago(id, memberData);
      } else {
        addPedago(memberData);
      }

      navigate('/pedagogical-team');
    } catch (error) {
      console.error('Error saving team member:', error);
      alert('Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  // Get module name by ID
  const getModuleName = (moduleId) => {
    const module = modules.find(m => (m._id || m.id) === moduleId);
    return module ? module.name : moduleId;
  };

  // Get available modules (not already selected)
  const availableModules = modules.filter(
    m => !formData.moduleIds.includes(m._id || m.id)
  );

  const sections = [
    {
      title: 'Informations personnelles',
      icon: User,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Prenom" required error={errors.firstName}>
              <Input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Jean"
              />
            </FormField>
            <FormField label="Nom" required error={errors.lastName}>
              <Input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Dupont"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Email" required error={errors.email}>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="jean.dupont@epitech.eu"
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+225 07 00 00 00 00"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Role et competences',
      icon: UserCheck,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Role" required>
              <Select
                value={formData.role}
                onChange={(e) => handleChange('role', e.target.value)}
              >
                {ROLES.map(role => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Statut" required>
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {STATUS_OPTIONS.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </FormRow>

          <FormField label="Specialisations" hint="Appuyez sur Entree pour ajouter">
            <ChipInput
              value={formData.specializations}
              onChange={(values) => handleChange('specializations', values)}
              placeholder="Ex: Intelligence Artificielle, Web Development..."
            />
          </FormField>

          <FormField label="Bio">
            <Textarea
              value={formData.bio}
              onChange={(value) => handleChange('bio', value)}
              rows={3}
              placeholder="Parcours professionnel, competences cles..."
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Modules assignes',
      icon: BookOpen,
      content: (
        <>
          <FormField label="Assigner des modules">
            <Stack gap={2}>
              <SearchableSelect
                value=""
                onChange={(moduleId) => {
                  if (moduleId) {
                    addModule(moduleId);
                  }
                }}
                options={availableModules.map(m => ({
                  value: m._id || m.id,
                  label: m.code ? `${m.code} - ${m.name}` : m.name,
                }))}
                placeholder="Rechercher un module..."
                searchPlaceholder="Tapez pour rechercher..."
                maxDisplayed={5}
              />
              {formData.moduleIds.length > 0 && (
                <Inline gap={2} className="flex-wrap">
                  {formData.moduleIds.map((moduleId) => (
                    <Badge key={moduleId} variant="info" className="inline-flex items-center gap-1">
                      {getModuleName(moduleId)}
                      <button
                        type="button"
                        onClick={() => removeModule(moduleId)}
                        className="ml-1 hover:text-primary-800"
                      >
                        <X size={12} strokeWidth={1.5} />
                      </button>
                    </Badge>
                  ))}
                </Inline>
              )}
              {formData.moduleIds.length === 0 && (
                <p className="text-sm text-[var(--text-secondary)]">
                  Aucun module assigne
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
      title={isEdit ? 'Modifier le membre' : 'Nouveau membre'}
      subtitle={isEdit ? `${formData.firstName} ${formData.lastName}` : 'Ajouter un membre a l\'equipe pedagogique'}
      icon={UserCheck}
      backPath="/pedagogical-team"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Ajouter le membre'}
      submitting={submitting}
      sections={sections}
    />
  );
}
