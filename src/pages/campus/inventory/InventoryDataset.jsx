import React, { useState, useEffect } from 'react';
import { Dataset } from '../../../components/dataset';
import {
  Modal,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Button,
  ActionBar,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  Title,
  Badge,
  Divider,
  Center,
  LabelValue,
  Card,
} from '../../../components/ui';
import {
  Package,
  Monitor,
  Laptop,
  Printer,
  Wifi,
  Server,
  Tv,
  Speaker,
  Armchair,
  Box,
  Tag,
  MapPin,
  CheckCircle,
  Clock,
  Wrench,
  XCircle,
  Camera,
  Thermometer,
  DollarSign,
  Info,
  Building2,
  History,
  QrCode,
} from 'lucide-react';
import apiService from '../../../services/apiService';

// Categories matching backend Inventory model
const CATEGORIES = [
  { id: 'computer', label: 'Ordinateurs', icon: Monitor, color: 'bg-blue-500/10 text-blue-600' },
  { id: 'laptop', label: 'Portables', icon: Laptop, color: 'bg-indigo-500/10 text-indigo-600' },
  { id: 'printer', label: 'Imprimantes', icon: Printer, color: 'bg-gray-500/10 text-gray-600' },
  { id: 'projector', label: 'Videoprojecteurs', icon: Monitor, color: 'bg-purple-500/10 text-purple-600' },
  { id: 'screen', label: 'Ecrans', icon: Tv, color: 'bg-cyan-500/10 text-cyan-600' },
  { id: 'network', label: 'Reseau', icon: Wifi, color: 'bg-green-500/10 text-green-600' },
  { id: 'server', label: 'Serveurs', icon: Server, color: 'bg-slate-500/10 text-slate-600' },
  { id: 'audiovisual', label: 'Audiovisuel', icon: Speaker, color: 'bg-pink-500/10 text-pink-600' },
  { id: 'climate', label: 'Climatisation', icon: Thermometer, color: 'bg-sky-500/10 text-sky-600' },
  { id: 'furniture', label: 'Mobilier', icon: Armchair, color: 'bg-amber-500/10 text-amber-600' },
  { id: 'whiteboard', label: 'Tableaux', icon: Monitor, color: 'bg-emerald-500/10 text-emerald-600' },
  { id: 'security', label: 'Securite', icon: Camera, color: 'bg-red-500/10 text-red-600' },
  { id: 'other', label: 'Autres', icon: Box, color: 'bg-gray-500/10 text-gray-600' },
];

// Status config matching backend
const STATUS_CONFIG = {
  operational: { label: 'Operationnel', color: 'bg-emerald-500/10 text-emerald-600', icon: CheckCircle },
  in_use: { label: 'En utilisation', color: 'bg-blue-500/10 text-blue-600', icon: Clock },
  maintenance: { label: 'Maintenance', color: 'bg-amber-500/10 text-amber-600', icon: Wrench },
  repair: { label: 'En reparation', color: 'bg-orange-500/10 text-orange-600', icon: Wrench },
  broken: { label: 'Hors service', color: 'bg-red-500/10 text-red-600', icon: XCircle },
  retired: { label: 'Retire', color: 'bg-gray-500/10 text-gray-600', icon: XCircle },
  storage: { label: 'Stockage', color: 'bg-slate-500/10 text-slate-600', icon: Package },
};

// Condition config
const CONDITION_CONFIG = {
  new: { label: 'Neuf', color: 'bg-emerald-500/10 text-emerald-600' },
  excellent: { label: 'Excellent', color: 'bg-green-500/10 text-green-600' },
  good: { label: 'Bon', color: 'bg-blue-500/10 text-blue-600' },
  fair: { label: 'Correct', color: 'bg-amber-500/10 text-amber-600' },
  poor: { label: 'Mauvais', color: 'bg-orange-500/10 text-orange-600' },
  damaged: { label: 'Endommage', color: 'bg-red-500/10 text-red-600' },
};

/**
 * Inventory Detail Modal
 */
