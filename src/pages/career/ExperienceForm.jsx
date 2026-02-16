import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  Textarea,
  Checkbox,
  SkillsChipInput,
  ChipInput,
  Toast,
  useToast,
} from '../../components/ui';

const CONTRACT_TYPES = [
  { value: 'CDI', label: 'CDI' },
  { value: 'CDD', label: 'CDD' },
  { value: 'Stage', label: 'Stage' },
  { value: 'Alternance', label: 'Alternance' },
  { value: 'Freelance', label: 'Freelance' },
  { value: 'Interim', label: 'Interim' },
  { value: 'Autre', label: 'Autre' },
];

/**
 * ExperienceForm - Create/Edit professional experience for an alumni
 */
export default function ExperienceForm() {
  const { alumniId, experienceId } = useParams();
  const navigate = useNavigate();
  const {
    alumni: alumniList,
    fetchAlumni,
    getAlumniById,
    addAlumniExperience,
    updateAlumniExperience,
  } = useApiStore();

  // Fetch alumni on mount if not loaded
  useEffect(() => {
    if (alumniList.length === 0) {
      fetchAlumni().catch(console.error);
    }
  }, [fetchAlumni, alumniList.length]);

  const alumni = getAlumniById(alumniId);
  const experiences = alumni?.experiences || [];
  const isEdit = Boolean(experienceId);
  const existingExperience = isEdit
    ? experiences.find(e => (e.id || e._id) === experienceId)
    : null;

  const [formData, setFormData] = useState({
    position: '',
    company: '',
    contractType: 'CDI',
    sector: 'Tech / Startups',
    location: '',
    country: alumni?.country || 'CI',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
    skills: [],
  });

  const [submitting, setSubmitting] = useState(false);
  const { toastProps, showToast } = useToast();

  // Load existing experience data in edit mode
  useEffect(() => {
    if (existingExperience) {
      setFormData({
        position: existingExperience.position || '',
        company: existingExperience.company || '',
        contractType: existingExperience.contractType || 'CDI',
        sector: existingExperience.sector || 'Tech / Startups',
        location: existingExperience.location || '',
        country: existingExperience.country || alumni?.country || 'CI',
        startDate: existingExperience.startDate || '',
        endDate: existingExperience.endDate || '',
        isCurrent: existingExperience.isCurrent || false,
        description: existingExperience.description || '',
        skills: Array.isArray(existingExperience.skills)
          ? existingExperience.skills
          : existingExperience.skills
            ? existingExperience.skills.split(',').map(s => s.trim()).filter(Boolean)
            : [],
      });
    }
  }, [existingExperience, alumni]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // If marking as current, clear end date
    if (field === 'isCurrent' && value) {
      setFormData(prev => ({ ...prev, endDate: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isEdit) {
        await updateAlumniExperience(alumniId, experienceId, formData);
      } else {
        await addAlumniExperience(alumniId, formData);
      }

      navigate(`/alumni/${alumniId}`);
    } catch (error) {
      console.error('Error saving experience:', error);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // If alumni not found
  if (!alumni) {
    navigate('/alumni');
    return null;
  }

  const sections = [
    {
      title: 'Poste et entreprise',
      icon: Briefcase,
      content: (
        <>
          <FormField label="Intitule du poste" required>
            <ChipInput
              dataType="jobTitle"
              singleValue
              value={formData.position}
              onChange={(val) => handleChange('position', val)}
              placeholder="Rechercher ou creer un titre..."
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Entreprise" required>
              <ChipInput
                dataType="company"
                singleValue
                value={formData.company}
                onChange={(val) => handleChange('company', val)}
                placeholder="Rechercher ou creer..."
                metadata={{ sector: formData.sector }}
              />
            </FormField>
            <FormField label="Type de contrat" required>
              <Select
                required
                value={formData.contractType}
                onChange={(val) => handleChange('contractType', val)}
                options={CONTRACT_TYPES}
              />
            </FormField>
          </FormRow>

          <FormField label="Secteur d'activite">
            <ChipInput
              dataType="sector"
              singleValue
              value={formData.sector}
              onChange={(val) => handleChange('sector', val)}
              placeholder="Rechercher un secteur..."
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Ville">
              <ChipInput
                dataType="city"
                singleValue
                value={formData.location}
                onChange={(val) => handleChange('location', val)}
                placeholder="Rechercher une ville..."
                metadata={{ country: formData.country }}
              />
            </FormField>
            <FormField label="Pays">
              <ChipInput
                dataType="country"
                singleValue
                value={formData.country}
                onChange={(val) => handleChange('country', val)}
                placeholder="Rechercher un pays..."
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Periode',
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Date de debut" required>
              <Input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
              />
            </FormField>
            <FormField label="Date de fin">
              {formData.isCurrent ? (
                <div className="h-[42px] px-3 flex items-center bg-[var(--bg-tertiary)] border border-[var(--border-default)] rounded-lg text-[var(--text-muted)] font-mono text-sm italic">
                  En cours...
                </div>
              ) : (
                <Input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleChange('endDate', e.target.value)}
                />
              )}
            </FormField>
          </FormRow>

          <Checkbox
            label="Poste actuel"
            checked={formData.isCurrent}
            onChange={(checked) => handleChange('isCurrent', checked)}
          />
        </>
      ),
    },
    {
      title: 'Details',
      content: (
        <>
          <FormField label="Description du poste">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={4}
              placeholder="Responsabilites, missions, realisations..."
            />
          </FormField>

          <FormField label="Competences utilisees">
            <SkillsChipInput
              value={formData.skills}
              onChange={(skills) => handleChange('skills', skills)}
              placeholder="Tapez pour rechercher ou créer..."
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier l\'experience' : 'Ajouter une experience'}
        subtitle={`${alumni.firstName} ${alumni.lastName}`}
        icon={Briefcase}
        backPath={`/alumni/${alumniId}`}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Ajouter'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
