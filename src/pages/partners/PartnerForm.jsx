import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, User, FileText } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  Textarea,
  Select,
  ChipInput,
  SkillsChipInput,
  Toast,
  useToast,
} from '../../components/ui';

const PARTNERSHIP_TYPES = [
  { value: '', label: 'Selectionner un type' },
  { value: 'enterprise', label: 'Entreprise' },
  { value: 'association', label: 'Association' },
  { value: 'academic', label: 'Academique' },
  { value: 'government', label: 'Gouvernement' },
  { value: 'media', label: 'Media' },
  { value: 'other', label: 'Autre' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'Selectionner un statut' },
  { value: 'prospect', label: 'Prospect' },
  { value: 'active', label: 'Actif' },
  { value: 'inactive', label: 'Inactif' },
  { value: 'churned', label: 'Perdu' },
];

/**
 * PartnerForm - Create/Edit partner form page
 */
export default function PartnerForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    partners,
    fetchPartners,
    addPartner,
    updatePartner,
  } = useApiStore();

  const isEdit = Boolean(id);
  const existingPartner = isEdit
    ? partners.find(p => (p._id || p.id) === id)
    : null;

  useEffect(() => {
    if (partners.length === 0) {
      fetchPartners().catch(console.error);
    }
  }, [fetchPartners, partners.length]);

  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    website: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    contactRole: '',
    partnershipType: '',
    status: 'prospect',
    notes: '',
    tags: [],
  });

  const [submitting, setSubmitting] = useState(false);
  const { toastProps, showToast } = useToast();

  // Load existing partner data in edit mode
  useEffect(() => {
    if (existingPartner) {
      setFormData({
        companyName: existingPartner.companyName || '',
        industry: existingPartner.industry || '',
        website: existingPartner.website || '',
        contactName: existingPartner.contactName || '',
        contactEmail: existingPartner.contactEmail || '',
        contactPhone: existingPartner.contactPhone || '',
        contactRole: existingPartner.contactRole || '',
        partnershipType: existingPartner.partnershipType || '',
        status: existingPartner.status || 'prospect',
        notes: existingPartner.notes || '',
        tags: Array.isArray(existingPartner.tags) ? existingPartner.tags : [],
      });
    }
  }, [existingPartner]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isEdit) {
        await updatePartner(id, formData);
      } else {
        await addPartner(formData);
      }
      navigate('/partners');
    } catch (error) {
      console.error('Error saving partner:', error);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Informations entreprise',
      icon: Building2,
      content: (
        <>
          <FormField label="Nom de l'entreprise" required>
            <Input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
              placeholder="Nom de l'entreprise"
            />
          </FormField>
          <FormRow cols={2}>
            <FormField label="Secteur d'activite">
              <ChipInput
                dataType="sector"
                singleValue
                value={formData.industry ? [formData.industry] : []}
                onChange={(v) => handleChange('industry', v[0] || '')}
                placeholder="Ex: Technologie, Finance..."
              />
            </FormField>
            <FormField label="Site web">
              <Input
                type="url"
                value={formData.website}
                onChange={(e) => handleChange('website', e.target.value)}
                placeholder="https://www.example.com"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Contact principal',
      icon: User,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Nom du contact" required>
              <Input
                type="text"
                required
                value={formData.contactName}
                onChange={(e) => handleChange('contactName', e.target.value)}
                placeholder="Prenom Nom"
              />
            </FormField>
            <FormField label="Fonction">
              <ChipInput
                dataType="jobTitle"
                singleValue
                value={formData.contactRole ? [formData.contactRole] : []}
                onChange={(v) => handleChange('contactRole', v[0] || '')}
                placeholder="Ex: Directeur RH"
              />
            </FormField>
          </FormRow>
          <FormRow cols={2}>
            <FormField label="Email" required>
              <Input
                type="email"
                required
                value={formData.contactEmail}
                onChange={(e) => handleChange('contactEmail', e.target.value)}
                placeholder="contact@entreprise.com"
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={formData.contactPhone}
                onChange={(e) => handleChange('contactPhone', e.target.value)}
                placeholder="+225 07 00 00 00"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Partenariat',
      icon: FileText,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Type de partenariat" required>
              <Select
                required
                value={formData.partnershipType}
                onChange={(e) => handleChange('partnershipType', e.target.value)}
                options={PARTNERSHIP_TYPES}
              />
            </FormField>
            <FormField label="Statut">
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                options={STATUS_OPTIONS}
              />
            </FormField>
          </FormRow>
          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={3}
              placeholder="Notes sur le partenariat..."
            />
          </FormField>
          <FormField label="Tags">
            <SkillsChipInput
              value={formData.tags}
              onChange={(tags) => handleChange('tags', tags)}
              placeholder="Ajouter des tags..."
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier le partenaire' : 'Ajouter un partenaire'}
        subtitle={isEdit ? formData.companyName : 'Enregistrez un nouveau partenaire'}
        icon={Building2}
        backPath="/partners"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Ajouter le partenaire'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
