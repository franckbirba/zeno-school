import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Building2,
  Monitor,
  Clock,
  Settings,
  X,
  Check,
  Package,
} from 'lucide-react';
import {
  Stack,
  Flex,
  Inline,
  Card,
  CardContent,
  Modal,
  Button,
  IconButton,
  Badge,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  LoadingSpinner,
  EmptyState,
  ContentGrid,
  Title,
  Muted,
  Divider,
  Center,
  Text,
  SearchInput,
} from '../../../../components/ui';
import apiService from '../../../../services/apiService';
import {
  ROOM_TYPE_LABELS,
  INVENTORY_CATEGORY_CONFIG,
  INVENTORY_STATUS_CONFIG,
  WEEK_DAYS,
} from './constants';

export default function RoomModal({ room, onClose, onSave, buildings = [] }) {
  const [formData, setFormData] = useState(() => {
    const defaultData = {
      code: '',
      name: '',
      buildingId: '',
      building: '',
      floorId: '',
      floor: 'RDC',
      capacity: 20,
      type: 'classroom',
      equipment: [],
      inventoryEquipment: [],
      status: 'available',
      color: '#10B981',
      defaultAvailability: {
        startTime: '08:00',
        endTime: '20:00',
        weekDays: [1, 2, 3, 4, 5],
      },
      restrictions: {
        minBookingDuration: 30,
        maxBookingDuration: 480,
        requiresApproval: false,
      },
      instructions: '',
    };

    if (!room) return defaultData;

    let buildingId = room.buildingId || '';
    let floorId = room.floorId || '';

    if (!buildingId && room.building && buildings.length > 0) {
      const matchingBuilding = buildings.find(b => b.name === room.building || b.code === room.building);
      if (matchingBuilding) {
        buildingId = matchingBuilding.id;
        if (!floorId && room.floor && matchingBuilding.floors) {
          const matchingFloor = matchingBuilding.floors.find(f => f.name === room.floor);
          if (matchingFloor) {
            floorId = matchingFloor.id;
          }
        }
      }
    }

    return {
      ...defaultData,
      ...room,
      buildingId,
      floorId,
      inventoryEquipment: room.inventoryEquipment || [],
      defaultAvailability: {
        ...defaultData.defaultAvailability,
        ...(room.defaultAvailability || {}),
      },
      restrictions: {
        ...defaultData.restrictions,
        ...(room.restrictions || {}),
      },
    };
  });

  const [submitting, setSubmitting] = useState(false);
  const [useManualInput, setUseManualInput] = useState(buildings.length === 0);

  const [availableInventory, setAvailableInventory] = useState([]);
  const [loadingInventory, setLoadingInventory] = useState(true);
  const [inventorySearchTerm, setInventorySearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const inventorySyncedRef = useRef(false);

  useEffect(() => {
    const fetchInventory = async () => {
      setLoadingInventory(true);
      try {
        const data = await apiService.getAvailableEquipmentForRoom(room?._id || room?.id);
        setAvailableInventory(data || []);
      } catch (error) {
        console.error('Error fetching inventory:', error);
        try {
          const allInventory = await apiService.getInventory();
          const available = allInventory.filter(item =>
            !item.roomId ||
            item.roomId === room?._id ||
            item.roomId === room?.id ||
            !item.isFixedEquipment
          );
          setAvailableInventory(available);
        } catch (fallbackError) {
          console.error('Fallback inventory fetch failed:', fallbackError);
          setAvailableInventory([]);
        }
      } finally {
        setLoadingInventory(false);
      }
    };
    fetchInventory();
  }, [room]);

  useEffect(() => {
    if (inventorySyncedRef.current || !room || availableInventory.length === 0) return;

    const roomIdStr = (room._id || room.id)?.toString();
    if (!roomIdStr) return;

    const itemsAssignedViaInventory = availableInventory.filter(item => {
      if (!item.roomId) return false;
      const itemRoomId = typeof item.roomId === 'object' ? (item.roomId._id || item.roomId.id) : item.roomId;
      return itemRoomId?.toString() === roomIdStr;
    });

    if (itemsAssignedViaInventory.length > 0) {
      inventorySyncedRef.current = true;
      setFormData(prev => {
        const missingItems = itemsAssignedViaInventory.filter(item => {
          const itemId = (item._id || item.id)?.toString();
          return !prev.inventoryEquipment.some(eq =>
            eq.inventoryId?.toString() === itemId
          );
        });

        if (missingItems.length === 0) return prev;

        return {
          ...prev,
          inventoryEquipment: [
            ...prev.inventoryEquipment,
            ...missingItems.map(item => ({
              inventoryId: item._id || item.id,
              inventoryCode: item.code,
              name: item.name,
              category: item.category,
              brand: item.brand,
              model: item.model,
              status: item.status,
              condition: item.condition,
            })),
          ],
        };
      });
    }
  }, [availableInventory, room]);

  const filteredInventory = useMemo(() => {
    return availableInventory.filter(item => {
      const matchesSearch = !inventorySearchTerm ||
        item.name?.toLowerCase().includes(inventorySearchTerm.toLowerCase()) ||
        item.code?.toLowerCase().includes(inventorySearchTerm.toLowerCase()) ||
        item.brand?.toLowerCase().includes(inventorySearchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [availableInventory, inventorySearchTerm, selectedCategory]);

  const isInventoryItemSelected = (itemId) => {
    const inFormData = formData.inventoryEquipment.some(eq => eq.inventoryId === itemId || eq.inventoryId === itemId.toString());
    if (inFormData) return true;

    if (room?._id || room?.id) {
      const roomIdStr = (room._id || room.id).toString();
      const item = availableInventory.find(inv => (inv._id || inv.id) === itemId || (inv._id || inv.id)?.toString() === itemId?.toString());
      if (item && item.roomId) {
        const itemRoomId = typeof item.roomId === 'object' ? (item.roomId._id || item.roomId.id) : item.roomId;
        return itemRoomId?.toString() === roomIdStr;
      }
    }

    return false;
  };

  const toggleInventoryEquipment = (item) => {
    setFormData(prev => {
      const isSelected = isInventoryItemSelected(item._id);
      if (isSelected) {
        return {
          ...prev,
          inventoryEquipment: prev.inventoryEquipment.filter(
            eq => eq.inventoryId !== item._id && eq.inventoryId !== item._id.toString()
          ),
        };
      } else {
        return {
          ...prev,
          inventoryEquipment: [
            ...prev.inventoryEquipment,
            {
              inventoryId: item._id,
              inventoryCode: item.code,
              name: item.name,
              category: item.category,
              status: item.status || 'operational',
              condition: item.condition || 'good',
              quantity: 1,
              assignedAt: new Date().toISOString(),
            },
          ],
        };
      }
    });
  };

  const selectedBuilding = buildings.find(b => b.id === formData.buildingId);
  const availableFloors = selectedBuilding?.floors?.sort((a, b) => (a.order || 0) - (b.order || 0)) || [];

  const handleBuildingChange = (buildingId) => {
    const building = buildings.find(b => b.id === buildingId);
    setFormData({
      ...formData,
      buildingId,
      building: building?.name || '',
      floorId: '',
      floor: '',
    });
  };

  const handleFloorChange = (floorId) => {
    const floor = availableFloors.find(f => f.id === floorId);
    setFormData({
      ...formData,
      floorId,
      floor: floor?.name || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onSave(formData);
    setSubmitting(false);
  };

  const toggleWeekDay = (day) => {
    setFormData(prev => ({
      ...prev,
      defaultAvailability: {
        ...prev.defaultAvailability,
        weekDays: prev.defaultAvailability.weekDays.includes(day)
          ? prev.defaultAvailability.weekDays.filter(d => d !== day)
          : [...prev.defaultAvailability.weekDays, day].sort(),
      },
    }));
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={room ? 'Modifier la salle' : 'Nouvelle salle'}
      size="xl"
      footer={
        <Inline gap={3}>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary-solid" onClick={handleSubmit} loading={submitting}>
            {room ? 'Mettre a jour' : 'Creer la salle'}
          </Button>
        </Inline>
      }
    >
      <Stack gap={6}>
        {/* Basic Info Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Building2 size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Informations de base</Title>
          </Inline>

          <ContentGrid columns={2}>
            <FormField label="Code" required>
              <Input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Ex: SALLE-A1"
                required
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Salle de conference A"
                required
              />
            </FormField>
          </ContentGrid>

          {buildings.length > 0 && !useManualInput ? (
            <Stack gap={2}>
              <ContentGrid columns={3}>
                <FormField label="Batiment" required>
                  <Select
                    value={formData.buildingId}
                    onChange={(e) => handleBuildingChange(e.target.value)}
                    fullWidth
                    required
                  >
                    <option value="">Selectionner un batiment</option>
                    {buildings.filter(b => b.active !== false).map(building => (
                      <option key={building.id} value={building.id}>
                        {building.name} {building.code ? `(${building.code})` : ''}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label={`Etage ${availableFloors.length > 0 ? '*' : '(optionnel)'}`}>
                  {availableFloors.length > 0 ? (
                    <Select
                      value={formData.floorId}
                      onChange={(e) => handleFloorChange(e.target.value)}
                      fullWidth
                      disabled={!formData.buildingId}
                      required
                    >
                      <option value="">
                        {formData.buildingId ? 'Selectionner un etage' : 'Choisir d\'abord un batiment'}
                      </option>
                      {availableFloors.map(floor => (
                        <option key={floor.id} value={floor.id}>
                          {floor.name}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      type="text"
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: e.target.value, floorId: '' })}
                      placeholder="Ex: RDC, 1er etage..."
                    />
                  )}
                </FormField>
                <FormField label="Capacite" required>
                  <Input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                    min="1"
                    required
                  />
                </FormField>
              </ContentGrid>
              <Button variant="ghost" size="sm" onClick={() => setUseManualInput(true)}>
                Saisir manuellement
              </Button>
            </Stack>
          ) : (
            <Stack gap={2}>
              <ContentGrid columns={3}>
                <FormField label="Batiment" required>
                  <Input
                    type="text"
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    placeholder="Ex: Batiment A"
                    required
                  />
                </FormField>
                <FormField label="Etage">
                  <Input
                    type="text"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    placeholder="Ex: RDC, 1er, 2eme"
                  />
                </FormField>
                <FormField label="Capacite" required>
                  <Input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                    min="1"
                    required
                  />
                </FormField>
              </ContentGrid>
              {buildings.length > 0 && (
                <Button variant="primary" size="sm" onClick={() => setUseManualInput(false)}>
                  Utiliser la liste des batiments
                </Button>
              )}
            </Stack>
          )}

          <ContentGrid columns={2}>
            <FormField label="Type de salle">
              <Select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                fullWidth
              >
                {Object.entries(ROOM_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Statut">
              <Select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                fullWidth
              >
                <option value="available">Disponible</option>
                <option value="maintenance">En maintenance</option>
                <option value="unavailable">Indisponible</option>
              </Select>
            </FormField>
          </ContentGrid>

          <FormField label="Couleur d'affichage">
            <Inline gap={3}>
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-12 h-10 rounded-lg cursor-pointer"
              />
              <Input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="#10B981"
              />
            </Inline>
          </FormField>
        </Stack>

        <Divider />

        {/* Equipment Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Monitor size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Equipements (depuis l'inventaire)</Title>
          </Inline>

          {formData.inventoryEquipment.length > 0 && (
            <Stack gap={2}>
              <Muted className="font-medium">
                {formData.inventoryEquipment.length} equipement(s) selectionne(s)
              </Muted>
              <Inline gap={2} wrap>
                {formData.inventoryEquipment.map(eq => {
                  const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                  const CategoryIcon = categoryConfig.icon;
                  return (
                    <Card key={eq.inventoryId} bordered className="bg-emerald-50 border-emerald-200">
                      <CardContent className="py-2 px-3">
                        <Inline gap={2}>
                          <CategoryIcon size={14} strokeWidth={1.5} className="text-emerald-600" />
                          <Text variant="value" className="text-emerald-800">{eq.name}</Text>
                          <IconButton
                            icon={X}
                            size="sm"
                            onClick={() => toggleInventoryEquipment({ _id: eq.inventoryId })}
                            className="text-emerald-600 hover:bg-emerald-200"
                          />
                        </Inline>
                      </CardContent>
                    </Card>
                  );
                })}
              </Inline>
            </Stack>
          )}

          <Inline gap={3}>
            <SearchInput
              value={inventorySearchTerm}
              onChange={(e) => setInventorySearchTerm(e.target.value)}
              placeholder="Rechercher un equipement..."
              className="flex-1"
            />
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Toutes categories</option>
              {Object.entries(INVENTORY_CATEGORY_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </Select>
          </Inline>

          <Card bordered className="max-h-64 overflow-y-auto">
            <CardContent className="p-0">
              {loadingInventory ? (
                <Center className="py-8">
                  <Inline gap={2}>
                    <LoadingSpinner size="md" className="text-emerald-600" />
                    <Muted>Chargement de l'inventaire...</Muted>
                  </Inline>
                </Center>
              ) : filteredInventory.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="Aucun equipement disponible"
                  description={inventorySearchTerm ? "Essayez de modifier votre recherche" : undefined}
                />
              ) : (
                <Stack gap={0}>
                  {filteredInventory.map(item => {
                    const isSelected = isInventoryItemSelected(item._id);
                    const categoryConfig = INVENTORY_CATEGORY_CONFIG[item.category] || INVENTORY_CATEGORY_CONFIG.other;
                    const statusConfig = INVENTORY_STATUS_CONFIG[item.status] || INVENTORY_STATUS_CONFIG.operational;
                    const CategoryIcon = categoryConfig.icon;
                    const isAvailable = ['operational', 'in_use', 'storage'].includes(item.status);

                    return (
                      <Flex
                        key={item._id}
                        align="center"
                        gap={3}
                        className={`p-3 border-b border-gray-100 last:border-0 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-emerald-50'
                            : isAvailable
                              ? 'hover:bg-gray-50'
                              : 'opacity-50 cursor-not-allowed bg-gray-50'
                        }`}
                        onClick={() => isAvailable && toggleInventoryEquipment(item)}
                      >
                        <Center className={`w-5 h-5 rounded border-2 flex-shrink-0 ${
                          isSelected
                            ? 'bg-emerald-600 border-emerald-600'
                            : 'border-gray-300'
                        }`}>
                          {isSelected && <Check size={14} strokeWidth={1.5} className="text-white" />}
                        </Center>

                        <Center className={`p-2 rounded-lg bg-${categoryConfig.color}-50 flex-shrink-0`}>
                          <CategoryIcon size={14} strokeWidth={1.5} className={`text-${categoryConfig.color}-600`} />
                        </Center>

                        <Stack gap={0} className="flex-1 min-w-0">
                          <Inline gap={2}>
                            <Text variant="value" className="truncate">{item.name}</Text>
                            <Muted>{item.code}</Muted>
                          </Inline>
                          <Inline gap={2}>
                            <Muted>{categoryConfig.label}</Muted>
                            {item.brand && <Muted>- {item.brand}</Muted>}
                          </Inline>
                        </Stack>

                        <Badge variant={statusConfig.color === 'emerald' ? 'success' : statusConfig.color === 'amber' ? 'warning' : 'default'}>
                          {statusConfig.label}
                        </Badge>
                      </Flex>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Stack>

        <Divider />

        {/* Availability Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Clock size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Disponibilite par defaut</Title>
          </Inline>

          <ContentGrid columns={2}>
            <FormField label="Heure d'ouverture">
              <Input
                type="time"
                value={formData.defaultAvailability.startTime}
                onChange={(e) => setFormData({
                  ...formData,
                  defaultAvailability: { ...formData.defaultAvailability, startTime: e.target.value }
                })}
              />
            </FormField>
            <FormField label="Heure de fermeture">
              <Input
                type="time"
                value={formData.defaultAvailability.endTime}
                onChange={(e) => setFormData({
                  ...formData,
                  defaultAvailability: { ...formData.defaultAvailability, endTime: e.target.value }
                })}
              />
            </FormField>
          </ContentGrid>

          <FormField label="Jours de disponibilite">
            <Inline gap={2}>
              {WEEK_DAYS.map(day => (
                <Button
                  key={day.id}
                  variant={formData.defaultAvailability.weekDays.includes(day.id) ? 'primary-solid' : 'secondary'}
                  size="sm"
                  onClick={() => toggleWeekDay(day.id)}
                >
                  {day.label}
                </Button>
              ))}
            </Inline>
          </FormField>
        </Stack>

        <Divider />

        {/* Restrictions Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Settings size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Contraintes de reservation</Title>
          </Inline>

          <ContentGrid columns={2}>
            <FormField label="Duree min. (minutes)">
              <Input
                type="number"
                value={formData.restrictions.minBookingDuration}
                onChange={(e) => setFormData({
                  ...formData,
                  restrictions: { ...formData.restrictions, minBookingDuration: parseInt(e.target.value) || 30 }
                })}
                min="15"
                step="15"
              />
            </FormField>
            <FormField label="Duree max. (minutes)">
              <Input
                type="number"
                value={formData.restrictions.maxBookingDuration}
                onChange={(e) => setFormData({
                  ...formData,
                  restrictions: { ...formData.restrictions, maxBookingDuration: parseInt(e.target.value) || 480 }
                })}
                min="30"
                step="30"
              />
            </FormField>
          </ContentGrid>

          <Checkbox
            label="Les reservations necessitent une approbation"
            checked={formData.restrictions.requiresApproval}
            onChange={(e) => setFormData({
              ...formData,
              restrictions: { ...formData.restrictions, requiresApproval: e.target.checked }
            })}
          />
        </Stack>

        <Divider />

        {/* Instructions Section */}
        <FormField label="Instructions d'utilisation">
          <Textarea
            value={formData.instructions}
            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
            placeholder="Instructions pour les utilisateurs de la salle..."
            rows={3}
          />
        </FormField>
      </Stack>
    </Modal>
  );
}
