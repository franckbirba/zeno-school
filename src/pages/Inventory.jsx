import React, { useState, useEffect, useMemo } from 'react';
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
  Tv,
  Speaker,
  Armchair,
  Box,
  Tag,
  MapPin,
  Calendar,
  BarChart3,
  Eye,
  QrCode,
  Download,
  Loader2,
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
import apiService from '../services/apiService';

// Categories matching backend Inventory model
const CATEGORIES = [
  { id: 'computer', label: 'Ordinateurs', icon: Monitor, color: 'bg-blue-100 text-blue-600' },
  { id: 'laptop', label: 'Portables', icon: Laptop, color: 'bg-indigo-100 text-indigo-600' },
  { id: 'printer', label: 'Imprimantes', icon: Printer, color: 'bg-gray-100 text-gray-600' },
  { id: 'projector', label: 'Vidéoprojecteurs', icon: Monitor, color: 'bg-purple-100 text-purple-600' },
  { id: 'screen', label: 'Écrans', icon: Tv, color: 'bg-cyan-100 text-cyan-600' },
  { id: 'network', label: 'Réseau', icon: Wifi, color: 'bg-green-100 text-green-600' },
  { id: 'server', label: 'Serveurs', icon: Server, color: 'bg-slate-100 text-slate-600' },
  { id: 'audiovisual', label: 'Audiovisuel', icon: Speaker, color: 'bg-pink-100 text-pink-600' },
  { id: 'climate', label: 'Climatisation', icon: Thermometer, color: 'bg-sky-100 text-sky-600' },
  { id: 'furniture', label: 'Mobilier', icon: Armchair, color: 'bg-amber-100 text-amber-600' },
  { id: 'whiteboard', label: 'Tableaux', icon: Monitor, color: 'bg-emerald-100 text-emerald-600' },
  { id: 'security', label: 'Sécurité', icon: Camera, color: 'bg-red-100 text-red-600' },
  { id: 'other', label: 'Autres', icon: Box, color: 'bg-gray-100 text-gray-600' },
];