function InventoryDetailModal({ isOpen, data: item, onClose }) {
  if (!item) return null;

  const category = CATEGORIES.find(c => c.id === item.category);
  const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.operational;
  const condition = CONDITION_CONFIG[item.condition] || CONDITION_CONFIG.good;
  const CategoryIcon = category?.icon || Box;
  const StatusIcon = status.icon;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <Flex gap={4}>
          <Center className={`w-14 h-14 ${category?.color} rounded-lg`}>
            <CategoryIcon size={20} strokeWidth={1.5} />
          </Center>
          <Stack gap={0}>
            <span className="text-xl font-semibold text-gray-900">{item.name}</span>
            <Badge variant="default">{item.code}</Badge>
          </Stack>
        </Flex>
      }
      size="lg"
      footer={
        <ActionBar align="between" className="w-full">
          <Button icon={QrCode} variant="secondary">
            Generer QR Code
          </Button>
          <Button onClick={onClose}>
            Fermer
          </Button>
        </ActionBar>
      }
    >
      <Stack gap={6}>
        <ContentGrid columns={2}>
          <Stack gap={2}>
            <Title>Statut</Title>
            <Inline>
              <Badge className={`px-3 py-1.5 rounded-lg ${status.color}`}>
                <Inline gap={1}>
                  <StatusIcon size={14} strokeWidth={1.5} />
                  {status.label}
                </Inline>
              </Badge>
            </Inline>
          </Stack>
          <Stack gap={2}>
            <Title>Condition</Title>
            <Badge className={`px-3 py-1.5 rounded-lg ${condition.color}`}>
              {condition.label}
            </Badge>
          </Stack>
        </ContentGrid>

        <Divider />

        <Stack gap={3}>
          <Inline gap={2}>
            <Info size={14} strokeWidth={1.5} className="text-gray-400" />
            <Title>Informations generales</Title>
          </Inline>
          <ContentGrid columns={2}>
            <LabelValue label="Categorie" value={category?.label || item.category} />
            {item.brand && <LabelValue label="Marque" value={item.brand} />}
            {item.model && <LabelValue label="Modele" value={item.model} />}
            {item.serialNumber && <LabelValue label="N de serie" value={item.serialNumber} />}
          </ContentGrid>
        </Stack>

        {(item.roomName || item.buildingName) && (
          <>
            <Divider />
            <Stack gap={3}>
              <Inline gap={2}>
                <Building2 size={14} strokeWidth={1.5} className="text-gray-400" />
                <Title>Localisation</Title>
              </Inline>
              <ContentGrid columns={2}>
                {item.buildingName && <LabelValue label="Batiment" value={item.buildingName} />}
                {item.roomName && <LabelValue label="Salle" value={item.roomName} />}
                {item.floor && <LabelValue label="Etage" value={item.floor} />}
              </ContentGrid>
            </Stack>
          </>
        )}

        <Divider />
        <Stack gap={3}>
          <Inline gap={2}>
            <DollarSign size={14} strokeWidth={1.5} className="text-gray-400" />
            <Title>Informations financieres</Title>
          </Inline>
          <ContentGrid columns={2}>
            {item.purchasePrice && (
              <LabelValue
                label="Prix d'achat"
                value={<span className="font-semibold">{item.purchasePrice.toLocaleString()} FCFA</span>}
              />
            )}
            {item.purchaseDate && (
              <LabelValue
                label="Date d'achat"
                value={new Date(item.purchaseDate).toLocaleDateString('fr-FR')}
              />
            )}
            {item.supplier && <LabelValue label="Fournisseur" value={item.supplier} />}
          </ContentGrid>
        </Stack>

        {item.notes && (
          <>
            <Divider />
            <LabelValue label="Notes" value={item.notes} />
          </>
        )}

        {item.movementHistory && item.movementHistory.length > 0 && (
          <>
            <Divider />
            <Stack gap={3}>
              <Inline gap={2}>
                <History size={14} strokeWidth={1.5} className="text-gray-400" />
                <Title>Historique des mouvements</Title>
              </Inline>
              <Stack gap={2} className="max-h-40 overflow-y-auto">
                {item.movementHistory.slice().reverse().map((movement, idx) => (
                  <Card key={idx} bordered className="p-3">
                    <Flex justify="between">
                      <Badge variant="default">
                        {movement.fromRoom} - {movement.toRoom}
                      </Badge>
                      <Badge variant="default" size="sm">
                        {new Date(movement.date).toLocaleDateString('fr-FR')}
                      </Badge>
                    </Flex>
                    {movement.reason && (
                      <Badge variant="default" size="sm" className="mt-1">
                        {movement.reason}
                      </Badge>
                    )}
                  </Card>
                ))}
              </Stack>
            </Stack>
          </>
        )}
      </Stack>
    </Modal>
  );
}

/**
 * Inventory Edit Modal
 */
