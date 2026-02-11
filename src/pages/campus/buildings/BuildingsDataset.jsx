import React, { useState, useEffect } from 'react';
import { Dataset } from '../../../components/dataset';
import {
  Modal,
  FormField,
  Input,
  Textarea,
  Checkbox,
  Button,
  ActionBar,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  Title,
  Muted,
  Card,
  IconButton,
} from '../../../components/ui';
import { Layers, Plus, Trash2, Home } from 'lucide-react';
import apiService from '../../../services/apiService';

/**
 * Building Modal - Create/Edit building with floors
 */
function BuildingModal({ isOpen, data: building, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    address: '',
    description: '',
    active: true,
    floors: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [newFloorName, setNewFloorName] = useState('');
  const [newFloorLevel, setNewFloorLevel] = useState(0);

  // Reset form when building changes
  useEffect(() => {
    if (building) {
      setFormData({
        name: building.name || '',
        code: building.code || '',
        address: building.address || '',
        description: building.description || '',
        active: building.active !== false,
        floors: building.floors || [],
      });
    } else {
      setFormData({
        name: '',
        code: '',
        address: '',
        description: '',
        active: true,
        floors: [],
      });
    }
  }, [building]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setSubmitting(true);
    try {
      await onSave(formData);
    } finally {
      setSubmitting(false);
    }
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
        <ActionBar>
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
        </ActionBar>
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

/**
 * BuildingsDataset - Buildings page using the generic Dataset component
 */
export default function BuildingsDataset() {
  return (
    <Dataset
      configId="buildings"
      modals={{
        BuildingModal,
      }}
    />
  );
}
