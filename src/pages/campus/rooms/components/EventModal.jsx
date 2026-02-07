import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  Stack,
  Inline,
  Modal,
  Button,
  FormField,
  Input,
  Select,
  Textarea,
  ContentGrid,
} from '../../../../components/ui';
import { EVENT_TYPES } from './constants';

export default function EventModal({ event, rooms, onClose, onSave, onDelete }) {
  const [formData, setFormData] = useState(() => {
    const defaultData = {
      title: '',
      type: 'meetup',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '12:00',
      roomId: rooms[0]?.id || '',
      description: '',
      organizer: '',
      capacity: 0,
    };

    if (!event) return defaultData;
    return { ...defaultData, ...event };
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={event ? 'Modifier l\'evenement' : 'Nouvel evenement campus'}
      size="lg"
      footer={
        <Inline gap={3}>
          {onDelete && (
            <Button
              variant="danger"
              icon={Trash2}
              onClick={() => {
                if (confirm('Etes-vous sur de vouloir supprimer cet evenement ?')) {
                  onDelete();
                }
              }}
            >
              Supprimer
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            {event ? 'Mettre a jour' : 'Creer l\'evenement'}
          </Button>
        </Inline>
      }
    >
      <Stack gap={4}>
        <FormField label="Titre" required>
          <Input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </FormField>

        <FormField label="Type d'evenement">
          <Select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            fullWidth
          >
            {Object.entries(EVENT_TYPES).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </Select>
        </FormField>

        <ContentGrid columns={2}>
          <FormField label="Date" required>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </FormField>
          <FormField label="Salle" required>
            <Select
              value={formData.roomId}
              onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
              fullWidth
              required
            >
              {rooms.map(room => (
                <option key={room.id} value={room.id}>
                  {room.name} ({room.capacity} places)
                </option>
              ))}
            </Select>
          </FormField>
        </ContentGrid>

        <ContentGrid columns={2}>
          <FormField label="Heure de debut" required>
            <Input
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              required
            />
          </FormField>
          <FormField label="Heure de fin" required>
            <Input
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              required
            />
          </FormField>
        </ContentGrid>

        <FormField label="Organisateur">
          <Input
            type="text"
            value={formData.organizer}
            onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
            placeholder="Nom de l'organisateur ou de l'association"
          />
        </FormField>

        <FormField label="Description">
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Description de l'evenement..."
            rows={4}
          />
        </FormField>
      </Stack>
    </Modal>
  );
}
