import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserCog, User, Briefcase, BookOpen } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  Textarea,
  ChipInput,
} from '../../../components/ui';

const CONTRACT_TYPES = [
  { value: 'vacation', label: 'Vacation' },
  { value: 'cdi', label: 'CDI' },
  { value: 'cdd', label: 'CDD' },
  { value: 'freelance', label: 'Freelance' },
];

const AVAILABILITY_OPTIONS = [
  { value: 'available', label: 'Disponible' },
  { value: 'busy', label: 'Occupé' },
  { value: 'unavailable', label: 'Indisponible' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Actif' },
  { value: 'inactive', label: 'Inactif' },
];

export default function TeacherForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { teachers, fetchTeachers, getTeacherById, addTeacher, updateTeacher } = useApiStore();

  const isEdit = Boolean(id);

  // Fetch teachers if store is empty (direct navigation to edit URL)
  useEffect(() => {
    if (isEdit && teachers.length === 0) {
      fetchTeachers();
    }
  }, [isEdit, teachers.length, fetchTeachers]);

  const existingTeacher = isEdit ? getTeacherById(id) : null;

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    contractType: 'vacation',
    availability: 'available',
    status: 'active',
    hourlyRate: '',
    specialties: [],
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (existingTeacher) {
      setFormData({
        firstName: existingTeacher.firstName || '',
        lastName: existingTeacher.lastName || '',
        email: existingTeacher.email || '',
        phone: existingTeacher.phone || '',
        contractType: existingTeacher.contractType || 'vacation',
        availability: existingTeacher.availability || 'available',
        status: existingTeacher.status || 'active',
        hourlyRate: existingTeacher.hourlyRate || '',
        specialties: existingTeacher.specialties || [],
        notes: existingTeacher.notes || '',
      });
    }
  }, [existingTeacher]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'Le prénom est requis';
    if (!formData.lastName.trim()) newErrors.lastName = 'Le nom est requis';
    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "L'email n'est pas valide";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const teacherData = {
        ...formData,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        hourlyRate: formData.hourlyRate ? Number(formData.hourlyRate) : 0,
        notes: formData.notes.trim(),
      };

      if (isEdit) {
        await updateTeacher(id, teacherData);
      } else {
        await addTeacher(teacherData);
      }

      navigate('/teachers');
    } catch (error) {
      console.error('Error saving teacher:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Informations personnelles',
      icon: User,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Prénom" required error={errors.firstName}>
              <Input
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Jean"
              />
            </FormField>
            <FormField label="Nom" required error={errors.lastName}>
              <Input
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
                placeholder="jean.dupont@example.com"
              />
            </FormField>
            <FormField label="Téléphone">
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
      title: 'Contrat et disponibilité',
      icon: Briefcase,
      content: (
        <>
          <FormRow cols={3}>
            <FormField label="Type de contrat">
              <Select
                value={formData.contractType}
                onChange={(e) => handleChange('contractType', e.target.value)}
              >
                {CONTRACT_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Disponibilité">
              <Select
                value={formData.availability}
                onChange={(e) => handleChange('availability', e.target.value)}
              >
                {AVAILABILITY_OPTIONS.map(a => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Statut">
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </Select>
            </FormField>
          </FormRow>
          <FormRow cols={2}>
            <FormField label="Taux horaire (FCFA)">
              <Input
                type="number"
                min="0"
                step="500"
                value={formData.hourlyRate}
                onChange={(e) => handleChange('hourlyRate', e.target.value)}
                placeholder="Ex: 15000"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Spécialités',
      icon: BookOpen,
      content: (
        <>
          <FormField label="Spécialités" hint="Appuyez sur Entrée pour ajouter">
            <ChipInput
              value={formData.specialties}
              onChange={(values) => handleChange('specialties', values)}
              placeholder="Ex: Intelligence Artificielle, Réseaux..."
            />
          </FormField>
          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(val) => handleChange('notes', val)}
              rows={3}
              placeholder="Notes additionnelles sur l'enseignant..."
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <FormPage
      title={isEdit ? "Modifier l'enseignant" : 'Nouvel enseignant'}
      subtitle={isEdit ? `${formData.firstName} ${formData.lastName}` : 'Ajouter un enseignant au répertoire'}
      icon={UserCog}
      backPath="/teachers"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : "Ajouter l'enseignant"}
      submitting={submitting}
      sections={sections}
    />
  );
}
