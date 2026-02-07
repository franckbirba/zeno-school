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
import { StatCard, LoadingSpinner } from '../components/ui';
import apiService from '../services/apiService';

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
    <div className="py-4 border-b border-gray-100 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 ${category?.color} rounded-xl flex items-center justify-center`}>
            <CategoryIcon size={14} strokeWidth={1.5} />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
              {item.name}
            </h4>
            <p className="text-xs text-gray-500">{item.code}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        {item.roomName && (
          <div className="flex items-center gap-2">
            <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
            <span>{item.roomName}</span>
          </div>
        )}
        {item.brand && (
          <div className="flex items-center gap-2">
            <Tag size={14} strokeWidth={1.5} className="text-gray-400" />
            <span>{item.brand} {item.model && `- ${item.model}`}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Info size={14} strokeWidth={1.5} className="text-gray-400" />
          <span className={`px-2 py-0.5 rounded-lg text-xs ${condition.color}`}>
            {condition.label}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        {item.purchasePrice ? (
          <span className="text-sm font-medium text-gray-900">
            {item.purchasePrice.toLocaleString()} FCFA
          </span>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        )}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onView(item)}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            <Eye size={14} strokeWidth={1.5} className="text-gray-500" />
          </button>
          <button
            onClick={() => onEdit(item)}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            <Edit size={14} strokeWidth={1.5} className="text-gray-500" />
          </button>
          <button
            onClick={() => onDelete(item._id)}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            <Trash2 size={14} strokeWidth={1.5} className="text-red-500" />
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 ${category?.color} rounded-lg flex items-center justify-center`}>
                <CategoryIcon size={14} strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{item.name}</h2>
                <p className="text-gray-500">{item.code}</p>
              </div>
            </div>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 pt-0 space-y-6">
          {/* Statut et condition */}
          <div className="grid grid-cols-2 gap-4">
            <div className="py-4 border-b border-gray-100">
              <p className="text-sm text-gray-500 mb-2">Statut</p>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${status.color}`}>
                <status.icon size={14} strokeWidth={1.5} />
                {status.label}
              </span>
            </div>
            <div className="py-4 border-b border-gray-100">
              <p className="text-sm text-gray-500 mb-2">Condition</p>
              <span className={`inline-flex px-3 py-1.5 rounded-lg text-sm font-medium ${condition.color}`}>
                {condition.label}
              </span>
            </div>
          </div>

          {/* Informations generales */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900 flex items-center gap-2">
              <Info size={14} strokeWidth={1.5} className="text-gray-400" />
              Informations generales
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="py-4 border-b border-gray-100">
                <p className="text-xs text-gray-500">Categorie</p>
                <p className="font-medium text-gray-900 mt-1">{category?.label || item.category}</p>
              </div>
              {item.brand && (
                <div className="py-4 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Marque</p>
                  <p className="font-medium text-gray-900 mt-1">{item.brand}</p>
                </div>
              )}
              {item.model && (
                <div className="py-4 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Modele</p>
                  <p className="font-medium text-gray-900 mt-1">{item.model}</p>
                </div>
              )}
              {item.serialNumber && (
                <div className="py-4 border-b border-gray-100">
                  <p className="text-xs text-gray-500">N de serie</p>
                  <p className="font-medium text-gray-900 mt-1">{item.serialNumber}</p>
                </div>
              )}
            </div>
          </div>

          {/* Localisation */}
          {(item.roomName || item.buildingName) && (
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Building2 size={14} strokeWidth={1.5} className="text-gray-400" />
                Localisation
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {item.buildingName && (
                  <div className="py-4 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Batiment</p>
                    <p className="font-medium text-gray-900 mt-1">{item.buildingName}</p>
                  </div>
                )}
                {item.roomName && (
                  <div className="py-4 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Salle</p>
                    <p className="font-medium text-gray-900 mt-1">{item.roomName}</p>
                  </div>
                )}
                {item.floor && (
                  <div className="py-4 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Etage</p>
                    <p className="font-medium text-gray-900 mt-1">{item.floor}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Informations financieres */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900 flex items-center gap-2">
              <DollarSign size={14} strokeWidth={1.5} className="text-gray-400" />
              Informations financieres
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {item.purchasePrice && (
                <div className="py-4 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Prix d achat</p>
                  <p className="font-semibold text-gray-900 mt-1">{item.purchasePrice.toLocaleString()} FCFA</p>
                </div>
              )}
              {item.purchaseDate && (
                <div className="py-4 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Date d achat</p>
                  <p className="font-medium text-gray-900 mt-1">
                    {new Date(item.purchaseDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              )}
              {item.supplier && (
                <div className="py-4 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Fournisseur</p>
                  <p className="font-medium text-gray-900 mt-1">{item.supplier}</p>
                </div>
              )}
              {item.depreciation && (
                <div className="py-4 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Valeur actuelle estimee</p>
                  <p className="font-medium text-gray-900 mt-1">{item.depreciation.currentValue?.toLocaleString()} FCFA</p>
                  <p className="text-xs text-gray-500 mt-1">Depreciation: {item.depreciation.rate}%</p>
                </div>
              )}
            </div>
          </div>

          {/* Maintenance */}
          {(item.lastMaintenanceDate || item.nextMaintenanceDate) && (
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Wrench size={14} strokeWidth={1.5} className="text-gray-400" />
                Maintenance
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {item.lastMaintenanceDate && (
                  <div className="py-4 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Derniere maintenance</p>
                    <p className="font-medium text-gray-900 mt-1">
                      {new Date(item.lastMaintenanceDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                )}
                {item.nextMaintenanceDate && (
                  <div className={`py-4 border-b border-gray-100 ${item.maintenanceDue ? 'bg-amber-500/10' : ''}`}>
                    <p className="text-xs text-gray-500">Prochaine maintenance</p>
                    <p className={`font-medium mt-1 ${item.maintenanceDue ? 'text-amber-600' : 'text-gray-900'}`}>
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
            <div className="py-4 border-b border-gray-100">
              <p className="text-sm text-gray-500 mb-1">Notes</p>
              <p className="text-gray-700">{item.notes}</p>
            </div>
          )}

          {/* Historique des mouvements */}
          {item.movementHistory && item.movementHistory.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <History size={14} strokeWidth={1.5} className="text-gray-400" />
                Historique des mouvements
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {item.movementHistory.slice().reverse().map((movement, idx) => (
                  <div key={idx} className="py-4 border-b border-gray-100 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">
                        {movement.fromRoom} - {movement.toRoom}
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
            <button className="text-sm text-primary-600 hover:text-primary-700 flex-1 flex items-center justify-center gap-2">
              <QrCode size={14} strokeWidth={1.5} />
              Generer QR Code
            </button>
            <button
              onClick={onClose}
              className="text-sm text-primary-600 hover:text-primary-700 px-6"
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {editItem ? 'Modifier l equipement' : 'Nouvel equipement'}
            </h2>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-6">
          {/* Informations de base */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 text-sm">Informations de base</h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l equipement *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: MacBook Pro 14"
                className="input w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Categorie *</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input w-full"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Statut *</label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input w-full"
                >
                  {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  className="input w-full"
                >
                  {Object.entries(CONDITION_CONFIG).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantite</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="input w-full"
                />
              </div>
            </div>
          </div>

          {/* Marque et modele */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 text-sm">Marque et modele</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Marque</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="Ex: Apple"
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Modele</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="Ex: Pro 14"
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">N de serie</label>
                <input
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  placeholder="Ex: SN-2023-001"
                  className="input w-full"
                />
              </div>
            </div>
          </div>

          {/* Localisation */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 text-sm">Localisation</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Salle</label>
              <select
                value={formData.roomId || ''}
                onChange={(e) => handleRoomChange(e.target.value)}
                className="input w-full"
              >
                <option value="">Non assigne (stockage)</option>
                {rooms.map(room => (
                  <option key={room._id || room.id} value={room._id || room.id}>
                    {room.name} ({room.code}) - {room.building}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isFixedEquipment}
                  onChange={(e) => setFormData({ ...formData, isFixedEquipment: e.target.checked })}
                  className="w-4 h-4 text-primary-500 rounded-lg bg-gray-100"
                />
                <span className="text-sm text-gray-700">Equipement fixe (installe dans la salle)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isReservable}
                  onChange={(e) => setFormData({ ...formData, isReservable: e.target.checked })}
                  className="w-4 h-4 text-primary-500 rounded-lg bg-gray-100"
                />
                <span className="text-sm text-gray-700">Reservable</span>
              </label>
            </div>
          </div>

          {/* Informations d achat */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 text-sm">Informations d achat</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date d achat</label>
                <input
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prix (FCFA)</label>
                <input
                  type="number"
                  value={formData.purchasePrice}
                  onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                  placeholder="0"
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fournisseur</label>
                <input
                  type="text"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="Ex: Tech CI"
                  className="input w-full"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              placeholder="Informations supplementaires..."
              className="input w-full"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="text-sm text-primary-600 hover:text-primary-700 flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting && <LoadingSpinner size="sm" />}
              {editItem ? 'Enregistrer' : 'Ajouter'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-primary-600 hover:text-primary-700 px-6"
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
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="md" />
        <span className="ml-3 text-gray-600">Chargement de l inventaire...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
      </div>

      {/* Toolbar */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input w-full pl-10"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="input"
            >
              <option value="all">Toutes categories</option>
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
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
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2"
            >
              <RefreshCw size={14} strokeWidth={1.5} />
              Actualiser
            </button>
            <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2">
              <Download size={14} strokeWidth={1.5} />
              Exporter
            </button>
            <button
              onClick={() => { setEditItem(null); setShowAddModal(true); }}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2"
            >
              <Plus size={14} strokeWidth={1.5} />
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
        <div className="py-4 border-b border-gray-100 p-12 text-center">
          <Package className="mx-auto text-gray-300 mb-4" size={14} strokeWidth={1.5} />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun equipement trouve</h3>
          <p className="text-gray-500 mb-4">
            {searchQuery || filterCategory !== 'all' || filterStatus !== 'all'
              ? 'Aucun equipement ne correspond a vos criteres de recherche.'
              : 'Ajoutez votre premier equipement pour commencer.'
            }
          </p>
          {!searchQuery && filterCategory === 'all' && filterStatus === 'all' && (
            <button
              onClick={() => { setEditItem(null); setShowAddModal(true); }}
              className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-2"
            >
              <Plus size={14} strokeWidth={1.5} />
              Ajouter un equipement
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
