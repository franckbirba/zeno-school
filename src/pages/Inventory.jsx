import React, { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle,
  Clock,
  Monitor,
  Laptop,
  Printer,
  Wifi,
  Server,
  Projector,
  Armchair,
  Box,
  Tag,
  MapPin,
  Calendar,
  BarChart3,
  Eye,
  QrCode,
  Download
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

const CATEGORIES = [
  { id: 'computer', label: 'Ordinateurs', icon: Monitor, color: 'bg-blue-100 text-blue-600' },
  { id: 'laptop', label: 'Laptops', icon: Laptop, color: 'bg-purple-100 text-purple-600' },
  { id: 'printer', label: 'Imprimantes', icon: Printer, color: 'bg-green-100 text-green-600' },
  { id: 'network', label: 'Réseau', icon: Wifi, color: 'bg-orange-100 text-orange-600' },
  { id: 'server', label: 'Serveurs', icon: Server, color: 'bg-red-100 text-red-600' },
  { id: 'projector', label: 'Projecteurs', icon: Projector, color: 'bg-yellow-100 text-yellow-600' },
  { id: 'furniture', label: 'Mobilier', icon: Armchair, color: 'bg-pink-100 text-pink-600' },
  { id: 'other', label: 'Autres', icon: Box, color: 'bg-gray-100 text-gray-600' },
];

const LOCATIONS = [
  'Salle de cours 101',
  'Salle de cours 102',
  'Salle de cours 103',
  'Labo informatique A',
  'Labo informatique B',
  'Salle de réunion',
  'Administration',
  'Accueil',
  'Stockage',
];

const STATUS_CONFIG = {
  available: { label: 'Disponible', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  in_use: { label: 'En utilisation', color: 'bg-blue-100 text-blue-700', icon: Clock },
  maintenance: { label: 'En maintenance', color: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
  out_of_order: { label: 'Hors service', color: 'bg-red-100 text-red-700', icon: AlertTriangle },
};

// Mock inventory data
const initialInventory = [
  { id: 1, name: 'iMac 27" 2023', category: 'computer', location: 'Labo informatique A', status: 'in_use', serialNumber: 'IMAC-2023-001', purchaseDate: '2023-09-01', value: 1500000, notes: 'Poste développeur #1' },
  { id: 2, name: 'iMac 27" 2023', category: 'computer', location: 'Labo informatique A', status: 'in_use', serialNumber: 'IMAC-2023-002', purchaseDate: '2023-09-01', value: 1500000, notes: 'Poste développeur #2' },
  { id: 3, name: 'MacBook Pro 14"', category: 'laptop', location: 'Administration', status: 'in_use', serialNumber: 'MBP-2023-001', purchaseDate: '2023-06-15', value: 2000000, notes: 'Laptop direction' },
  { id: 4, name: 'Dell XPS 15', category: 'laptop', location: 'Salle de cours 101', status: 'available', serialNumber: 'DELL-2022-005', purchaseDate: '2022-01-10', value: 800000, notes: '' },
  { id: 5, name: 'HP LaserJet Pro', category: 'printer', location: 'Administration', status: 'available', serialNumber: 'HP-PRN-001', purchaseDate: '2022-03-20', value: 350000, notes: 'Imprimante principale' },
  { id: 6, name: 'Epson EB-X51', category: 'projector', location: 'Salle de cours 101', status: 'available', serialNumber: 'EPS-PRJ-001', purchaseDate: '2021-09-01', value: 450000, notes: '' },
  { id: 7, name: 'Epson EB-X51', category: 'projector', location: 'Salle de cours 102', status: 'maintenance', serialNumber: 'EPS-PRJ-002', purchaseDate: '2021-09-01', value: 450000, notes: 'Lampe à remplacer' },
  { id: 8, name: 'Switch Cisco 24 ports', category: 'network', location: 'Labo informatique A', status: 'in_use', serialNumber: 'CSC-SW-001', purchaseDate: '2022-06-01', value: 250000, notes: '' },
  { id: 9, name: 'Routeur Ubiquiti', category: 'network', location: 'Administration', status: 'in_use', serialNumber: 'UBQ-RT-001', purchaseDate: '2022-06-01', value: 180000, notes: 'Routeur principal' },
  { id: 10, name: 'Serveur Dell PowerEdge', category: 'server', location: 'Labo informatique B', status: 'in_use', serialNumber: 'DELL-SRV-001', purchaseDate: '2023-01-15', value: 3500000, notes: 'Serveur de développement' },
  { id: 11, name: 'Bureau ergonomique', category: 'furniture', location: 'Administration', status: 'in_use', serialNumber: 'FRN-DSK-001', purchaseDate: '2021-01-01', value: 150000, notes: '' },
  { id: 12, name: 'Chaise ergonomique', category: 'furniture', location: 'Labo informatique A', status: 'out_of_order', serialNumber: 'FRN-CHR-015', purchaseDate: '2020-09-01', value: 80000, notes: 'À remplacer - roulettes cassées' },
];

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function InventoryCard({ item, onView, onEdit, onDelete }) {
  const category = CATEGORIES.find(c => c.id === item.category);
  const status = STATUS_CONFIG[item.status];
  const CategoryIcon = category?.icon || Box;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 ${category?.color} rounded-xl flex items-center justify-center`}>
            <CategoryIcon size={24} />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {item.name}
            </h4>
            <p className="text-xs text-gray-500">{item.serialNumber}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-gray-400" />
          <span>{item.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Tag size={14} className="text-gray-400" />
          <span>{category?.label}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-gray-400" />
          <span>Acquis le {new Date(item.purchaseDate).toLocaleDateString('fr-FR')}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <span className="text-sm font-semibold text-gray-900">
          {item.value.toLocaleString()} FCFA
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onView(item)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Eye size={16} className="text-gray-500" />
          </button>
          <button
            onClick={() => onEdit(item)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Edit size={16} className="text-gray-500" />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={16} className="text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

function InventoryDetailModal({ item, onClose }) {
  const category = CATEGORIES.find(c => c.id === item.category);
  const status = STATUS_CONFIG[item.status];
  const CategoryIcon = category?.icon || Box;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${category?.color} rounded-2xl flex items-center justify-center`}>
                <CategoryIcon size={32} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{item.name}</h2>
                <p className="text-gray-500">{item.serialNumber}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Statut</p>
              <span className={`inline-flex items-center gap-1.5 mt-1 px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                {status.label}
              </span>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Catégorie</p>
              <p className="font-medium text-gray-900 mt-1">{category?.label}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Emplacement</p>
              <p className="font-medium text-gray-900 mt-1">{item.location}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Date d'achat</p>
              <p className="font-medium text-gray-900 mt-1">
                {new Date(item.purchaseDate).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl">
            <p className="text-sm text-gray-500">Valeur</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{item.value.toLocaleString()} FCFA</p>
          </div>

          {item.notes && (
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Notes</p>
              <p className="text-gray-700 mt-1">{item.notes}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
              <QrCode size={18} />
              Générer QR Code
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddItemModal({ onClose, onAdd, editItem }) {
  const [formData, setFormData] = useState(editItem || {
    name: '',
    category: 'computer',
    location: LOCATIONS[0],
    status: 'available',
    serialNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    value: '',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      ...formData,
      id: editItem?.id || `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      value: parseInt(formData.value) || 0
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {editItem ? 'Modifier l\'équipement' : 'Nouvel équipement'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'équipement *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: MacBook Pro 14"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Statut *</label>
              <select
                required
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Emplacement *</label>
            <select
              required
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {LOCATIONS.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de série *</label>
            <input
              type="text"
              required
              value={formData.serialNumber}
              onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
              placeholder="Ex: SN-2023-001"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date d'achat *</label>
              <input
                type="date"
                required
                value={formData.purchaseDate}
                onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valeur (FCFA) *</label>
              <input
                type="number"
                required
                value={formData.value}
                onChange={(e) => setFormData({...formData, value: e.target.value})}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={2}
              placeholder="Informations supplémentaires..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {editItem ? 'Enregistrer' : 'Ajouter'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useAppStore();
  const [selectedItem, setSelectedItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  // Initialize inventory if store is empty
  const initRef = React.useRef(false);
  React.useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    if (inventory.length === 0) {
      initialInventory.forEach(item => addInventoryItem(item));
    }
  }, []);

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = searchQuery === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleAddOrUpdate = (item) => {
    if (editItem) {
      updateInventoryItem(item.id, item);
    } else {
      addInventoryItem(item);
    }
    setEditItem(null);
    setShowAddModal(false);
  };

  const handleDelete = (id) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet équipement ?')) {
      deleteInventoryItem(id);
    }
  };

  const stats = {
    total: inventory.length,
    available: inventory.filter(i => i.status === 'available').length,
    maintenance: inventory.filter(i => i.status === 'maintenance').length,
    totalValue: inventory.reduce((sum, i) => sum + i.value, 0),
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Package}
          label="Total équipements"
          value={stats.total}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Disponibles"
          value={stats.available}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={AlertTriangle}
          label="En maintenance"
          value={stats.maintenance}
          color="bg-orange-100 text-orange-600"
        />
        <StatCard
          icon={BarChart3}
          label="Valeur totale"
          value={`${(stats.totalValue / 1000000).toFixed(1)}M FCFA`}
          color="bg-purple-100 text-purple-600"
        />
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Toutes catégories</option>
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Tous statuts</option>
              {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
              <Download size={18} />
              Exporter
            </button>
            <button
              onClick={() => { setEditItem(null); setShowAddModal(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
            >
              <Plus size={18} />
              Ajouter
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredInventory.map(item => (
          <InventoryCard
            key={item.id}
            item={item}
            onView={setSelectedItem}
            onEdit={(item) => { setEditItem(item); setShowAddModal(true); }}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {filteredInventory.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center">
          <Package className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun équipement trouvé</h3>
          <p className="text-gray-500 mb-4">Ajoutez votre premier équipement pour commencer.</p>
          <button
            onClick={() => { setEditItem(null); setShowAddModal(true); }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
          >
            <Plus size={18} />
            Ajouter un équipement
          </button>
        </div>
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
          onClose={() => { setShowAddModal(false); setEditItem(null); }}
          onAdd={handleAddOrUpdate}
        />
      )}
    </div>
  );
}