// Status config matching backend
const STATUS_CONFIG = {
  operational: { label: 'Opérationnel', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  in_use: { label: 'En utilisation', color: 'bg-blue-100 text-blue-700', icon: Clock },
  maintenance: { label: 'Maintenance', color: 'bg-amber-100 text-amber-700', icon: Wrench },
  repair: { label: 'En réparation', color: 'bg-orange-100 text-orange-700', icon: Wrench },
  broken: { label: 'Hors service', color: 'bg-red-100 text-red-700', icon: XCircle },
  retired: { label: 'Retiré', color: 'bg-gray-100 text-gray-700', icon: XCircle },
  storage: { label: 'Stockage', color: 'bg-slate-100 text-slate-700', icon: Package },
};

// Condition config
const CONDITION_CONFIG = {
  new: { label: 'Neuf', color: 'bg-emerald-100 text-emerald-700' },
  excellent: { label: 'Excellent', color: 'bg-green-100 text-green-700' },
  good: { label: 'Bon', color: 'bg-blue-100 text-blue-700' },
  fair: { label: 'Correct', color: 'bg-amber-100 text-amber-700' },
  poor: { label: 'Mauvais', color: 'bg-orange-100 text-orange-700' },
  damaged: { label: 'Endommagé', color: 'bg-red-100 text-red-700' },
};

function StatCard({ icon: Icon, label, value, color, subValue }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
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
  const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.operational;
  const condition = CONDITION_CONFIG[item.condition] || CONDITION_CONFIG.good;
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
            <p className="text-xs text-gray-500">{item.code}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        {item.roomName && (
          <div className="flex items-center gap-2">
            <MapPin size={14} className="text-gray-400" />
            <span>{item.roomName}</span>
          </div>
        )}
        {item.brand && (
          <div className="flex items-center gap-2">
            <Tag size={14} className="text-gray-400" />
            <span>{item.brand} {item.model && `- ${item.model}`}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Info size={14} className="text-gray-400" />
          <span className={`px-1.5 py-0.5 rounded text-xs ${condition.color}`}>
            {condition.label}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        {item.purchasePrice ? (
          <span className="text-sm font-semibold text-gray-900">
            {item.purchasePrice.toLocaleString()} FCFA
          </span>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        )}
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
            onClick={() => onDelete(item._id)}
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
  const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.operational;
  const condition = CONDITION_CONFIG[item.condition] || CONDITION_CONFIG.good;
  const CategoryIcon = category?.icon || Box;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${category?.color} rounded-2xl flex items-center justify-center`}>
                <CategoryIcon size={32} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{item.name}</h2>
                <p className="text-gray-500">{item.code}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Statut et condition */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-2">Statut</p>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${status.color}`}>
                <status.icon size={14} />
                {status.label}
              </span>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-2">Condition</p>
              <span className={`inline-flex px-3 py-1.5 rounded-full text-sm font-medium ${condition.color}`}>
                {condition.label}
              </span>
            </div>
          </div>

          {/* Informations générales */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Info size={16} className="text-gray-400" />
              Informations générales
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">Catégorie</p>
                <p className="font-medium text-gray-900">{category?.label || item.category}</p>
              </div>
              {item.brand && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Marque</p>
                  <p className="font-medium text-gray-900">{item.brand}</p>
                </div>
              )}
              {item.model && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Modèle</p>
                  <p className="font-medium text-gray-900">{item.model}</p>
                </div>
              )}
              {item.serialNumber && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">N° de série</p>
                  <p className="font-medium text-gray-900">{item.serialNumber}</p>
                </div>
              )}
            </div>
          </div>

          {/* Localisation */}
          {(item.roomName || item.buildingName) && (
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Building2 size={16} className="text-gray-400" />
                Localisation
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {item.buildingName && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Bâtiment</p>
                    <p className="font-medium text-gray-900">{item.buildingName}</p>
                  </div>
                )}
                {item.roomName && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Salle</p>
                    <p className="font-medium text-gray-900">{item.roomName}</p>
                  </div>
                )}
                {item.floor && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Étage</p>
                    <p className="font-medium text-gray-900">{item.floor}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Informations financières */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <DollarSign size={16} className="text-gray-400" />
              Informations financières
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {item.purchasePrice && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Prix d'achat</p>
                  <p className="font-bold text-gray-900">{item.purchasePrice.toLocaleString()} FCFA</p>
                </div>
              )}
              {item.purchaseDate && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Date d'achat</p>
                  <p className="font-medium text-gray-900">
                    {new Date(item.purchaseDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              )}
              {item.supplier && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Fournisseur</p>
                  <p className="font-medium text-gray-900">{item.supplier}</p>
                </div>
              )}
              {item.depreciation && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Valeur actuelle estimée</p>
                  <p className="font-medium text-gray-900">{item.depreciation.currentValue?.toLocaleString()} FCFA</p>
                  <p className="text-xs text-gray-500 mt-1">Dépréciation: {item.depreciation.rate}%</p>
                </div>
              )}
            </div>
          </div>

          {/* Maintenance */}
          {(item.lastMaintenanceDate || item.nextMaintenanceDate) && (
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Wrench size={16} className="text-gray-400" />
                Maintenance
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {item.lastMaintenanceDate && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Dernière maintenance</p>
                    <p className="font-medium text-gray-900">
                      {new Date(item.lastMaintenanceDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                )}
                {item.nextMaintenanceDate && (
                  <div className={`p-3 rounded-lg ${item.maintenanceDue ? 'bg-amber-50' : 'bg-gray-50'}`}>
                    <p className="text-xs text-gray-500">Prochaine maintenance</p>
                    <p className={`font-medium ${item.maintenanceDue ? 'text-amber-700' : 'text-gray-900'}`}>
                      {new Date(item.nextMaintenanceDate).toLocaleDateString('fr-FR')}
                      {item.maintenanceDue && <span className="text-xs ml-2">(due)</span>}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {item.notes && (
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">Notes</p>
              <p className="text-gray-700">{item.notes}</p>
            </div>
          )}

          {/* Historique des mouvements */}
          {item.movementHistory && item.movementHistory.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <History size={16} className="text-gray-400" />
                Historique des mouvements
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {item.movementHistory.slice().reverse().map((movement, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-lg text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">
                        {movement.fromRoom} → {movement.toRoom}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(movement.date).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    {movement.reason && (
                      <p className="text-xs text-gray-500 mt-1">{movement.reason}</p>
                    )}
                  </div>
                ))}
              </div>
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {editItem ? 'Modifier l\'équipement' : 'Nouvel équipement'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informations de base */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm">Informations de base</h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'équipement *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {Object.entries(CONDITION_CONFIG).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantité</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Marque et modèle */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm">Marque et modèle</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marque</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="Ex: Apple"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Modèle</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="Ex: Pro 14"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">N° de série</label>
                <input
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  placeholder="Ex: SN-2023-001"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Localisation */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm">Localisation</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Salle</label>
              <select
                value={formData.roomId || ''}
                onChange={(e) => handleRoomChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Non assigné (stockage)</option>
                {rooms.map(room => (
                  <option key={room._id || room.id} value={room._id || room.id}>
                    {room.name} ({room.code}) - {room.building}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isFixedEquipment}
                  onChange={(e) => setFormData({ ...formData, isFixedEquipment: e.target.checked })}
                  className="w-4 h-4 text-primary-600 rounded"
                />
                <span className="text-sm text-gray-700">Équipement fixe (installé dans la salle)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isReservable}
                  onChange={(e) => setFormData({ ...formData, isReservable: e.target.checked })}
                  className="w-4 h-4 text-primary-600 rounded"
                />
                <span className="text-sm text-gray-700">Réservable</span>
              </label>
            </div>
          </div>

          {/* Informations d'achat */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm">Informations d'achat</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date d'achat</label>
                <input
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix (FCFA)</label>
                <input
                  type="number"
                  value={formData.purchasePrice}
                  onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fournisseur</label>
                <input
                  type="text"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="Ex: Tech CI"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              placeholder="Informations supplémentaires..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 size={18} className="animate-spin" />}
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
      alert(error.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet équipement ?')) return;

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
      <div className="flex items-center justify-center h-64">
        <Loader2 size={32} className="animate-spin text-primary-600" />
        <span className="ml-3 text-gray-600">Chargement de l'inventaire...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Package}
          label="Total équipements"
          value={computedStats.total}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Opérationnels"
          value={computedStats.operational}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={Wrench}
          label="En maintenance"
          value={computedStats.maintenance}
          color="bg-orange-100 text-orange-600"
          subValue={computedStats.maintenanceDue ? `${computedStats.maintenanceDue} en retard` : undefined}
        />
        <StatCard
          icon={BarChart3}
          label="Valeur totale"
          value={computedStats.totalValue > 1000000
            ? `${(computedStats.totalValue / 1000000).toFixed(1)}M FCFA`
            : `${(computedStats.totalValue / 1000).toFixed(0)}K FCFA`
          }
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
            <button
              onClick={() => fetchData(true)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <RefreshCw size={18} />
              Actualiser
            </button>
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
            key={item._id}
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
          <p className="text-gray-500 mb-4">
            {searchQuery || filterCategory !== 'all' || filterStatus !== 'all'
              ? 'Aucun équipement ne correspond à vos critères de recherche.'
              : 'Ajoutez votre premier équipement pour commencer.'
            }
          </p>
          {!searchQuery && filterCategory === 'all' && filterStatus === 'all' && (
            <button
              onClick={() => { setEditItem(null); setShowAddModal(true); }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
            >
              <Plus size={18} />
              Ajouter un équipement
            </button>
          )}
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
          rooms={rooms}
          isSubmitting={isSubmitting}
          onClose={() => { setShowAddModal(false); setEditItem(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
