import React, { useState, useEffect, useMemo } from 'react';
import {
  Package,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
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
  BarChart3,
  Eye,
  QrCode,
  Download,
  Wrench,
  XCircle,
  Camera,
  Thermometer,
  RefreshCw,
  Building2,
  History,
  DollarSign,
  Info,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  EmptyState,
  LoadingSpinner,
  Modal,
  Button,
  IconButton,
  Badge,
  Grid,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  LabelValue,
  ActionBar,
  Title,
  InfoRow,
  Divider,
  Center,
  DataList,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
} from '../../../components/ui';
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


function InventoryCard({ item, onView, onEdit, onDelete }) {
  const category = CATEGORIES.find(c => c.id === item.category);
  const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.operational;
  const condition = CONDITION_CONFIG[item.condition] || CONDITION_CONFIG.good;
  const CategoryIcon = category?.icon || Box;

  return (
    <Card bordered hover className="group">
      <CardHeader>
        <Flex justify="between" align="start">
          <Inline gap={3}>
            <Center className={`w-11 h-11 ${category?.color} rounded-xl`}>
              <CategoryIcon size={14} strokeWidth={1.5} />
            </Center>
            <Stack gap={0}>
              <Title className="group-hover:text-primary-600 transition-colors">
                {item.name}
              </Title>
              <Badge variant="default" size="sm">{item.code}</Badge>
            </Stack>
          </Inline>
          <Badge className={`px-2.5 py-1 rounded-lg ${status.color}`}>
            {status.label}
          </Badge>
        </Flex>
      </CardHeader>

      <CardContent>
        <Stack gap={2}>
          {item.roomName && (
            <InfoRow icon={MapPin}>{item.roomName}</InfoRow>
          )}
          {item.brand && (
            <InfoRow icon={Tag}>
              {item.brand} {item.model && `- ${item.model}`}
            </InfoRow>
          )}
          <InfoRow icon={Info}>
            <Badge className={`px-2 py-0.5 rounded-lg ${condition.color}`}>
              {condition.label}
            </Badge>
          </InfoRow>
        </Stack>
      </CardContent>

      <CardFooter>
        <Flex justify="between" className="w-full">
          {item.purchasePrice ? (
            <Title>{item.purchasePrice.toLocaleString()} FCFA</Title>
          ) : (
            <Badge variant="default">-</Badge>
          )}
          <Inline gap={1}>
            <IconButton icon={Eye} onClick={() => onView(item)} />
            <IconButton icon={Edit} onClick={() => onEdit(item)} />
            <IconButton icon={Trash2} variant="danger-ghost" onClick={() => onDelete(item._id)} />
          </Inline>
        </Flex>
      </CardFooter>
    </Card>
  );
}