function InventoryModal({ isOpen, data: editItem, onClose, onSave }) {
  const [rooms, setRooms] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState(() => {
    if (editItem) {
      let roomIdValue = editItem.roomId;
      if (roomIdValue && typeof roomIdValue === 'object') {
        roomIdValue = roomIdValue._id || roomIdValue.id;
      }

      return {
        ...editItem,
        roomId: roomIdValue || '',
        purchaseDate: editItem.purchaseDate ? new Date(editItem.purchaseDate).toISOString().split('T')[0] : '',
        purchasePrice: editItem.purchasePrice || '',
      };
    }
    return {
      name: '',
      category: 'computer',
      type: '',
      brand: '',
      model: '',
      serialNumber: '',
      status: 'operational',
      condition: 'good',
      roomId: '',
      roomCode: '',
      roomName: '',
      buildingId: '',
      buildingName: '',
      floor: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      purchasePrice: '',
      supplier: '',
      isFixedEquipment: false,
      isReservable: false,
      quantity: 1,
      notes: '',
    };
  });

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await apiService.getRooms();
        setRooms(data || []);
      } catch (error) {
        console.error('Error fetching rooms:', error);
      }
    };
    fetchRooms();
  }, []);

  useEffect(() => {
    if (editItem) {
      let roomIdValue = editItem.roomId;
      if (roomIdValue && typeof roomIdValue === 'object') {
        roomIdValue = roomIdValue._id || roomIdValue.id;
      }

      setFormData({
        ...editItem,
        roomId: roomIdValue || '',
        purchaseDate: editItem.purchaseDate ? new Date(editItem.purchaseDate).toISOString().split('T')[0] : '',
        purchasePrice: editItem.purchasePrice || '',
      });
    } else {
      setFormData({
        name: '',
        category: 'computer',
        type: '',
        brand: '',
        model: '',
        serialNumber: '',
        status: 'operational',
        condition: 'good',
        roomId: '',
        roomCode: '',
        roomName: '',
        buildingId: '',
        buildingName: '',
        floor: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        purchasePrice: '',
        supplier: '',
        isFixedEquipment: false,
        isReservable: false,
        quantity: 1,
        notes: '',
      });
    }
  }, [editItem]);

  const handleRoomChange = (roomId) => {
    if (!roomId) {
      setFormData(prev => ({
        ...prev,
        roomId: null,
        roomCode: null,
        roomName: null,
        buildingId: null,
        buildingName: null,
        floor: null,
      }));
    } else {
      const room = rooms.find(r => r._id === roomId || r.id === roomId);
      if (room) {
        setFormData(prev => ({
          ...prev,
          roomId: room._id || room.id,
          roomCode: room.code,
          roomName: room.name,
          buildingId: room.buildingId || '',
          buildingName: room.building,
          floor: room.floor || '',
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const dataToSave = {
        ...formData,
        purchasePrice: parseInt(formData.purchasePrice) || 0,
        quantity: parseInt(formData.quantity) || 1,
      };

      if (!dataToSave.type || dataToSave.type === '') {
        delete dataToSave.type;
      }

      if (!dataToSave.roomId || dataToSave.roomId === '') {
        dataToSave.roomId = null;
        dataToSave.roomCode = null;
        dataToSave.roomName = null;
        dataToSave.buildingId = null;
        dataToSave.buildingName = null;
        dataToSave.floor = null;
      }

      await onSave(dataToSave);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editItem ? 'Modifier l\'equipement' : 'Nouvel equipement'}
      size="lg"
      footer={
        <ActionBar>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="primary-solid"
            onClick={handleSubmit}
            loading={isSubmitting}
          >
            {editItem ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          <Stack gap={4}>
            <Title>Informations de base</Title>

            <FormField label="Nom de l'equipement" required>
              <Input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: MacBook Pro 14"
              />
            </FormField>

            <ContentGrid columns={2}>
              <FormField label="Categorie" required>
                <Select
                  fullWidth
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Statut" required>
                <Select
                  fullWidth
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </Select>
              </FormField>
            </ContentGrid>

            <ContentGrid columns={2}>
              <FormField label="Condition">
                <Select
                  fullWidth
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                >
                  {Object.entries(CONDITION_CONFIG).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Quantite">
                <Input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </FormField>
            </ContentGrid>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Title>Marque et modele</Title>
            <ContentGrid columns={3}>
              <FormField label="Marque">
                <Input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="Ex: Apple"
                />
              </FormField>
              <FormField label="Modele">
                <Input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="Ex: Pro 14"
                />
              </FormField>
              <FormField label="N de serie">
                <Input
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  placeholder="Ex: SN-2023-001"
                />
              </FormField>
            </ContentGrid>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Title>Localisation</Title>
            <FormField label="Salle">
              <Select
                fullWidth
                value={formData.roomId || ''}
                onChange={(e) => handleRoomChange(e.target.value)}
              >
                <option value="">Non assigne (stockage)</option>
                {rooms.map(room => (
                  <option key={room._id || room.id} value={room._id || room.id}>
                    {room.name} ({room.code}) - {room.building}
                  </option>
                ))}
              </Select>
            </FormField>

            <Inline gap={6}>
              <Checkbox
                label="Equipement fixe (installe dans la salle)"
                checked={formData.isFixedEquipment}
                onChange={(e) => setFormData({ ...formData, isFixedEquipment: e.target.checked })}
              />
              <Checkbox
                label="Reservable"
                checked={formData.isReservable}
                onChange={(e) => setFormData({ ...formData, isReservable: e.target.checked })}
              />
            </Inline>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Title>Informations d'achat</Title>
            <ContentGrid columns={3}>
              <FormField label="Date d'achat">
                <Input
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                />
              </FormField>
              <FormField label="Prix (FCFA)">
                <Input
                  type="number"
                  value={formData.purchasePrice}
                  onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                  placeholder="0"
                />
              </FormField>
              <FormField label="Fournisseur">
                <Input
                  type="text"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="Ex: Tech CI"
                />
              </FormField>
            </ContentGrid>
          </Stack>

          <Divider />

          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              placeholder="Informations supplementaires..."
            />
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

/**
 * InventoryDataset - Inventory page using the generic Dataset component
 */
export default function InventoryDataset() {
  return (
    <Dataset
      configId="inventory"
      modals={{
        InventoryModal,
        InventoryDetailModal,
      }}
    />
  );
}
