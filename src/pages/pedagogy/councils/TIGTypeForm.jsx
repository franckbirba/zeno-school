import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  Textarea,
  Toggle,
  LoadingSpinner,
  Center,
  Toast,
  useToast,
} from '../../../components/ui';
import { ClipboardCheck } from 'lucide-react';

/**
 * TIGTypeForm - Create/Edit TIG Type form page
 */
export default function TIGTypeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id && id !== 'new';
  const { toastProps, showToast } = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [tigTypes, setTigTypes] = useState([]);
  const [formData, setFormData] = useState({
    id: '',
    label: '',
    description: '',
    defaultHours: 2,
    active: true,
  });

  useEffect(() => {
    fetchTigTypes();
  }, []);

  const fetchTigTypes = async () => {
    try {
      const data = await apiService.getSettings();
      const types = data.tigTypes || [];
      setTigTypes(types);

      if (isEdit) {
        const existingType = types.find(t => t.id === id);
        if (existingType) {
          setFormData({
            id: existingType.id,
            label: existingType.label,
            description: existingType.description || '',
            defaultHours: existingType.defaultHours || 2,
            active: existingType.active !== false,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching TIG types:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.id || !formData.label) {
      showToast('L\'identifiant et le libelle sont requis', 'warning');
      return;
    }

    // Check for duplicate ID (only for new types)
    if (!isEdit && tigTypes.some(t => t.id === formData.id)) {
      showToast('Cet identifiant existe deja', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      let updatedTypes;
      if (isEdit) {
        // Update existing type
        updatedTypes = tigTypes.map(t =>
          t.id === id ? { ...formData } : t
        );
      } else {
        // Add new type
        updatedTypes = [...tigTypes, { ...formData }];
      }

      await apiService.updateSettings({ tigTypes: updatedTypes });
      navigate('/tig-management');
    } catch (error) {
      console.error('Error saving TIG type:', error);
      showToast('Erreur lors de la sauvegarde', 'error');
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

  return (
    <Page>
      <FormPage
        title={isEdit ? 'Modifier le type de TIG' : 'Nouveau type de TIG'}
        subtitle={isEdit ? formData.label : 'Definir un nouveau type de travail d\'interet general'}
        icon={ClipboardCheck}
        backPath="/tig-management"
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel={isEdit ? 'Enregistrer' : 'Créer le type'}
        sections={[
          {
            title: 'Informations',
            content: (
              <>
                <FormRow cols={2}>
                  <FormField label="Identifiant" required hint="Utilise comme cle unique (ex: cleaning)">
                    <Input
                      type="text"
                      value={formData.id}
                      onChange={(e) => setFormData({
                        ...formData,
                        id: e.target.value.toLowerCase().replace(/\s+/g, '_')
                      })}
                      placeholder="ex: cleaning"
                      disabled={isEdit}
                    />
                  </FormField>
                  <FormField label="Libelle" required>
                    <Input
                      type="text"
                      value={formData.label}
                      onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                      placeholder="ex: Nettoyage"
                    />
                  </FormField>
                </FormRow>
                <FormField label="Description">
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Description du type de TIG..."
                  />
                </FormField>
              </>
            ),
          },
          {
            title: 'Configuration',
            content: (
              <>
                <FormRow cols={2}>
                  <FormField label="Heures par defaut" hint="Nombre d'heures attribue par defaut">
                    <Input
                      type="number"
                      min="1"
                      max="100"
                      value={formData.defaultHours}
                      onChange={(e) => setFormData({
                        ...formData,
                        defaultHours: parseInt(e.target.value) || 2
                      })}
                    />
                  </FormField>
                  <FormField label="Statut">
                    <Toggle
                      checked={formData.active}
                      onChange={(checked) => setFormData({ ...formData, active: checked })}
                      label={formData.active ? 'Actif' : 'Inactif'}
                    />
                  </FormField>
                </FormRow>
              </>
            ),
          },
        ]}
      />
      <Toast {...toastProps} />
    </Page>
  );
}
