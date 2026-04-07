import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DoorOpen, Info, MapPin, Settings, Users, Package, X, Plus, Search } from 'lucide-react';
import apiService from '../../../services/apiService';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Stack,
  Inline,
  Input,
  Select,
  LoadingSpinner,
  Center,
  Badge,
  Muted,
  Text,
  Strong,
  SearchableSelect,
  IconButton,
  Toast,
  useToast,
} from '../../../components/ui';

const ROOM_TYPE_OPTIONS = [
  { value: 'classroom', label: 'Salle de cours' },
  { value: 'amphitheater', label: 'Amphitheatre' },
  { value: 'lab', label: 'Laboratoire' },
  { value: 'meeting', label: 'Reunion' },
  { value: 'coworking', label: 'Coworking' },
  { value: 'other', label: 'Autre' },
];

const ROOM_STATUS_OPTIONS = [
  { value: 'available', label: 'Disponible' },
  { value: 'occupied', label: 'Occupee' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'reserved', label: 'Reservee' },
];

/**
 * RoomForm - Create/Edit room form page
 */
export default function RoomForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [assignedEquipment, setAssignedEquipment] = useState([]);
  const [errors, setErrors] = useState({});
  const { toastProps, showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    buildingId: '',
    floor: '',
    capacity: 30,
    type: 'classroom',
    status: 'available',
    color: '#3B82F6',
  });

  // Fetch buildings, rooms, and inventory on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [buildingsData, roomsData, inventoryData] = await Promise.all([
          apiService.getBuildings(),
          apiService.getRooms(),
          apiService.getInventory(),
        ]);

        const bArr = Array.isArray(buildingsData) ? buildingsData : buildingsData?.data || [];
        setBuildings(bArr.filter(b => b.active !== false));
        setRooms(Array.isArray(roomsData) ? roomsData : roomsData?.data || []);
        setInventoryItems(Array.isArray(inventoryData) ? inventoryData : inventoryData?.data || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Load room data in edit mode
  useEffect(() => {
    if (isEdit && rooms.length > 0) {
      const room = rooms.find(r => (r._id || r.id) === id);
      if (room) {
        setFormData({
          name: room.name || '',
          code: room.code || '',
          buildingId: room.buildingId?._id || room.buildingId || '',
          floor: room.floor || '',
          capacity: room.capacity || 30,
          type: room.type || 'classroom',
          status: room.status || 'available',
          color: room.color || '#3B82F6',
        });
        // Load assigned equipment
        setAssignedEquipment(room.inventoryEquipment || []);
      }
    }
  }, [isEdit, id, rooms]);

  // Get floors for selected building
  const selectedBuilding = buildings.find(b => (b._id || b.id) === formData.buildingId);
  const floors = selectedBuilding?.floors || [];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }

    // Reset floor when building changes
    if (field === 'buildingId') {
      setFormData(prev => ({ ...prev, buildingId: value, floor: '' }));
    }
  };

  // Equipment management
  const handleAddEquipment = (inventoryId) => {
    const item = inventoryItems.find(i => (i._id || i.id) === inventoryId);
    if (!item) return;

    // Check if already assigned
    if (assignedEquipment.some(eq => eq.inventoryId === inventoryId)) {
      return;
    }

    const newEquipment = {
      inventoryId: item._id || item.id,
      inventoryCode: item.code,
      name: item.name,
      category: item.category,
      status: item.status || 'operational',
      condition: item.condition || 'good',
      quantity: 1,
      assignedAt: new Date().toISOString(),
    };

    setAssignedEquipment(prev => [...prev, newEquipment]);
  };

  const handleRemoveEquipment = (inventoryId) => {
    setAssignedEquipment(prev => prev.filter(eq => eq.inventoryId !== inventoryId));
  };

  // Get available inventory (not already assigned)
  const availableInventory = inventoryItems.filter(
    item => !assignedEquipment.some(eq => eq.inventoryId === (item._id || item.id))
  );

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
      const roomData = {
        name: formData.name.trim(),
        code: formData.code.trim(),
        buildingId: formData.buildingId,
        floor: formData.floor,
        capacity: parseInt(formData.capacity) || 30,
        type: formData.type,
        status: formData.status,
        color: formData.color,
        inventoryEquipment: assignedEquipment,
      };

      if (isEdit) {
        await apiService.updateRoom(id, roomData);
      } else {
        await apiService.createRoom(roomData);
      }

      navigate('/rooms');
    } catch (error) {
      console.error('Error saving room:', error);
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
      title: 'Informations generales',
      icon: Info,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Nom de la salle" required error={errors.name}>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Ex: Salle A101"
              />
            </FormField>
            <FormField label="Code" required error={errors.code}>
              <Input
                type="text"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                placeholder="Ex: A101"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Type">
              <Select
                fullWidth
                value={formData.type}
                onChange={(val) => handleChange('type', val)}
                options={ROOM_TYPE_OPTIONS}
              />
            </FormField>
            <FormField label="Statut">
              <Select
                fullWidth
                value={formData.status}
                onChange={(val) => handleChange('status', val)}
                options={ROOM_STATUS_OPTIONS}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Localisation',
      icon: MapPin,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Batiment">
              <SearchableSelect
                value={formData.buildingId}
                onChange={(value) => handleChange('buildingId', value)}
                options={buildings.map(b => ({
                  value: b._id || b.id,
                  label: `${b.name}${b.code ? ` (${b.code})` : ''}`,
                }))}
                placeholder="Selectionner un batiment"
                searchPlaceholder="Rechercher un batiment..."
              />
            </FormField>
            <FormField label="Etage">
              <SearchableSelect
                fullWidth
                value={formData.floor}
                onChange={(val) => handleChange('floor', val)}
                disabled={!formData.buildingId || floors.length === 0}
                options={floors
                  .sort((a, b) => (a.number || 0) - (b.number || 0))
                  .map(f => ({
                    value: f.name,
                    label: f.name,
                  }))}
                placeholder={
                  !formData.buildingId
                    ? 'Selectionnez d\'abord un batiment'
                    : floors.length === 0
                      ? 'Aucun etage configure'
                      : 'Selectionner un etage'
                }
                searchPlaceholder="Rechercher un etage..."
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Capacite et apparence',
      icon: Users,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Capacite (places)">
              <Input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => handleChange('capacity', e.target.value)}
                placeholder="30"
              />
            </FormField>
            <FormField label="Couleur">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => handleChange('color', e.target.value)}
                  className="w-12 h-10 rounded cursor-pointer border border-[var(--border-primary)]"
                />
                <Input
                  type="text"
                  value={formData.color}
                  onChange={(e) => handleChange('color', e.target.value)}
                  placeholder="#3B82F6"
                  className="flex-1"
                />
              </div>
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Equipements',
      icon: Package,
      content: (
        <>
          <FormField label="Ajouter un equipement">
            <SearchableSelect
              placeholder="Rechercher et ajouter un equipement..."
              searchPlaceholder="Rechercher par nom ou code..."
              value=""
              onChange={(inventoryId) => {
                if (inventoryId) {
                  handleAddEquipment(inventoryId);
                }
              }}
              options={availableInventory.map(item => ({
                value: item._id || item.id,
                label: `${item.name} (${item.code})`,
              }))}
              renderOption={(opt) => {
                const item = availableInventory.find(i => (i._id || i.id) === opt.value);
                return (
                  <Stack gap={0}>
                    <Text className="text-sm">{opt.label}</Text>
                    {item?.category && <Muted className="text-xs">{item.category}</Muted>}
                  </Stack>
                );
              }}
            />
          </FormField>

          {assignedEquipment.length > 0 && (
            <Stack gap={2} className="mt-4">
              <Muted className="text-xs uppercase tracking-wide">
                Equipements assignes ({assignedEquipment.length})
              </Muted>
              <div className="border border-[var(--border-primary)] rounded-lg divide-y divide-[var(--border-primary)]">
                {assignedEquipment.map((eq) => (
                  <Inline
                    key={eq.inventoryId}
                    justify="between"
                    className="p-3"
                  >
                    <Stack gap={0}>
                      <Strong>{eq.name}</Strong>
                      <Muted className="text-xs">
                        {eq.inventoryCode} • {eq.category}
                      </Muted>
                    </Stack>
                    <Inline gap={2}>
                      <Badge variant={eq.status === 'operational' ? 'success' : 'warning'} dot>
                        {eq.status === 'operational' ? 'Operationnel' : eq.status}
                      </Badge>
                      <IconButton
                        icon={X}
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveEquipment(eq.inventoryId)}
                        title="Retirer"
                      />
                    </Inline>
                  </Inline>
                ))}
              </div>
            </Stack>
          )}

          {assignedEquipment.length === 0 && (
            <div className="text-center py-8 text-[var(--text-muted)]">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <Muted>Aucun equipement assigne</Muted>
              <Muted className="text-xs">
                Utilisez la recherche ci-dessus pour ajouter des equipements
              </Muted>
            </div>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier la salle' : 'Nouvelle salle'}
        subtitle={isEdit ? formData.name : 'Ajouter une nouvelle salle'}
        icon={DoorOpen}
        backPath="/rooms"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Creer la salle'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
