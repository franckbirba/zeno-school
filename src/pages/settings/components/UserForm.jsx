import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserCog, Info, Shield } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  SearchableSelect,
  Checkbox,
  Muted,
  Page,
  Center,
  LoadingSpinner,
  Toast,
  useToast,
} from '../../../components/ui';

/**
 * UserForm - Create/Edit user form page
 * Replaces the old UserModal with a proper URL-routed form page.
 */
export default function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const roles = useApiStore(s => s.roles);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: '',
    active: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { toastProps, showToast } = useToast();

  // Load existing user data in edit mode
  useEffect(() => {
    if (!isEdit) return;

    const loadUser = async () => {
      setLoading(true);
      try {
        const user = await apiService.getUser(id);
        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          role: user.role || '',
          active: user.active !== false,
        });
      } catch (error) {
        console.error('Error loading user:', error);
        showToast('Erreur lors du chargement de l\'utilisateur', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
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
    }
    if (!formData.role) {
      newErrors.role = 'Le role est requis';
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
      const userData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        role: formData.role,
        active: formData.active,
      };

      if (isEdit) {
        await apiService.updateUser(id, userData);
      } else {
        await apiService.createUser(userData);
      }

      navigate('/settings');
    } catch (error) {
      console.error('Error saving user:', error);
      showToast(`Erreur: ${error.message}`, 'error');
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
      title: 'Informations personnelles',
      icon: Info,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Prenom" required error={errors.firstName}>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Prenom"
              />
            </FormField>
            <FormField label="Nom" required error={errors.lastName}>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Nom"
              />
            </FormField>
          </FormRow>

          <FormField label="Email Microsoft" required error={errors.email}>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="email@epitech.eu"
            />
            <Muted className="mt-1">Doit correspondre a l'email Microsoft de l'utilisateur</Muted>
          </FormField>
        </>
      ),
    },
    {
      title: 'Role et acces',
      icon: Shield,
      content: (
        <>
          <FormField label="Role" required error={errors.role}>
            <SearchableSelect
              fullWidth
              value={formData.role}
              onChange={(val) => handleChange('role', val)}
              options={roles.map(r => ({
                value: r._id || r.id,
                label: r.label || r.name,
              }))}
              placeholder="Selectionner un role"
              searchPlaceholder="Rechercher un role..."
            />
          </FormField>

          <Checkbox
            label="Compte actif"
            checked={formData.active}
            onChange={(checked) => handleChange('active', checked)}
          />
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        subtitle={isEdit ? formData.email : 'L\'utilisateur se connectera via Microsoft OAuth'}
        icon={UserCog}
        backPath="/settings"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Mettre a jour' : 'Creer l\'utilisateur'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
