import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, Info, MapPin, Layers, Plus, X } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Stack,
  Inline,
  Input,
  Select,
  Textarea,
  IconButton,
  LoadingSpinner,
  Center,
} from '../../../components/ui';

/**
 * BuildingForm - Create/Edit building form page
 * Buildings are stored as a separate collection via API
 */
export default function BuildingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const {
    buildings,
    loading: storeLoading,
    fetchBuildings,
    addBuilding,
    updateBuilding,
  } = useApiStore();

  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    address: '',
    active: true,
    floors: [],
    description: '',
  });

  const [newFloorName, setNewFloorName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Load buildings data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await fetchBuildings();
      } catch (error) {
        console.error('Error fetching buildings:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [fetchBuildings]);

  // Load existing building data in edit mode
  useEffect(() => {
    if (isEdit && buildings.length > 0) {
      const existingBuilding = buildings.find(b =>
        String(b._id || b.id) === String(id)
      );
      if (existingBuilding) {
        setFormData({
          name: existingBuilding.name || '',
          code: existingBuilding.code || '',
          address: existingBuilding.address || '',
          active: existingBuilding.active !== false,
          floors: existingBuilding.floors || [],
          description: existingBuilding.description || '',
        });
      }
    }
  }, [isEdit, id, buildings]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const addFloor = () => {
    if (newFloorName.trim()) {
      const floorNumber = formData.floors.length;
      const newFloor = {
        id: `floor-${Date.now()}`,
        number: floorNumber,
        name: newFloorName.trim(),
      };
      setFormData(prev => ({
        ...prev,
        floors: [...prev.floors, newFloor]
      }));
      setNewFloorName('');
    }
  };

  const removeFloor = (floorId) => {
    setFormData(prev => ({
      ...prev,
      floors: prev.floors.filter(f => f.id !== floorId)
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    if (!formData.code.trim()) {
      newErrors.code = 'Le code est requis';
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
      const buildingData = {
        name: formData.name.trim(),
        code: formData.code.trim(),
        address: formData.address.trim(),
        active: formData.active,
        floors: formData.floors,
        description: formData.description.trim(),
      };

      if (isEdit) {
        await updateBuilding(id, buildingData);
      } else {
        await addBuilding(buildingData);
      }

      navigate('/buildings');
    } catch (error) {
      console.error('Error saving building:', error);
      alert('Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || storeLoading.buildings) {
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
      title: 'Informations generales',
      icon: Info,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Nom du batiment" required error={errors.name}>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Ex: Batiment Principal"
              />
            </FormField>
            <FormField label="Code" required error={errors.code}>
              <Input
                type="text"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value)}
                placeholder="Ex: BAT-01"
              />
            </FormField>
          </FormRow>

          <FormField label="Statut">
            <Select
              value={formData.active ? 'true' : 'false'}
              onChange={(e) => handleChange('active', e.target.value === 'true')}
            >
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
            </Select>
          </FormField>
        </>
      ),
    },
    {
      title: 'Localisation',
      icon: MapPin,
      content: (
        <>
          <FormField label="Adresse">
            <Textarea
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              rows={2}
              placeholder="Ex: Boulevard Latrille, Cocody, Abidjan"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={2}
              placeholder="Informations complementaires sur le batiment..."
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Etages',
      icon: Layers,
      content: (
        <>
          <FormField label="Gestion des etages">
            <Stack gap={3}>
              <Inline gap={2}>
                <Input
                  type="text"
                  value={newFloorName}
                  onChange={(e) => setNewFloorName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFloor())}
                  placeholder="Nom de l'etage (ex: Rez-de-chaussee, Etage 1...)"
                  className="flex-1"
                />
                <IconButton icon={Plus} onClick={addFloor} variant="secondary" />
              </Inline>

              {formData.floors.length > 0 ? (
                <div className="border border-[var(--border-primary)] rounded-lg divide-y divide-[var(--border-primary)]">
                  {formData.floors.map((floor, index) => (
                    <div
                      key={floor.id}
                      className="flex items-center justify-between px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[var(--bg-tertiary)] flex items-center justify-center text-sm font-medium">
                          {index}
                        </span>
                        <span className="text-sm text-[var(--text-primary)]">
                          {floor.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFloor(floor.id)}
                        className="p-1 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--accent-error)]"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-secondary)] py-4 text-center border border-dashed border-[var(--border-primary)] rounded-lg">
                  Aucun etage defini. Ajoutez des etages pour ce batiment.
                </p>
              )}

              <p className="text-xs text-[var(--text-secondary)]">
                Conseil: Ajoutez les etages dans l'ordre (Rez-de-chaussee, Etage 1, Etage 2, etc.)
              </p>
            </Stack>
          </FormField>
        </>
      ),
    },
  ];

  return (
    <FormPage
      title={isEdit ? 'Modifier le batiment' : 'Nouveau batiment'}
      subtitle={isEdit ? formData.name : 'Ajouter un nouveau batiment'}
      icon={Building2}
      backPath="/buildings"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Creer le batiment'}
      submitting={submitting}
      sections={sections}
    />
  );
}
