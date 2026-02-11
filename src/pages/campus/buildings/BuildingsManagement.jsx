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
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  SectionHeader,
  StatsGrid,
  StatCard,
  Stack,
  Flex,
  Inline,
  Card,
  Modal,
  EmptyState,
  LoadingSpinner,
  Button,
  IconButton,
  FormField,
  Input,
  Textarea,
  Checkbox,
  ContentGrid,
  Badge,
  Muted,
  DataList,
  Divider,
} from '../../../components/ui';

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
      const buildingsData = await apiService.getBuildings();
      if (Array.isArray(buildingsData)) {
        setBuildings(buildingsData);
        // Expand all buildings by default
        const expanded = {};
        buildingsData.forEach(b => { expanded[b._id || b.id] = true; });
        setExpandedBuildings(expanded);
      }
    } catch (error) {
      console.error('Error fetching buildings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBuilding = async (buildingData) => {
    try {
      const newBuilding = await apiService.createBuilding(buildingData);
      setBuildings([...buildings, newBuilding]);
      setExpandedBuildings({ ...expandedBuildings, [newBuilding._id || newBuilding.id]: true });
      setShowBuildingModal(false);
    } catch (error) {
      console.error('Error creating building:', error);
      alert('Erreur lors de la creation');
    }
  };

  const handleUpdateBuilding = async (buildingId, buildingData) => {
    try {
      const updatedBuilding = await apiService.updateBuilding(buildingId, buildingData);
      setBuildings(buildings.map(b =>
        (b._id || b.id) === buildingId ? updatedBuilding : b
      ));
      setShowBuildingModal(false);
      setEditBuilding(null);
    } catch (error) {
      console.error('Error updating building:', error);
      alert('Erreur lors de la mise a jour');
    }
  };

  const handleDeleteBuilding = async (buildingId) => {
    if (!confirm('Supprimer ce batiment et tous ses etages ?')) return;
    try {
      await apiService.deleteBuilding(buildingId);
      setBuildings(buildings.filter(b => (b._id || b.id) !== buildingId));
    } catch (error) {
      console.error('Error deleting building:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleAddFloor = async (buildingId, floorData) => {
    const building = buildings.find(b => (b._id || b.id) === buildingId);
    if (!building) return;

    const newFloor = {
      ...floorData,
      id: `floor-${Date.now()}`,
      order: building.floors?.length || 0,
    };
    const updatedBuilding = {
      ...building,
      floors: [...(building.floors || []), newFloor],
    };

    try {
      const result = await apiService.updateBuilding(buildingId, updatedBuilding);
      setBuildings(buildings.map(b =>
        (b._id || b.id) === buildingId ? result : b
      ));
    } catch (error) {
      console.error('Error adding floor:', error);
      alert('Erreur lors de l\'ajout de l\'etage');
    }
  };

  const handleUpdateFloor = async (buildingId, floorId, floorData) => {
    const building = buildings.find(b => (b._id || b.id) === buildingId);
    if (!building) return;

    const updatedBuilding = {
      ...building,
      floors: (building.floors || []).map(f =>
        f.id === floorId ? { ...f, ...floorData } : f
      ),
    };

    try {
      const result = await apiService.updateBuilding(buildingId, updatedBuilding);
      setBuildings(buildings.map(b =>
        (b._id || b.id) === buildingId ? result : b
      ));
    } catch (error) {
      console.error('Error updating floor:', error);
      alert('Erreur lors de la mise a jour de l\'etage');
    }
  };

  const handleDeleteFloor = async (buildingId, floorId) => {
    if (!confirm('Supprimer cet etage ?')) return;
    const building = buildings.find(b => (b._id || b.id) === buildingId);
    if (!building) return;

    const updatedBuilding = {
      ...building,
      floors: (building.floors || []).filter(f => f.id !== floorId),
    };

    try {
      const result = await apiService.updateBuilding(buildingId, updatedBuilding);
      setBuildings(buildings.map(b =>
        (b._id || b.id) === buildingId ? result : b
      ));
    } catch (error) {
      console.error('Error deleting floor:', error);
      alert('Erreur lors de la suppression de l\'etage');
    }
  };

  const handleMoveFloor = async (buildingId, floorId, direction) => {
    const building = buildings.find(b => (b._id || b.id) === buildingId);
    if (!building?.floors) return;

    const floors = [...building.floors].sort((a, b) => (a.order || 0) - (b.order || 0));
    const currentIndex = floors.findIndex(f => f.id === floorId);
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (newIndex < 0 || newIndex >= floors.length) return;

    // Swap orders
    const temp = floors[currentIndex].order;
    floors[currentIndex].order = floors[newIndex].order;
    floors[newIndex].order = temp;

    const updatedBuilding = { ...building, floors };

    try {
      const result = await apiService.updateBuilding(buildingId, updatedBuilding);
      setBuildings(buildings.map(b =>
        (b._id || b.id) === buildingId ? result : b
      ));
    } catch (error) {
      console.error('Error moving floor:', error);
    }
  };

  const toggleExpand = (buildingId) => {
    setExpandedBuildings({
      ...expandedBuildings,
      [buildingId]: !expandedBuildings[buildingId],
    });
  };

  return (
    <Page>
      <PageHeader
        title="Gestion des Batiments"
        subtitle="Configurez les batiments et leurs etages pour le campus"
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => { setEditBuilding(null); setShowBuildingModal(true); }}
          >
            Nouveau batiment
          </Button>
        }
      />

      <StatsGrid columns={3}>
        <StatCard
          icon={Building2}
          label="Batiments"
          value={buildings.length}
          color="primary"
        />
        <StatCard
          icon={Layers}
          label="Etages au total"
          value={buildings.reduce((acc, b) => acc + (b.floors?.length || 0), 0)}
          color="green"
        />
        <StatCard
          icon={Check}
          label="Actifs"
          value={buildings.filter(b => b.active !== false).length}
          color="orange"
        />
      </StatsGrid>

      <Card>
        <SectionHeader
          title="Liste des batiments"
          actions={
            <IconButton
              icon={RefreshCw}
              onClick={fetchBuildings}
              className={loading ? 'animate-spin' : ''}
            />
          }
        />

        {loading ? (
          <Stack gap={4} className="py-12">
            <LoadingSpinner size="lg" className="mx-auto" />
            <Muted className="text-center block">Chargement...</Muted>
          </Stack>
        ) : buildings.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="Aucun batiment configure"
            description="Creez votre premier batiment pour commencer"
            action={() => { setEditBuilding(null); setShowBuildingModal(true); }}
            actionLabel="Creer le premier batiment"
            actionIcon={Plus}
          />
        ) : (
          <Stack gap={0}>
            {buildings.map(building => (
              <BuildingCard
                key={building._id || building.id}
                building={building}
                expanded={expandedBuildings[building._id || building.id]}
                onToggle={() => toggleExpand(building._id || building.id)}
                onEdit={() => { setEditBuilding(building); setShowBuildingModal(true); }}
                onDelete={() => handleDeleteBuilding(building._id || building.id)}
                onAddFloor={(floorData) => handleAddFloor(building._id || building.id, floorData)}
                onUpdateFloor={(floorId, floorData) => handleUpdateFloor(building._id || building.id, floorId, floorData)}
                onDeleteFloor={(floorId) => handleDeleteFloor(building._id || building.id, floorId)}
                onMoveFloor={(floorId, direction) => handleMoveFloor(building._id || building.id, floorId, direction)}
              />
            ))}
          </Stack>
        )}
      </Card>

      <BuildingModal
        isOpen={showBuildingModal}
        building={editBuilding}
        onClose={() => { setShowBuildingModal(false); setEditBuilding(null); }}
        onSave={(data) => {
          if (editBuilding) {
            handleUpdateBuilding(editBuilding._id || editBuilding.id, data);
          } else {
            handleCreateBuilding(data);
          }
        }}
      />
    </Page>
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
    <Stack gap={0} className="py-4 border-b border-gray-100 last:border-b-0">
      <Flex justify="between" align="start">
        <Inline gap={4}>
          <IconButton
            icon={expanded ? ChevronUp : ChevronDown}
            onClick={onToggle}
            variant="secondary"
          />
          <Flex gap={0} className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg items-center justify-center text-white font-bold text-sm">
            {building.name?.charAt(0) || 'B'}
          </Flex>
          <Stack gap={1}>
            <Inline gap={2}>
              <span className="font-bold text-gray-900">{building.name}</span>
              {building.code && (
                <Badge variant="default" className="font-mono">{building.code}</Badge>
              )}
              {building.active === false && (
                <Badge variant="error">Inactif</Badge>
              )}
            </Inline>
            <Inline gap={4}>
              {building.address && (
                <Inline gap={1}>
                  <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
                  <Muted>{building.address}</Muted>
                </Inline>
              )}
              <Inline gap={1}>
                <Layers size={14} strokeWidth={1.5} className="text-gray-400" />
                <Muted>{building.floors?.length || 0} etage(s)</Muted>
              </Inline>
            </Inline>
          </Stack>
        </Inline>

        <Inline gap={2}>
          <IconButton
            icon={Edit2}
            onClick={onEdit}
            variant="primary"
            title="Modifier le batiment"
          />
          <IconButton
            icon={Trash2}
            onClick={onDelete}
            variant="danger-ghost"
            title="Supprimer le batiment"
          />
        </Inline>
      </Flex>

      {expanded && (
        <Stack gap={0} className="mt-4 ml-16">
          {sortedFloors.length === 0 ? (
            <Muted className="py-2 italic">Aucun etage configure</Muted>
          ) : (
            sortedFloors.map((floor, index) => (
              <Flex
                key={floor.id}
                justify="between"
                align="center"
                className="py-3 border-b border-gray-100 last:border-b-0 group"
              >
                {editingFloor === floor.id ? (
                  <Inline gap={2} className="flex-1">
                    <Input
                      type="text"
                      defaultValue={floor.name}
                      className="flex-1"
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
                    <IconButton
                      icon={X}
                      onClick={() => setEditingFloor(null)}
                      variant="ghost"
                    />
                  </Inline>
                ) : (
                  <>
                    <Inline gap={3}>
                      <Home size={14} strokeWidth={1.5} className="text-gray-400" />
                      <span className="font-medium text-gray-700">{floor.name}</span>
                      <Muted>(niveau {floor.level ?? 0})</Muted>
                    </Inline>
                    <Inline gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <IconButton
                        icon={ArrowUp}
                        onClick={() => onMoveFloor(floor.id, 'up')}
                        disabled={index === 0}
                        variant="ghost"
                        title="Monter"
                      />
                      <IconButton
                        icon={ArrowDown}
                        onClick={() => onMoveFloor(floor.id, 'down')}
                        disabled={index === sortedFloors.length - 1}
                        variant="ghost"
                        title="Descendre"
                      />
                      <IconButton
                        icon={Edit2}
                        onClick={() => setEditingFloor(floor.id)}
                        variant="primary"
                        title="Modifier"
                      />
                      <IconButton
                        icon={Trash2}
                        onClick={() => onDeleteFloor(floor.id)}
                        variant="danger-ghost"
                        title="Supprimer"
                      />
                    </Inline>
                  </>
                )}
              </Flex>
            ))
          )}

          {showAddFloor ? (
            <Flex justify="start" align="center" gap={2} className="py-3 border-b border-gray-100">
              <Input
                type="text"
                value={newFloorName}
                onChange={(e) => setNewFloorName(e.target.value)}
                placeholder="Nom de l'etage (ex: RDC, 1er etage)"
                className="flex-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddFloor();
                  if (e.key === 'Escape') setShowAddFloor(false);
                }}
              />
              <Input
                type="number"
                value={newFloorLevel}
                onChange={(e) => setNewFloorLevel(parseInt(e.target.value) || 0)}
                placeholder="Niveau"
                className="w-20 text-center"
                title="Niveau (-1 pour sous-sol, 0 pour RDC, etc.)"
              />
              <IconButton
                icon={Check}
                onClick={handleAddFloor}
                variant="primary"
              />
              <IconButton
                icon={X}
                onClick={() => setShowAddFloor(false)}
                variant="ghost"
              />
            </Flex>
          ) : (
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => setShowAddFloor(true)}
              className="py-3"
            >
              Ajouter un etage
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  );
}

