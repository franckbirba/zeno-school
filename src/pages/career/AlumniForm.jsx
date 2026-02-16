import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  Textarea,
  Checkbox,
  SkillsChipInput,
  SearchableSelect,
  Toast,
  useToast,
} from '../../components/ui';
import { formatPhone } from '../../utils/format';

/**
 * AlumniForm - Create/Edit alumni form page
 */
export default function AlumniForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Use apiStore for all data (alumni, promotions)
  const {
    alumni,
    promotions,
    fetchAlumni,
    fetchPromotions,
    addAlumni,
    updateAlumni,
    getAlumniById,
  } = useApiStore();

  // Fetch data on mount if not loaded
  useEffect(() => {
    if (promotions.length === 0) {
      fetchPromotions().catch(console.error);
    }
    if (alumni.length === 0) {
      fetchAlumni().catch(console.error);
    }
  }, [fetchPromotions, fetchAlumni, promotions.length, alumni.length]);

  // Build promotion options from store data (include year for graduation derivation)
  const promotionOptions = useMemo(() => {
    return promotions.map(p => ({
      value: p.name,
      label: p.name,
      id: p.id || p._id,
      year: p.year || (p.endDate ? new Date(p.endDate).getFullYear() : null),
    }));
  }, [promotions]);

  // Get graduation year from selected promotion
  const getGraduationYear = (promotionName) => {
    const promo = promotionOptions.find(p => p.value === promotionName);
    return promo?.year || null;
  };

  // Normalize string for comparison (trim, remove extra spaces, lowercase)
  const normalize = (str) => str?.trim().replace(/\s+/g, ' ').toLowerCase() || '';

  // Find matching promotion for existing alumni
  const findMatchingPromotion = (alumniData) => {
    if (!alumniData) return '';

    // Try to match by promotionId first
    if (alumniData.promotionId) {
      const byId = promotions.find(p => (p.id || p._id) === alumniData.promotionId);
      if (byId) return byId.name;
    }

    // Try exact name match (normalized)
    if (alumniData.promotion) {
      const normalizedAlumniPromo = normalize(alumniData.promotion);

      // Exact normalized match
      const byName = promotions.find(p => normalize(p.name) === normalizedAlumniPromo);
      if (byName) return byName.name;

      // Partial match (contains)
      const byPartial = promotions.find(p =>
        normalize(p.name).includes(normalizedAlumniPromo) ||
        normalizedAlumniPromo.includes(normalize(p.name))
      );
      if (byPartial) return byPartial.name;

      // If only one promotion available, use it
      if (promotions.length === 1) {
        return promotions[0].name;
      }
    }

    // Return original value if no match
    return alumniData.promotion || '';
  };

  const isEdit = Boolean(id);
  const existingAlumni = isEdit ? getAlumniById(id) : null;

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    linkedin: '',
    promotion: '',
    bio: '',
    skills: [],
    isMentor: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const { toastProps, showToast } = useToast();

  // Load existing alumni data in edit mode
  useEffect(() => {
    if (existingAlumni) {
      setFormData({
        firstName: existingAlumni.firstName || '',
        lastName: existingAlumni.lastName || '',
        email: existingAlumni.email || '',
        phone: formatPhone(existingAlumni.phone) || '',
        linkedin: existingAlumni.linkedin || '',
        promotion: findMatchingPromotion(existingAlumni),
        bio: existingAlumni.bio || '',
        skills: Array.isArray(existingAlumni.skills)
          ? existingAlumni.skills
          : existingAlumni.skills
            ? existingAlumni.skills.split(',').map(s => s.trim()).filter(Boolean)
            : [],
        isMentor: existingAlumni.isMentor || false,
      });
    }
  }, [existingAlumni, promotions]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Derive graduation year from selected promotion
      const graduationYear = getGraduationYear(formData.promotion);

      const alumniData = {
        ...formData,
        graduationYear,
        isActive: true,
        achievements: isEdit ? existingAlumni?.achievements : [],
      };

      if (isEdit) {
        await updateAlumni(id, alumniData);
      } else {
        await addAlumni(alumniData);
      }

      navigate('/alumni');
    } catch (error) {
      console.error('Error saving alumni:', error);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Informations personnelles',
      icon: Users,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Prenom" required>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Jean"
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Kouassi"
              />
            </FormField>
          </FormRow>

          <FormField label="Email" required>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="jean.kouassi@email.com"
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+225 07 00 00 00"
              />
            </FormField>
            <FormField label="LinkedIn">
              <Input
                type="text"
                value={formData.linkedin}
                onChange={(e) => handleChange('linkedin', e.target.value)}
                placeholder="linkedin.com/in/username"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Formation',
      content: (
        <FormField label="Promotion" required hint={formData.promotion ? `Diplome: ${getGraduationYear(formData.promotion) || 'N/A'}` : null}>
          <SearchableSelect
            required
            value={formData.promotion}
            onChange={(val) => handleChange('promotion', val)}
            options={[
              ...(formData.promotion && !promotionOptions.some(p => p.value === formData.promotion)
                ? [{ value: formData.promotion, label: `${formData.promotion} (non trouvée)` }]
                : []),
              ...promotionOptions.map(p => ({
                value: p.value,
                label: `${p.label}${p.year ? ` (${p.year})` : ''}`,
              })),
            ]}
            placeholder="Selectionner une promotion"
            searchPlaceholder="Rechercher une promotion..."
          />
        </FormField>
      ),
    },
    {
      title: 'Competences et mentorat',
      content: (
        <>
          <FormField label="Bio / A propos">
            <Textarea
              value={formData.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              rows={3}
              placeholder="Quelques mots sur votre parcours..."
            />
          </FormField>

          <FormField label="Competences">
            <SkillsChipInput
              value={formData.skills}
              onChange={(skills) => handleChange('skills', skills)}
              placeholder="Tapez pour rechercher ou créer..."
            />
          </FormField>

          <Checkbox
            label="Disponible comme mentor pour les etudiants actuels"
            checked={formData.isMentor}
            onChange={(checked) => handleChange('isMentor', checked)}
          />
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier l\'alumni' : 'Ajouter un alumni'}
        subtitle={isEdit ? `${formData.firstName} ${formData.lastName}` : 'Ajoutez un nouveau membre au reseau alumni'}
        icon={Users}
        backPath="/alumni"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Ajouter l\'alumni'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
