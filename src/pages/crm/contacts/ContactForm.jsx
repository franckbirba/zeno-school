import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useCrmStore } from '../../../store/crmStore';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  SearchableSelect,
  ChipInput,
  Textarea,
  LoadingSpinner,
  Center,
  Toast,
  useToast,
} from '../../../components/ui';

const TYPE_OPTIONS = [
  { value: 'parent', label: 'Parent' },
  { value: 'partner', label: 'Partenaire' },
  { value: 'lead', label: 'Lead' },
  { value: 'candidate', label: 'Candidat' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'staff', label: 'Staff' },
];

/**
 * ContactForm - Create/Edit contact form page
 * Routes: /crm/new (create) and /crm/:id/edit (edit)
 */
export default function ContactForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const contacts = useCrmStore(s => s.contacts);
  const addContact = useCrmStore(s => s.addContact);
  const updateContact = useCrmStore(s => s.updateContact);
  const loadUnifiedContacts = useCrmStore(s => s.loadUnifiedContacts);
  const students = useApiStore(s => s.students);

  const [loading, setLoading] = useState(isEdit);
  const [formData, setFormData] = useState({
    type: 'parent',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    linkedStudentId: '',
    company: '',
    position: '',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { toastProps, showToast } = useToast();

  // Load contact data in edit mode
  useEffect(() => {
    if (isEdit) {
      const loadData = async () => {
        setLoading(true);
        try {
          await loadUnifiedContacts();
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }
  }, [isEdit, loadUnifiedContacts]);

  // Populate form when editing
  useEffect(() => {
    if (isEdit && contacts.length > 0) {
      const existing = contacts.find(c =>
        String(c._id || c.id) === String(id)
      );
      if (existing) {
        setFormData({
          type: existing.type || 'parent',
          firstName: existing.firstName || '',
          lastName: existing.lastName || '',
          email: existing.email || '',
          phone: existing.phone || '',
          linkedStudentId: existing.linkedStudentId || '',
          company: existing.company || '',
          position: existing.position || '',
          notes: existing.notes || '',
        });
      }
    }
  }, [isEdit, id, contacts]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'Le prenom est requis';
    if (!formData.lastName.trim()) newErrors.lastName = 'Le nom est requis';
    if (!formData.email.trim()) newErrors.email = 'L\'email est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isEdit) {
        updateContact(id, formData);
      } else {
        addContact({
          ...formData,
          createdAt: new Date().toISOString(),
        });
      }
      navigate('/crm');
    } catch (error) {
      console.error('Error saving contact:', error);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <Center className="h-96">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  const sections = [
    {
      title: 'Identite',
      content: (
        <>
          <FormField label="Type de Contact" required>
            <Select
              value={formData.type}
              onChange={(val) => handleChange('type', val)}
              options={TYPE_OPTIONS}
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Prenom" required error={errors.firstName}>
              <Input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Prenom"
              />
            </FormField>
            <FormField label="Nom" required error={errors.lastName}>
              <Input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Nom"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Coordonnees',
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Email" required error={errors.email}>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="contact@example.com"
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+225 XX XX XX XX XX"
              />
            </FormField>
          </FormRow>

          {formData.type === 'parent' && (
            <FormField label="Etudiant lie">
              <SearchableSelect
                value={formData.linkedStudentId}
                onChange={(val) => handleChange('linkedStudentId', val)}
                options={students.map(s => ({
                  value: s.id || s._id,
                  label: `${s.firstName} ${s.lastName}${s.program ? ` - ${s.program}` : ''}`,
                }))}
                placeholder="Selectionner un etudiant..."
                searchPlaceholder="Rechercher un etudiant..."
              />
            </FormField>
          )}

          {(formData.type === 'partner' || formData.type === 'staff') && (
            <FormRow cols={2}>
              <FormField label="Entreprise">
                <ChipInput
                  dataType="company"
                  singleValue
                  value={formData.company ? [formData.company] : []}
                  onChange={(v) => handleChange('company', v[0] || '')}
                  placeholder="Nom de l'entreprise"
                />
              </FormField>
              <FormField label="Poste">
                <ChipInput
                  dataType="jobTitle"
                  singleValue
                  value={formData.position ? [formData.position] : []}
                  onChange={(v) => handleChange('position', v[0] || '')}
                  placeholder="Poste occupe"
                />
              </FormField>
            </FormRow>
          )}
        </>
      ),
    },
    {
      title: 'Notes',
      content: (
        <FormField label="Notes">
          <Textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows={3}
            placeholder="Notes additionnelles..."
          />
        </FormField>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier le contact' : 'Nouveau contact'}
        subtitle={isEdit ? `${formData.firstName} ${formData.lastName}` : 'Ajouter un contact au CRM'}
        icon={UserPlus}
        backPath="/crm"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Ajouter le contact'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
