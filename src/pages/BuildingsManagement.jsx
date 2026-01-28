import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  Layers,
  MapPin,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  RefreshCw,
  Home,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import apiService from '../services/apiService';

export default function BuildingsManagement() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBuildingModal, setShowBuildingModal] = useState(false);
  const [editBuilding, setEditBuilding] = useState(null);
  const [expandedBuildings, setExpandedBuildings] = useState({});

  useEffect(() => {
    fetchBuildings();
  }, []);

  const fetchBuildings = async () => {
    setLoading(true);
    try {
      const settings = await apiService.getSettings();
      if (settings?.buildings && Array.isArray(settings.buildings)) {
        setBuildings(settings.buildings);
        // Expand all buildings by default
        const expanded = {};
        settings.buildings.forEach(b => { expanded[b.id] = true; });
        setExpandedBuildings(expanded);
      }
    } catch (error) {
      console.error('Error fetching buildings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveBuildings = async (newBuildings) => {
    try {
      await apiService.updateSettings({ buildings: newBuildings });
      setBuildings(newBuildings);
      return true;
    } catch (error) {
      console.error('Error saving buildings:', error);
      alert('Erreur lors de la sauvegarde');
      return false;
    }
  };

  const handleCreateBuilding = async (buildingData) => {
    const newBuilding = {
      ...buildingData,
      id: `building-${Date.now()}`,
    };
    const newBuildings = [...buildings, newBuilding];
    const success = await saveBuildings(newBuildings);
    if (success) {
      setExpandedBuildings({ ...expandedBuildings, [newBuilding.id]: true });
      setShowBuildingModal(false);
    }
  };

  const handleUpdateBuilding = async (buildingId, buildingData) => {
    const newBuildings = buildings.map(b =>
      b.id === buildingId ? { ...b, ...buildingData } : b
    );
    const success = await saveBuildings(newBuildings);
    if (success) {
      setShowBuildingModal(false);
      setEditBuilding(null);
    }
  };

  const handleDeleteBuilding = async (buildingId) => {
    if (!confirm('Supprimer ce bâtiment et tous ses étages ?')) return;
    const newBuildings = buildings.filter(b => b.id !== buildingId);
    await saveBuildings(newBuildings);
  };

  const handleAddFloor = async (buildingId, floorData) => {
    const newFloor = {
      ...floorData,
      id: `floor-${Date.now()}`,
      order: buildings.find(b => b.id === buildingId)?.floors?.length || 0,
    };
    const newBuildings = buildings.map(b =>
      b.id === buildingId
        ? { ...b, floors: [...(b.floors || []), newFloor] }
        : b
    );
    await saveBuildings(newBuildings);
  };

  const handleUpdateFloor = async (buildingId, floorId, floorData) => {
    const newBuildings = buildings.map(b =>
      b.id === buildingId
        ? {
            ...b,
            floors: (b.floors || []).map(f =>
              f.id === floorId ? { ...f, ...floorData } : f
            ),
          }
        : b
    );
    await saveBuildings(newBuildings);
  };

  const handleDeleteFloor = async (buildingId, floorId) => {
    if (!confirm('Supprimer cet étage ?')) return;
    const newBuildings = buildings.map(b =>
      b.id === buildingId
        ? { ...b, floors: (b.floors || []).filter(f => f.id !== floorId) }
        : b
    );
    await saveBuildings(newBuildings);
  };

  const handleMoveFloor = async (buildingId, floorId, direction) => {
    const building = buildings.find(b => b.id === buildingId);
    if (!building?.floors) return;

    const floors = [...building.floors].sort((a, b) => (a.order || 0) - (b.order || 0));
    const currentIndex = floors.findIndex(f => f.id === floorId);
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (newIndex < 0 || newIndex >= floors.length) return;

    // Swap orders
    const temp = floors[currentIndex].order;
    floors[currentIndex].order = floors[newIndex].order;
    floors[newIndex].order = temp;

    const newBuildings = buildings.map(b =>
      b.id === buildingId ? { ...b, floors } : b
    );
    await saveBuildings(newBuildings);
  };

  const toggleExpand = (buildingId) => {
    setExpandedBuildings({
      ...expandedBuildings,
      [buildingId]: !expandedBuildings[buildingId],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Gestion des Bâtiments</h1>
            <p className="text-indigo-100">
              Configurez les bâtiments et leurs étages pour le campus
            </p>
          </div>
          <button
            onClick={() => { setEditBuilding(null); setShowBuildingModal(true); }}
            className="px-6 py-3 bg-white text-indigo-600 rounded-xl hover:bg-indigo-50 transition-colors font-medium flex items-center gap-2 shadow-lg"
          >
            <Plus size={20} />
            Nouveau bâtiment
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Building2 size={20} className="text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{buildings.length}</p>
              <p className="text-sm text-gray-500">Bâtiments</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Layers size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {buildings.reduce((acc, b) => acc + (b.floors?.length || 0), 0)}
              </p>
              <p className="text-sm text-gray-500">Étages au total</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Check size={20} className="text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {buildings.filter(b => b.active !== false).length}
              </p>
              <p className="text-sm text-gray-500">Actifs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Buildings List */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Liste des bâtiments</h2>
          <button
            onClick={fetchBuildings}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw size={24} className="animate-spin mx-auto mb-2 text-indigo-600" />
            <p className="text-gray-500">Chargement...</p>
          </div>
        ) : buildings.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 mb-4">Aucun bâtiment configuré</p>
            <button
              onClick={() => { setEditBuilding(null); setShowBuildingModal(true); }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Créer le premier bâtiment
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {buildings.map(building => (
              <BuildingCard
                key={building.id}
                building={building}
                expanded={expandedBuildings[building.id]}
                onToggle={() => toggleExpand(building.id)}
                onEdit={() => { setEditBuilding(building); setShowBuildingModal(true); }}
                onDelete={() => handleDeleteBuilding(building.id)}
                onAddFloor={(floorData) => handleAddFloor(building.id, floorData)}
                onUpdateFloor={(floorId, floorData) => handleUpdateFloor(building.id, floorId, floorData)}
                onDeleteFloor={(floorId) => handleDeleteFloor(building.id, floorId)}
                onMoveFloor={(floorId, direction) => handleMoveFloor(building.id, floorId, direction)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Building Modal */}
      {showBuildingModal && (
        <BuildingModal
          building={editBuilding}
          onClose={() => { setShowBuildingModal(false); setEditBuilding(null); }}
          onSave={(data) => {
            if (editBuilding) {
              handleUpdateBuilding(editBuilding.id, data);
            } else {
              handleCreateBuilding(data);
            }
          }}
        />
      )}
    </div>
  );
}

// Building Card Component
function BuildingCard({
  building,
  expanded,
  onToggle,
  onEdit,
  onDelete,
  onAddFloor,
  onUpdateFloor,
  onDeleteFloor,
  onMoveFloor,
}) {
  const [showAddFloor, setShowAddFloor] = useState(false);
  const [newFloorName, setNewFloorName] = useState('');
  const [newFloorLevel, setNewFloorLevel] = useState(0);
  const [editingFloor, setEditingFloor] = useState(null);

  const sortedFloors = [...(building.floors || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleAddFloor = () => {
    if (!newFloorName.trim()) return;
    onAddFloor({ name: newFloorName, level: newFloorLevel });
    setNewFloorName('');
    setNewFloorLevel(0);
    setShowAddFloor(false);
  };

  return (
    <div className="p-4">
      {/* Building Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggle}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
            {building.name?.charAt(0) || 'B'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-900 text-lg">{building.name}</h3>
              {building.code && (
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-mono">
                  {building.code}
                </span>
              )}
              {building.active === false && (
                <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded text-xs">
                  Inactif
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
              {building.address && (
                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {building.address}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Layers size={14} />
                {building.floors?.length || 0} étage(s)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onEdit}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
            title="Modifier le bâtiment"
          >
            <Edit2 size={18} />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Supprimer le bâtiment"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Floors List */}
      {expanded && (
        <div className="mt-4 ml-16 space-y-2">
          {sortedFloors.length === 0 ? (
            <p className="text-sm text-gray-400 italic py-2">Aucun étage configuré</p>
          ) : (
            sortedFloors.map((floor, index) => (
              <div
                key={floor.id}
                className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2 group"
              >
                {editingFloor === floor.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      defaultValue={floor.name}
                      className="px-2 py-1 border border-gray-300 rounded text-sm flex-1"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          onUpdateFloor(floor.id, { name: e.target.value });
                          setEditingFloor(null);
                        }
                        if (e.key === 'Escape') {
                          setEditingFloor(null);
                        }
                      }}
                      autoFocus
                    />
                    <button
                      onClick={() => setEditingFloor(null)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <Home size={16} className="text-gray-400" />
                      <span className="font-medium text-gray-700">{floor.name}</span>
                      <span className="text-xs text-gray-400">
                        (niveau {floor.level ?? 0})
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onMoveFloor(floor.id, 'up')}
                        disabled={index === 0}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        title="Monter"
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        onClick={() => onMoveFloor(floor.id, 'down')}
                        disabled={index === sortedFloors.length - 1}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        title="Descendre"
                      >
                        <ArrowDown size={16} />
                      </button>
                      <button
                        onClick={() => setEditingFloor(floor.id)}
                        className="p-1 text-gray-400 hover:text-indigo-600"
                        title="Modifier"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => onDeleteFloor(floor.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}

          {/* Add Floor Form */}
          {showAddFloor ? (
            <div className="flex items-center gap-2 bg-indigo-50 rounded-lg px-4 py-2">
              <input
                type="text"
                value={newFloorName}
                onChange={(e) => setNewFloorName(e.target.value)}
                placeholder="Nom de l'étage (ex: RDC, 1er étage)"
                className="flex-1 px-3 py-1.5 border border-indigo-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddFloor();
                  if (e.key === 'Escape') setShowAddFloor(false);
                }}
              />
              <input
                type="number"
                value={newFloorLevel}
                onChange={(e) => setNewFloorLevel(parseInt(e.target.value) || 0)}
                placeholder="Niveau"
                className="w-20 px-3 py-1.5 border border-indigo-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                title="Niveau (-1 pour sous-sol, 0 pour RDC, etc.)"
              />
              <button
                onClick={handleAddFloor}
                className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                <Check size={16} />
              </button>
              <button
                onClick={() => setShowAddFloor(false)}
                className="p-2 text-gray-500 hover:bg-gray-200 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddFloor(true)}
              className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 py-2"
            >
              <Plus size={16} />
              Ajouter un étage
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// Building Modal Component
function BuildingModal({ building, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: building?.name || '',
    code: building?.code || '',
    address: building?.address || '',
    description: building?.description || '',
    active: building?.active !== false,
    floors: building?.floors || [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [newFloorName, setNewFloorName] = useState('');
  const [newFloorLevel, setNewFloorLevel] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setSubmitting(true);
    await onSave(formData);
    setSubmitting(false);
  };

  const addFloor = () => {
    if (!newFloorName.trim()) return;
    const newFloor = {
      id: `floor-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: newFloorName,
      level: newFloorLevel,
      order: formData.floors.length,
    };
    setFormData({
      ...formData,
      floors: [...formData.floors, newFloor],
    });
    setNewFloorName('');
    setNewFloorLevel(formData.floors.length);
  };

  const removeFloor = (floorId) => {
    setFormData({
      ...formData,
      floors: formData.floors.filter(f => f.id !== floorId),
    });
  };

  const updateFloorName = (floorId, name) => {
    setFormData({
      ...formData,
      floors: formData.floors.map(f =>
        f.id === floorId ? { ...f, name } : f
      ),
    });
  };

  const updateFloorLevel = (floorId, level) => {
    setFormData({
      ...formData,
      floors: formData.floors.map(f =>
        f.id === floorId ? { ...f, level: parseInt(level) || 0 } : f
      ),
    });
  };

  const generateDefaultFloors = (count) => {
    const floors = [];
    for (let i = 0; i < count; i++) {
      floors.push({
        id: `floor-${Date.now()}-${i}`,
        name: i === 0 ? 'RDC' : `${i}${i === 1 ? 'er' : 'ème'} étage`,
        level: i,
        order: i,
      });
    }
    setFormData({ ...formData, floors });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-2xl flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900">
            {building ? 'Modifier le bâtiment' : 'Nouveau bâtiment'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Informations de base */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nom du bâtiment *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                placeholder="Ex: Bâtiment Principal"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Code court</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 font-mono"
                placeholder="Ex: BAT-A"
                maxLength={10}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
              placeholder="Ex: 123 Rue Example, Abidjan"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 min-h-[60px]"
              placeholder="Description optionnelle..."
            />
          </div>

          {/* Section Étages */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Layers size={16} className="text-indigo-600" />
                Étages ({formData.floors.length})
              </label>
              {formData.floors.length === 0 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => generateDefaultFloors(2)}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                  >
                    2 étages
                  </button>
                  <button
                    type="button"
                    onClick={() => generateDefaultFloors(3)}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                  >
                    3 étages
                  </button>
                  <button
                    type="button"
                    onClick={() => generateDefaultFloors(5)}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                  >
                    5 étages
                  </button>
                </div>
              )}
            </div>

            {/* Liste des étages existants */}
            {formData.floors.length > 0 && (
              <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
                {formData.floors
                  .sort((a, b) => (a.level || 0) - (b.level || 0))
                  .map((floor) => (
                    <div
                      key={floor.id}
                      className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2"
                    >
                      <Home size={14} className="text-gray-400 flex-shrink-0" />
                      <input
                        type="text"
                        value={floor.name}
                        onChange={(e) => updateFloorName(floor.id, e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-200 rounded text-sm bg-white"
                        placeholder="Nom de l'étage"
                      />
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-400">Niv.</span>
                        <input
                          type="number"
                          value={floor.level || 0}
                          onChange={(e) => updateFloorLevel(floor.id, e.target.value)}
                          className="w-14 px-2 py-1 border border-gray-200 rounded text-sm text-center bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFloor(floor.id)}
                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {/* Ajouter un étage */}
            <div className="flex items-center gap-2 bg-indigo-50 rounded-lg px-3 py-2">
              <Plus size={14} className="text-indigo-500 flex-shrink-0" />
              <input
                type="text"
                value={newFloorName}
                onChange={(e) => setNewFloorName(e.target.value)}
                placeholder="Nom de l'étage (ex: RDC, 1er étage)"
                className="flex-1 px-2 py-1 border border-indigo-200 rounded text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addFloor();
                  }
                }}
              />
              <div className="flex items-center gap-1">
                <span className="text-xs text-indigo-400">Niv.</span>
                <input
                  type="number"
                  value={newFloorLevel}
                  onChange={(e) => setNewFloorLevel(parseInt(e.target.value) || 0)}
                  className="w-14 px-2 py-1 border border-indigo-200 rounded text-sm text-center"
                />
              </div>
              <button
                type="button"
                onClick={addFloor}
                disabled={!newFloorName.trim()}
                className="px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700 disabled:opacity-50"
              >
                Ajouter
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Niveau : -1 pour sous-sol, 0 pour RDC, 1 pour 1er étage, etc.
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="active"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <label htmlFor="active" className="text-sm text-gray-700">
              Bâtiment actif (visible dans les sélections)
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.name.trim()}
              className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50"
            >
              {submitting ? 'Enregistrement...' : building ? 'Mettre à jour' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
