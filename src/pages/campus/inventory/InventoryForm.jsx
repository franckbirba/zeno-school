import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, Info, MapPin, Wrench, DollarSign } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  Textarea,
  DateInput,
  LoadingSpinner,
  Center,
} from '../../../components/ui';

const CATEGORIES = [
  { value: 'computer', label: 'Ordinateur' },
  { value: 'laptop', label: 'Portable' },
  { value: 'printer', label: 'Imprimante' },
  { value: 'projector', label: 'Videoprojecteur' },
  { value: 'screen', label: 'Ecran' },
  { value: 'network', label: 'Reseau' },
  { value: 'server', label: 'Serveur' },
  { value: 'audiovisual', label: 'Audiovisuel' },
  { value: 'climate', label: 'Climatisation' },
  { value: 'furniture', label: 'Mobilier' },
  { value: 'whiteboard', label: 'Tableau' },
  { value: 'security', label: 'Securite' },
  { value: 'other', label: 'Autre' },
];

const STATUS_OPTIONS = [
  { value: 'operational', label: 'Operationnel' },
  { value: 'in_use', label: 'En utilisation' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'repair', label: 'En reparation' },
  { value: 'broken', label: 'Hors service' },
  { value: 'retired', label: 'Retire' },
  { value: 'storage', label: 'Stockage' },
];

const CONDITION_OPTIONS = [
  { value: 'new', label: 'Neuf' },
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Bon' },
  { value: 'fair', label: 'Correct' },
  { value: 'poor', label: 'Mauvais' },
  { value: 'damaged', label: 'Endommage' },
];

/**
 * InventoryForm - Create/Edit inventory item form page
 */