function InventoryDetailModal({ item, onClose }) {
  const category = CATEGORIES.find(c => c.id === item.category);
  const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.operational;
  const condition = CONDITION_CONFIG[item.condition] || CONDITION_CONFIG.good;
  const CategoryIcon = category?.icon || Box;
  const StatusIcon = status.icon;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <Flex gap={4}>
          <Center className={`w-14 h-14 ${category?.color} rounded-lg`}>
            <CategoryIcon size={14} strokeWidth={1.5} />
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
        {/* Statut et condition */}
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

        {/* Informations generales */}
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

        {/* Localisation */}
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

        {/* Informations financieres */}
        <Divider />
        <Stack gap={3}>
          <Inline gap={2}>
            <DollarSign size={14} strokeWidth={1.5} className="text-gray-400" />
            <Title>Informations financieres</Title>
          </Inline>
          <ContentGrid columns={2}>
            {item.purchasePrice && (
              <LabelValue
                label="Prix d achat"
                value={<span className="font-semibold">{item.purchasePrice.toLocaleString()} FCFA</span>}
              />
            )}
            {item.purchaseDate && (
              <LabelValue
                label="Date d achat"
                value={new Date(item.purchaseDate).toLocaleDateString('fr-FR')}
              />
            )}
            {item.supplier && <LabelValue label="Fournisseur" value={item.supplier} />}
            {item.depreciation && (
              <Stack gap={1}>
                <LabelValue
                  label="Valeur actuelle estimee"
                  value={`${item.depreciation.currentValue?.toLocaleString()} FCFA`}
                />
                <Badge variant="default" size="sm">Depreciation: {item.depreciation.rate}%</Badge>
              </Stack>
            )}
          </ContentGrid>
        </Stack>

        {/* Maintenance */}
        {(item.lastMaintenanceDate || item.nextMaintenanceDate) && (
          <>
            <Divider />
            <Stack gap={3}>
              <Inline gap={2}>
                <Wrench size={14} strokeWidth={1.5} className="text-gray-400" />
                <Title>Maintenance</Title>
              </Inline>
              <ContentGrid columns={2}>
                {item.lastMaintenanceDate && (
                  <LabelValue
                    label="Derniere maintenance"
                    value={new Date(item.lastMaintenanceDate).toLocaleDateString('fr-FR')}
                  />
                )}
                {item.nextMaintenanceDate && (
                  <Card className={item.maintenanceDue ? 'bg-amber-500/10 p-2 rounded-lg' : ''}>
                    <LabelValue
                      label="Prochaine maintenance"
                      value={
                        <Inline gap={2}>
                          <span className={item.maintenanceDue ? 'text-amber-600' : ''}>
                            {new Date(item.nextMaintenanceDate).toLocaleDateString('fr-FR')}
                          </span>
                          {item.maintenanceDue && <Badge variant="warning" size="sm">(due)</Badge>}
                        </Inline>
                      }
                    />
                  </Card>
                )}
              </ContentGrid>
            </Stack>
          </>
        )}

        {/* Notes */}
        {item.notes && (
          <>
            <Divider />
            <LabelValue label="Notes" value={item.notes} />
          </>
        )}

        {/* Historique des mouvements */}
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

function AddItemModal({ onClose, onSave, editItem, rooms, isSubmitting }) {
  const [formData, setFormData] = useState(() => {
    if (editItem) {
      // Handle populated roomId (could be an object from MongoDB populate)
      let roomIdValue = editItem.roomId;
      if (roomIdValue && typeof roomIdValue === 'object') {
        roomIdValue = roomIdValue._id || roomIdValue.id;
      }

      return {
        ...editItem,
        // Ensure roomId is a string ID, not a populated object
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

  const handleRoomChange = (roomId) => {
    if (!roomId) {
      // Use functional update to avoid stale closure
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

    // Prepare data, removing empty optional fields that have enum validation
    const dataToSave = {
      ...formData,
      purchasePrice: parseInt(formData.purchasePrice) || 0,
      quantity: parseInt(formData.quantity) || 1,
    };

    // Remove empty 'type' field to avoid enum validation error
    if (!dataToSave.type || dataToSave.type === '') {
      delete dataToSave.type;
    }

    // Clean up room-related fields when no room is selected
    if (!dataToSave.roomId || dataToSave.roomId === '') {
      dataToSave.roomId = null;
      dataToSave.roomCode = null;
      dataToSave.roomName = null;
      dataToSave.buildingId = null;
      dataToSave.buildingName = null;
      dataToSave.floor = null;
    }

    await onSave(dataToSave);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={editItem ? 'Modifier l equipement' : 'Nouvel equipement'}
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
          {/* Informations de base */}
          <Stack gap={4}>
            <Title>Informations de base</Title>

            <FormField label="Nom de l equipement" required>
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

          {/* Marque et modele */}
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

          {/* Localisation */}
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

          {/* Informations d achat */}
          <Stack gap={4}>
            <Title>Informations d achat</Title>
            <ContentGrid columns={3}>
              <FormField label="Date d achat">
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

          {/* Notes */}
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

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Fetch inventory and rooms on mount
  useEffect(() => {
    fetchData(true);
  }, []);

  const fetchData = async (showLoading = false) => {
    if (showLoading) {
      setLoading(true);
    }
    try {
      const [inventoryData, roomsData, statsData] = await Promise.all([
        apiService.getInventory(),
        apiService.getRooms(),
        apiService.getInventoryStats(),
      ]);
      setInventory(inventoryData || []);
      setRooms(roomsData || []);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching inventory data:', error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = searchQuery === '' ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.serialNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.brand?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
      const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [inventory, searchQuery, filterCategory, filterStatus]);

  const handleSave = async (itemData) => {
    setIsSubmitting(true);
    try {
      if (editItem) {
        await apiService.updateInventoryItem(editItem._id, itemData);
      } else {
        await apiService.createInventoryItem(itemData);
      }
      await fetchData(); // Refresh data
      setEditItem(null);
      setShowAddModal(false);
    } catch (error) {
      console.error('Error saving inventory item:', error);
      alert(error.message || 'Erreur lors de l enregistrement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Etes-vous sur de vouloir supprimer cet equipement ?')) return;

    try {
      await apiService.deleteInventoryItem(id);
      await fetchData(); // Refresh data
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      alert(error.message || 'Erreur lors de la suppression');
    }
  };

  const computedStats = useMemo(() => {
    if (stats) {
      return {
        total: stats.totalItems || 0,
        operational: stats.byStatus?.find(s => s._id === 'operational')?.count || 0,
        maintenance: (stats.byStatus?.find(s => s._id === 'maintenance')?.count || 0) +
          (stats.byStatus?.find(s => s._id === 'repair')?.count || 0),
        totalValue: stats.totalValue || 0,
        maintenanceDue: stats.maintenanceDue || 0,
      };
    }
    // Fallback calculation from local data
    return {
      total: inventory.reduce((sum, i) => sum + (i.quantity || 1), 0),
      operational: inventory.filter(i => i.status === 'operational').reduce((sum, i) => sum + (i.quantity || 1), 0),
      maintenance: inventory.filter(i => ['maintenance', 'repair'].includes(i.status)).reduce((sum, i) => sum + (i.quantity || 1), 0),
      totalValue: inventory.reduce((sum, i) => sum + ((i.purchasePrice || 0) * (i.quantity || 1)), 0),
    };
  }, [stats, inventory]);

  if (loading) {
    return (
      <Page>
        <Center className="h-64">
          <Inline gap={3}>
            <LoadingSpinner size="md" />
            <span className="text-gray-600">Chargement de l inventaire...</span>
          </Inline>
        </Center>
      </Page>
    );
  }

  // Build filter options for FilterSelect components
  const categoryOptions = [
    { value: 'all', label: 'Toutes categories' },
    ...CATEGORIES.map(c => ({ value: c.id, label: c.label }))
  ];

  const statusOptions = [
    { value: 'all', label: 'Tous statuts' },
    ...Object.entries(STATUS_CONFIG).map(([key, val]) => ({ value: key, label: val.label }))
  ];

  return (
    <Page>
      {/* Page Header */}
      <PageHeader
        title="Inventaire"
        subtitle="Gestion des equipements et actifs"
        actions={
          <Inline gap={2}>
            <Button
              icon={RefreshCw}
              variant="secondary"
              onClick={() => fetchData(true)}
            >
              Actualiser
            </Button>
            <Button icon={Download} variant="secondary">
              Exporter
            </Button>
            <Button
              icon={Plus}
              variant="primary-solid"
              onClick={() => { setEditItem(null); setShowAddModal(true); }}
            >
              Ajouter
            </Button>
          </Inline>
        }
      />

      {/* Stats */}
      <StatsGrid columns={4}>
        <StatCard
          icon={Package}
          label="Total equipements"
          value={computedStats.total}
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Operationnels"
          value={computedStats.operational}
          color="green"
        />
        <StatCard
          icon={Wrench}
          label="En maintenance"
          value={computedStats.maintenance}
          color="orange"
          subValue={computedStats.maintenanceDue ? `${computedStats.maintenanceDue} en retard` : undefined}
        />
        <StatCard
          icon={BarChart3}
          label="Valeur totale"
          value={computedStats.totalValue > 1000000
            ? `${(computedStats.totalValue / 1000000).toFixed(1)}M FCFA`
            : `${(computedStats.totalValue / 1000).toFixed(0)}K FCFA`
          }
          color="purple"
        />
      </StatsGrid>

      {/* Filter Bar */}
      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher par nom, code, marque..."
      >
        <FilterSelect
          value={filterCategory}
          onChange={setFilterCategory}
          options={categoryOptions}
        />
        <FilterSelect
          value={filterStatus}
          onChange={setFilterStatus}
          options={statusOptions}
        />
      </FilterBar>

      {/* Inventory Grid */}
      {filteredInventory.length > 0 ? (
        <Grid columns={4} gap={4}>
          {filteredInventory.map(item => (
            <InventoryCard
              key={item._id}
              item={item}
              onView={setSelectedItem}
              onEdit={(item) => { setEditItem(item); setShowAddModal(true); }}
              onDelete={handleDelete}
            />
          ))}
        </Grid>
      ) : (
        <EmptyState
          icon={Package}
          title="Aucun equipement trouve"
          description={
            searchQuery || filterCategory !== 'all' || filterStatus !== 'all'
              ? 'Aucun equipement ne correspond a vos criteres de recherche.'
              : 'Ajoutez votre premier equipement pour commencer.'
          }
          action={!searchQuery && filterCategory === 'all' && filterStatus === 'all'
            ? () => { setEditItem(null); setShowAddModal(true); }
            : undefined
          }
          actionLabel="Ajouter un equipement"
          actionIcon={Plus}
        />
      )}

      {/* Modals */}
      {selectedItem && (
        <InventoryDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {showAddModal && (
        <AddItemModal
          editItem={editItem}
          rooms={rooms}
          isSubmitting={isSubmitting}
          onClose={() => { setShowAddModal(false); setEditItem(null); }}
          onSave={handleSave}
        />
      )}
    </Page>
  );
}