// Building Modal Component
function BuildingModal({ isOpen, building, onClose, onSave }) {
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

  // Reset form when building changes
  useEffect(() => {
    setFormData({
      name: building?.name || '',
      code: building?.code || '',
      address: building?.address || '',
      description: building?.description || '',
      active: building?.active !== false,
      floors: building?.floors || [],
    });
  }, [building]);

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
        name: i === 0 ? 'RDC' : `${i}${i === 1 ? 'er' : 'eme'} etage`,
        level: i,
        order: i,
      });
    }
    setFormData({ ...formData, floors });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={building ? 'Modifier le batiment' : 'Nouveau batiment'}
      size="lg"
      footer={
        <Inline gap={3}>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="primary-solid"
            onClick={handleSubmit}
            loading={submitting}
            disabled={!formData.name.trim()}
          >
            {building ? 'Mettre a jour' : 'Creer'}
          </Button>
        </Inline>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={5}>
          <ContentGrid columns={2}>
            <FormField label="Nom du batiment" required>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Batiment Principal"
                required
              />
            </FormField>
            <FormField label="Code court">
              <Input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="font-mono"
                placeholder="Ex: BAT-A"
                maxLength={10}
              />
            </FormField>
          </ContentGrid>

          <FormField label="Adresse">
            <Input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Ex: 123 Rue Example, Abidjan"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description optionnelle..."
              rows={3}
            />
          </FormField>

          <Card>
            <Flex justify="between" align="center" className="pb-3 border-b border-gray-100">
              <Inline gap={2}>
                <Layers size={14} strokeWidth={1.5} className="text-primary-600" />
                <span className="text-sm font-medium text-gray-700">
                  Etages ({formData.floors.length})
                </span>
              </Inline>
              {formData.floors.length === 0 && (
                <Inline gap={2}>
                  <Button variant="primary" size="sm" onClick={() => generateDefaultFloors(2)}>
                    2 etages
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => generateDefaultFloors(3)}>
                    3 etages
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => generateDefaultFloors(5)}>
                    5 etages
                  </Button>
                </Inline>
              )}
            </Flex>

            {formData.floors.length > 0 && (
              <Stack gap={0} className="max-h-48 overflow-y-auto">
                {formData.floors
                  .sort((a, b) => (a.level || 0) - (b.level || 0))
                  .map((floor) => (
                    <Flex
                      key={floor.id}
                      justify="between"
                      align="center"
                      gap={2}
                      className="py-3 border-b border-gray-100 last:border-b-0"
                    >
                      <Inline gap={2} className="flex-1">
                        <Home size={14} strokeWidth={1.5} className="text-gray-400 flex-shrink-0" />
                        <Input
                          type="text"
                          value={floor.name}
                          onChange={(e) => updateFloorName(floor.id, e.target.value)}
                          className="flex-1 py-1.5"
                          placeholder="Nom de l'etage"
                        />
                      </Inline>
                      <Inline gap={1}>
                        <Muted>Niv.</Muted>
                        <Input
                          type="number"
                          value={floor.level || 0}
                          onChange={(e) => updateFloorLevel(floor.id, e.target.value)}
                          className="w-16 py-1.5 text-center"
                        />
                      </Inline>
                      <IconButton
                        icon={Trash2}
                        onClick={() => removeFloor(floor.id)}
                        variant="danger-ghost"
                      />
                    </Flex>
                  ))}
              </Stack>
            )}

            <Flex justify="start" align="center" gap={2} className="py-3 border-t border-gray-100">
              <Plus size={14} strokeWidth={1.5} className="text-primary-500 flex-shrink-0" />
              <Input
                type="text"
                value={newFloorName}
                onChange={(e) => setNewFloorName(e.target.value)}
                placeholder="Nom de l'etage (ex: RDC, 1er etage)"
                className="flex-1 py-1.5"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addFloor();
                  }
                }}
              />
              <Inline gap={1}>
                <Muted className="text-primary-500">Niv.</Muted>
                <Input
                  type="number"
                  value={newFloorLevel}
                  onChange={(e) => setNewFloorLevel(parseInt(e.target.value) || 0)}
                  className="w-16 py-1.5 text-center"
                />
              </Inline>
              <Button
                variant="primary"
                size="sm"
                onClick={addFloor}
                disabled={!newFloorName.trim()}
              >
                Ajouter
              </Button>
            </Flex>
            <Muted className="px-1 pb-2 block">
              Niveau : -1 pour sous-sol, 0 pour RDC, 1 pour 1er etage, etc.
            </Muted>
          </Card>

          <Checkbox
            label="Batiment actif (visible dans les selections)"
            checked={formData.active}
            onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
          />
        </Stack>
      </form>
    </Modal>
  );
}
