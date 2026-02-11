import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { Dataset } from '../../../components/dataset';
import {
  Modal,
  Button,
  Inline,
  Stack,
  Flex,
  Muted,
  Title,
  Text,
  Badge,
  Card,
  CardContent,
} from '../../../components/ui';
import apiService from '../../../services/apiService';
import RoomModal from './components/RoomModal';
import EventModal from './components/EventModal';
import { EVENT_TYPES } from './components/constants';

/**
 * RoomModalWrapper - Adapts the existing RoomModal for Dataset pattern
 */
function RoomModalWrapper({ isOpen, data: room, onClose, onSave }) {
  const [buildings, setBuildings] = useState([]);

  useEffect(() => {
    const fetchBuildings = async () => {
      try {
        const settings = await apiService.getSettings();
        if (settings?.buildings && Array.isArray(settings.buildings)) {
          setBuildings(settings.buildings);
        }
      } catch (error) {
        console.error('Error fetching buildings:', error);
      }
    };
    fetchBuildings();
  }, []);

  const handleSave = async (roomData) => {
    await onSave(roomData);
    onClose();
  };

  return (
    <RoomModal
      room={room}
      buildings={buildings}
      onClose={onClose}
      onSave={handleSave}
    />
  );
}

/**
 * EventModalWrapper - Adapts EventModal for planning view interactions
 */
function EventModalWrapper({ isOpen, data: event, onClose, onRefresh }) {
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await apiService.getRooms();
        setRooms(data.map(room => ({
          id: room._id,
          _id: room._id,
          name: room.name,
          capacity: room.capacity,
        })));
      } catch (error) {
        console.error('Error fetching rooms:', error);
      }
    };
    fetchRooms();
  }, []);

  const handleSave = async (eventData) => {
    try {
      if (event && event._id) {
        await apiService.updatePlanningEvent(event._id, eventData);
      } else {
        await apiService.createPlanningEvent({
          ...eventData,
          isCampusEvent: true,
          promotionId: null,
        });
      }
      onRefresh?.();
      onClose();
    } catch (error) {
      console.error('Error saving event:', error);
      if (error.response?.status === 409 || error.error?.includes('disponible')) {
        const conflicts = error.response?.data?.conflicts || error.conflicts || [];
        let message = 'La salle n\'est pas disponible pour ce creneau.';
        if (conflicts.length > 0) {
          message += '\n\nCreneaux en conflit:\n' + conflicts.map(c => `- ${c.title}: ${c.startTime} - ${c.endTime}`).join('\n');
        }
        alert(message);
      } else {
        alert(error.message || error.error || 'Erreur lors de l\'enregistrement');
      }
    }
  };

  const handleDelete = async () => {
    if (!event?._id) return;
    try {
      await apiService.deletePlanningEvent(event._id);
      onRefresh?.();
      onClose();
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Erreur lors de la suppression');
    }
  };

  if (rooms.length === 0) {
    return null; // Wait for rooms to load
  }

  return (
    <EventModal
      event={event}
      rooms={rooms}
      onClose={onClose}
      onSave={handleSave}
      onDelete={event?._id ? handleDelete : null}
    />
  );
}

/**
 * EventDetailModal - Shows event details with link to Events module
 */
function EventDetailModal({ isOpen, data: event, onClose }) {
  const navigate = useNavigate();

  if (!event) return null;

  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;

  const handleOpenInEvents = () => {
    onClose();
    // Navigate to the event detail/edit page in Events module
    navigate(`/events/${event._id}`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detail de l'evenement"
      size="md"
      footer={
        <Inline gap={3}>
          <Button variant="secondary" onClick={onClose}>
            Fermer
          </Button>
          <Button variant="primary" icon={ExternalLink} onClick={handleOpenInEvents}>
            Ouvrir dans Events
          </Button>
        </Inline>
      }
    >
      <Stack gap={4}>
        <Card>
          <CardContent>
            <Flex justify="between" align="start">
              <Stack gap={1}>
                <Title>{event.title}</Title>
                <Muted>{event.roomName || 'Salle non specifiee'}</Muted>
              </Stack>
              <Badge className={eventType.color + ' text-white'}>
                {eventType.label}
              </Badge>
            </Flex>
          </CardContent>
        </Card>

        <Stack gap={2}>
          <Flex justify="between">
            <Muted>Date</Muted>
            <Text>{event.date ? new Date(event.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</Text>
          </Flex>
          <Flex justify="between">
            <Muted>Horaires</Muted>
            <Text>{event.startTime} - {event.endTime}</Text>
          </Flex>
          {event.description && (
            <Stack gap={1}>
              <Muted>Description</Muted>
              <Text className="text-sm">{event.description}</Text>
            </Stack>
          )}
        </Stack>
      </Stack>
    </Modal>
  );
}

/**
 * RoomsDataset - Rooms page using the generic Dataset component
 * With integrated planning view for room availability
 */
export default function RoomsDataset() {
  return (
    <Dataset
      configId="rooms"
      modals={{
        RoomModal: RoomModalWrapper,
        EventModal: EventModalWrapper,
        EventDetailModal: EventDetailModal,
      }}
    />
  );
}