export default function InventoryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    inventory,
    fetchInventory,
    addInventoryItem,
    updateInventoryItem,
  } = useApiStore();

  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'computer',
    brand: '',
    model: '',
    serialNumber: '',
    roomId: '',
    status: 'operational',
    condition: 'new',
    quantity: 1,
    purchasePrice: '',
    purchaseDate: '',
    warrantyEnd: '',
    supplier: '',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Load dependencies
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await fetchInventory();
        const roomsData = await apiService.getRooms();
        setRooms(roomsData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [fetchInventory]);

  // Load existing item data in edit mode
  useEffect(() => {
    if (isEdit && inventory.length > 0) {
      const existingItem = inventory.find(item =>
        String(item._id || item.id) === String(id)
      );
      if (existingItem) {
        // Extract roomId - it may be populated (object) or just an ID (string)
        const roomId = existingItem.roomId?._id || existingItem.roomId || '';
        setFormData({
          name: existingItem.name || '',
          code: existingItem.code || '',
          category: existingItem.category || 'computer',
          brand: existingItem.brand || '',
          model: existingItem.model || '',
          serialNumber: existingItem.serialNumber || '',
          roomId: roomId,
          status: existingItem.status || 'operational',
          condition: existingItem.condition || 'new',
          quantity: existingItem.quantity || 1,
          purchasePrice: existingItem.purchasePrice?.toString() || '',
          purchaseDate: existingItem.purchaseDate?.split('T')[0] || '',
          warrantyEnd: existingItem.warrantyEnd?.split('T')[0] || '',
          supplier: existingItem.supplier || '',
          notes: existingItem.notes || '',
        });
      }
    }
  }, [isEdit, id, inventory]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    if (!formData.code.trim()) {
      newErrors.code = 'Le code est requis';
    }
    if (formData.quantity < 1) {
      newErrors.quantity = 'La quantite doit etre au moins 1';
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
      // Get room name for display
      const room = rooms.find(r => (r._id || r.id) === formData.roomId);

      const itemData = {
        name: formData.name.trim(),
        code: formData.code.trim(),
        category: formData.category,
        brand: formData.brand.trim(),
        model: formData.model.trim(),
        serialNumber: formData.serialNumber.trim(),
        roomId: formData.roomId,
        roomName: room?.name || '',
        status: formData.status,
        condition: formData.condition,
        quantity: parseInt(formData.quantity) || 1,
        purchasePrice: formData.purchasePrice ? parseInt(formData.purchasePrice) : null,
        purchaseDate: formData.purchaseDate || null,
        warrantyEnd: formData.warrantyEnd || null,
        supplier: formData.supplier.trim(),
        notes: formData.notes.trim(),
      };

      if (isEdit) {
        await updateInventoryItem(id, itemData);
      } else {
        await addInventoryItem(itemData);
      }

      navigate('/inventory');
    } catch (error) {
      console.error('Error saving inventory item:', error);
      alert('Erreur lors de l\'enregistrement');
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
      title: 'Identification',
      icon: Info,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Nom de l'equipement" required error={errors.name}>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Ex: MacBook Pro 14"
              />
            </FormField>
            <FormField label="Code" required error={errors.code}>
              <Input
                type="text"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value)}
                placeholder="Ex: INV-2024-001"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Categorie" required>
              <Select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Quantite" required error={errors.quantity}>
              <Input
                type="number"
                value={formData.quantity}
                onChange={(e) => handleChange('quantity', e.target.value)}
                min="1"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Marque">
              <Input
                type="text"
                value={formData.brand}
                onChange={(e) => handleChange('brand', e.target.value)}
                placeholder="Ex: Apple, Dell, HP..."
              />
            </FormField>
            <FormField label="Modele">
              <Input
                type="text"
                value={formData.model}
                onChange={(e) => handleChange('model', e.target.value)}
                placeholder="Ex: Pro 14 M3"
              />
            </FormField>
          </FormRow>

          <FormField label="Numero de serie">
            <Input
              type="text"
              value={formData.serialNumber}
              onChange={(e) => handleChange('serialNumber', e.target.value)}
              placeholder="Ex: ABCD1234567"
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Emplacement et etat',
      icon: MapPin,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Emplacement (salle)">
              <Select
                value={formData.roomId}
                onChange={(e) => handleChange('roomId', e.target.value)}
              >
                <option value="">Aucun emplacement</option>
                {(rooms || []).map(room => (
                  <option key={room._id || room.id} value={room._id || room.id}>
                    {room.name}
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

          <FormField label="Condition" required>
            <Select
              value={formData.condition}
              onChange={(e) => handleChange('condition', e.target.value)}
            >
              {CONDITION_OPTIONS.map(cond => (
                <option key={cond.value} value={cond.value}>
                  {cond.label}
                </option>
              ))}
            </Select>
          </FormField>
        </>
      ),
    },
    {
      title: 'Achat et garantie',
      icon: DollarSign,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Prix d'achat (FCFA)">
              <Input
                type="number"
                value={formData.purchasePrice}
                onChange={(e) => handleChange('purchasePrice', e.target.value)}
                placeholder="Ex: 1500000"
                min="0"
              />
            </FormField>
            <FormField label="Fournisseur">
              <Input
                type="text"
                value={formData.supplier}
                onChange={(e) => handleChange('supplier', e.target.value)}
                placeholder="Ex: iStore Abidjan"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Date d'achat">
              <DateInput
                value={formData.purchaseDate}
                onChange={(value) => handleChange('purchaseDate', value)}
              />
            </FormField>
            <FormField label="Fin de garantie">
              <DateInput
                value={formData.warrantyEnd}
                onChange={(value) => handleChange('warrantyEnd', value)}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Notes',
      icon: Wrench,
      content: (
        <FormField label="Notes supplementaires">
          <Textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows={3}
            placeholder="Informations complementaires, historique de maintenance..."
          />
        </FormField>
      ),
    },
  ];

  return (
    <FormPage
      title={isEdit ? 'Modifier l\'equipement' : 'Nouvel equipement'}
      subtitle={isEdit ? formData.name : 'Ajouter un equipement a l\'inventaire'}
      icon={Package}
      backPath="/inventory"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Ajouter l\'equipement'}
      submitting={submitting}
      sections={sections}
    />
  );
}
