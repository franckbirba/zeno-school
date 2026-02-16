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
  SkillsChipInput,
  ChipInput,
  Toast,
  useToast,
} from '../../components/ui';

const JOB_TYPE_OPTIONS = [
  { value: 'internship', label: 'Stage' },
  { value: 'alternance', label: 'Alternance' },
  { value: 'cdi', label: 'CDI' },
  { value: 'cdd', label: 'CDD' },
  { value: 'freelance', label: 'Freelance' },
];

/**
 * JobOfferForm - Create/Edit job offer form page
 */
export default function JobOfferForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobOffers, fetchJobOffers, addJobOffer, updateJobOffer, getJobOfferById } = useApiStore();

  // Fetch job offers on mount if not loaded
  useEffect(() => {
    if (jobOffers.length === 0) {
      fetchJobOffers().catch(console.error);
    }
  }, [fetchJobOffers, jobOffers.length]);

  const isEdit = Boolean(id);
  const existingOffer = isEdit ? getJobOfferById(id) : null;

  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: 'Abidjan',
    type: 'internship',
    sector: 'Tech / IT',
    description: '',
    requirements: [],
    salary: '',
    duration: '',
    deadline: '',
    contact: '',
    isActive: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const { toastProps, showToast } = useToast();

  // Load existing offer data in edit mode
  useEffect(() => {
    if (existingOffer) {
      setFormData({
        title: existingOffer.title || '',
        company: existingOffer.company || '',
        location: existingOffer.location || 'Abidjan',
        type: existingOffer.type || 'internship',
        sector: existingOffer.sector || 'Tech / IT',
        description: existingOffer.description || '',
        requirements: existingOffer.requirements || [],
        salary: existingOffer.salary || '',
        duration: existingOffer.duration || '',
        deadline: existingOffer.deadline || '',
        contact: existingOffer.contact || '',
        isActive: existingOffer.isActive !== false,
      });
    }
  }, [existingOffer]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const offerData = {
        ...formData,
        postedAt: isEdit ? existingOffer.postedAt : new Date().toISOString().split('T')[0],
        applications: isEdit ? existingOffer.applications : 0,
      };

      if (isEdit) {
        await updateJobOffer(id, offerData);
      } else {
        await addJobOffer(offerData);
      }

      navigate('/career');
    } catch (error) {
      console.error('Error saving job offer:', error);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Informations de base',
      icon: Briefcase,
      content: (
        <>
          <FormField label="Titre du poste" required>
            <ChipInput
              dataType="jobTitle"
              singleValue
              value={formData.title}
              onChange={(val) => handleChange('title', val)}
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
            <FormField label="Ville" required>
              <ChipInput
                dataType="city"
                singleValue
                value={formData.location}
                onChange={(val) => handleChange('location', val)}
                placeholder="Rechercher une ville..."
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Type de contrat" required>
              <Select
                required
                value={formData.type}
                onChange={(val) => handleChange('type', val)}
                options={JOB_TYPE_OPTIONS}
              />
            </FormField>
            <FormField label="Secteur" required>
              <ChipInput
                dataType="sector"
                singleValue
                value={formData.sector}
                onChange={(val) => handleChange('sector', val)}
                placeholder="Rechercher un secteur..."
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Description et competences',
      content: (
        <>
          <FormField label="Description du poste" required>
            <Textarea
              required
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={4}
              placeholder="Decrivez le poste et les missions..."
            />
          </FormField>

          <FormField label="Competences requises">
            <SkillsChipInput
              value={formData.requirements}
              onChange={(requirements) => handleChange('requirements', requirements)}
              placeholder="Tapez pour rechercher ou créer..."
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Conditions et contact',
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Remuneration">
              <Input
                type="text"
                value={formData.salary}
                onChange={(e) => handleChange('salary', e.target.value)}
                placeholder="Ex: 200 000 FCFA"
              />
            </FormField>
            <FormField label="Duree">
              <Input
                type="text"
                value={formData.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                placeholder="Ex: 6 mois"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Date limite de candidature" required>
              <Input
                type="date"
                required
                value={formData.deadline}
                onChange={(e) => handleChange('deadline', e.target.value)}
              />
            </FormField>
            <FormField label="Email de contact" required>
              <Input
                type="email"
                required
                value={formData.contact}
                onChange={(e) => handleChange('contact', e.target.value)}
                placeholder="rh@entreprise.com"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier l\'offre' : 'Nouvelle offre d\'emploi'}
        subtitle={isEdit ? formData.title : 'Publiez une nouvelle opportunite pour les etudiants'}
        icon={Briefcase}
        backPath="/career"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Publier l\'offre'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
