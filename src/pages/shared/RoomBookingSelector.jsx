import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MapPin, Users, Clock, Calendar, ChevronDown, ChevronRight,
  Check, X, AlertCircle, Building2, Wifi, Monitor, Wind,
  Search, RefreshCw, Info, Sparkles
} from 'lucide-react';
import apiService from '../../services/apiService';
import {
  Badge, Button, Alert, LoadingSpinner, EmptyState, Tabs, Tab,
  Card, Stack, Flex, Inline, Grid, Title, Muted, Center
} from '../../components/ui';

// Equipment icons mapping
const EQUIPMENT_ICONS = {
  projector: Monitor,
  whiteboard: Monitor,
  smartboard: Monitor,
  video_conference: Wifi,
  computers: Monitor,
  air_conditioning: Wind,
  sound_system: Monitor,
  microphone: Monitor,
  webcam: Monitor,
  printer: Monitor,
  coffee_machine: Monitor,
  screen: Monitor,
};

const EQUIPMENT_LABELS = {
  projector: 'Videoprojecteur',
  whiteboard: 'Tableau blanc',
  smartboard: 'Tableau interactif',
  video_conference: 'Visioconference',
  computers: 'Ordinateurs',
  air_conditioning: 'Climatisation',
  sound_system: 'Sonorisation',
  microphone: 'Micro',
  webcam: 'Webcam',
  printer: 'Imprimante',
  coffee_machine: 'Machine a cafe',
  screen: 'Ecran',
};

const ROOM_TYPE_LABELS = {
  classroom: 'Salle de classe',
  amphitheater: 'Amphitheatre',
  meeting_room: 'Salle de reunion',
  computer_lab: 'Salle informatique',
  workshop: 'Atelier',
  conference_room: 'Salle de conference',
  other: 'Autre',
};

/**
 * Room booking selector component with availability management
 *
 * Props:
 * - date: Booking date (YYYY-MM-DD format)
 * - startTime: Start time (HH:mm format)
 * - endTime: End time (HH:mm format)
 * - minCapacity: Minimum required capacity
 * - selectedRoom: Currently selected room
 * - onSelect: Callback when a room is selected (room, slot)
 * - onSlotChange: Callback for proposing a slot change
 * - source: Source type for booking (e.g. 'class_council', 'event', etc.)
 * - requiredEquipment: Required equipment []
 * - showAlternatives: Show alternatives if slot unavailable
 * - className: Additional CSS classes
 */
export default function RoomBookingSelector({
  date,
  startTime,
  endTime,
  minCapacity = 0,
  selectedRoom,
  onSelect,
  onSlotChange,
  source = 'manual',
  requiredEquipment = [],
  showAlternatives = true,
  className = '',
}) {
  const [rooms, setRooms] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [unavailableRooms, setUnavailableRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchMode, setSearchMode] = useState('available'); // 'available', 'all', 'suggestions'
  const [suggestions, setSuggestions] = useState(null);
  const [expandedRoom, setExpandedRoom] = useState(null);
  const [roomSlots, setRoomSlots] = useState({});

  // Stabilize requiredEquipment to avoid infinite loops
  const equipmentKey = useMemo(() => JSON.stringify(requiredEquipment || []), [requiredEquipment]);
  const stableEquipment = useMemo(() => requiredEquipment || [], [equipmentKey]);

  // Load all rooms
  const fetchRooms = useCallback(async () => {
    try {
      const data = await apiService.request('/rooms');
      setRooms(data);
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError('Impossible de charger les salles');
    }
  }, []);

  // Search for available rooms for the requested slot
  const searchAvailableRooms = useCallback(async () => {
    if (!date || !startTime || !endTime) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.request('/rooms/availability/search', {
        method: 'POST',
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          minCapacity: minCapacity || undefined,
          equipment: stableEquipment.length > 0 ? stableEquipment : undefined,
        }),
      });

      setAvailableRooms(data.available || []);
      setUnavailableRooms(data.unavailable || []);

      // If no available rooms and alternatives requested, load suggestions
      if (data.available.length === 0 && showAlternatives) {
        await loadSuggestions();
      } else {
        setSuggestions(null);
      }
    } catch (err) {
      console.error('Error searching rooms:', err);
      setError('Erreur lors de la recherche de disponibilites');
    } finally {
      setLoading(false);
    }
  }, [date, startTime, endTime, minCapacity, stableEquipment, showAlternatives]);

  // Load alternative suggestions
  const loadSuggestions = async () => {
    try {
      const data = await apiService.request('/rooms/availability/suggest', {
        method: 'POST',
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          minCapacity,
          preferredRoomId: selectedRoom?._id,
        }),
      });
      setSuggestions(data);
    } catch (err) {
      console.error('Error loading suggestions:', err);
    }
  };

  // Load available slots for a specific room
  const loadRoomSlots = async (roomId) => {
    if (!date) return;

    try {
      const duration = calculateDuration(startTime, endTime);
      const data = await apiService.request('/rooms/availability/slots', {
        method: 'POST',
        body: JSON.stringify({
          roomId,
          date,
          duration,
        }),
      });

      setRoomSlots(prev => ({
        ...prev,
        [roomId]: data.availableSlots,
      }));
    } catch (err) {
      console.error('Error loading room slots:', err);
    }
  };

  // Calculate duration in minutes
  const calculateDuration = (start, end) => {
    if (!start || !end) return 60;
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    return (endH * 60 + endM) - (startH * 60 + startM);
  };

  // Effect: load rooms on mount
  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Effect: search availability when parameters change
  useEffect(() => {
    if (date && startTime && endTime) {
      searchAvailableRooms();
    }
  }, [date, startTime, endTime, minCapacity, searchAvailableRooms]);

  // Toggle room expansion to see slots
  const toggleRoomExpansion = (roomId) => {
    if (expandedRoom === roomId) {
      setExpandedRoom(null);
    } else {
      setExpandedRoom(roomId);
      if (!roomSlots[roomId]) {
        loadRoomSlots(roomId);
      }
    }
  };

  // Select a room
  const handleSelectRoom = (room, slot = null) => {
    if (onSelect) {
      onSelect(room, slot);
    }
  };

  // Apply an alternative slot suggestion
  const handleApplySuggestion = (suggestion) => {
    if (onSlotChange && suggestion.date !== date) {
      onSlotChange({
        date: suggestion.date,
        startTime: suggestion.startTime,
        endTime: suggestion.endTime,
      });
    }
    handleSelectRoom(suggestion.room);
  };

  // Render a room card
  const renderRoomCard = (room, isAvailable = true, reason = null) => {
    const isSelected = selectedRoom?._id === room._id || selectedRoom?.id === room._id;
    const isExpanded = expandedRoom === room._id;

    return (
      <Card
        key={room._id}
        className={`bg-gray-50 rounded-2xl transition-all ${
          isSelected
            ? 'ring-2 ring-primary-500 bg-primary-500/5'
            : isAvailable
            ? 'hover:bg-gray-100/80 cursor-pointer'
            : 'opacity-75'
        }`}
      >
        <Stack
          gap={0}
          className="p-4"
          onClick={() => isAvailable && handleSelectRoom(room)}
        >
          <Flex align="start" justify="between">
            <Stack gap={2} className="flex-1">
              <Inline gap={2}>
                <Building2 size={16} strokeWidth={1.75} className={isAvailable ? 'text-primary-600' : 'text-gray-400'} />
                <span className="font-medium text-gray-900">{room.name}</span>
                {room.code && (
                  <Muted>({room.code})</Muted>
                )}
              </Inline>

              <Inline gap={4} className="text-sm text-gray-500">
                <Inline gap={1}>
                  <MapPin size={14} strokeWidth={1.75} />
                  <span>{room.building}{room.floor && `, ${room.floor}`}</span>
                </Inline>
                <Inline gap={1}>
                  <Users size={14} strokeWidth={1.75} />
                  <span>{room.capacity} places</span>
                </Inline>
                {room.type && (
                  <Badge variant="default" size="sm">
                    {ROOM_TYPE_LABELS[room.type] || room.type}
                  </Badge>
                )}
              </Inline>

              {room.equipment && room.equipment.length > 0 && (
                <Flex wrap gap={1} className="mt-1">
                  {room.equipment.slice(0, 4).map(eq => (
                    <Badge key={eq} variant="info" size="sm">
                      {EQUIPMENT_LABELS[eq] || eq}
                    </Badge>
                  ))}
                  {room.equipment.length > 4 && (
                    <Badge variant="default" size="sm">
                      +{room.equipment.length - 4}
                    </Badge>
                  )}
                </Flex>
              )}
            </Stack>

            <Stack gap={2} className="items-end">
              {isAvailable ? (
                isSelected ? (
                  <Badge variant="info" size="lg">
                    <Check size={14} strokeWidth={1.75} className="mr-1" />
                    Selectionnee
                  </Badge>
                ) : (
                  <Badge variant="success" size="lg">
                    <Check size={14} strokeWidth={1.75} className="mr-1" />
                    Disponible
                  </Badge>
                )
              ) : (
                <Badge variant="error" size="lg">
                  <X size={14} strokeWidth={1.75} className="mr-1" />
                  Indisponible
                </Badge>
              )}

              {!isAvailable && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRoomExpansion(room._id);
                  }}
                  className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  <Clock size={14} strokeWidth={1.75} />
                  Voir creneaux
                  {isExpanded ? <ChevronDown size={14} strokeWidth={1.75} /> : <ChevronRight size={14} strokeWidth={1.75} />}
                </button>
              )}
            </Stack>
          </Flex>

          {reason && !isAvailable && (
            <Inline gap={1} className="text-sm text-gray-500 mt-3">
              <Info size={14} strokeWidth={1.75} />
              <span>{reason}</span>
            </Inline>
          )}
        </Stack>

        {/* Available slots for unavailable rooms */}
        {isExpanded && roomSlots[room._id] && (
          <Stack gap={3} className="border-t border-gray-200 p-4 bg-white/50 rounded-b-2xl">
            <Title>Creneaux disponibles ce jour :</Title>
            {roomSlots[room._id].length > 0 ? (
              <Flex wrap gap={2}>
                {roomSlots[room._id].map((slot, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      handleSelectRoom(room, slot);
                      if (onSlotChange) {
                        onSlotChange({
                          date,
                          startTime: slot.startTime,
                          endTime: slot.endTime,
                        });
                      }
                    }}
                    className="btn-secondary text-sm"
                  >
                    {slot.startTime} - {slot.endTime}
                  </button>
                ))}
              </Flex>
            ) : (
              <Muted className="text-sm">Aucun creneau disponible ce jour</Muted>
            )}
          </Stack>
        )}
      </Card>
    );
  };

  // Main render
  return (
    <Stack gap={4} className={className}>
      {/* Header with criteria */}
      <Flex justify="between">
        <Inline gap={2} className="text-sm text-gray-500">
          <Calendar size={16} strokeWidth={1.75} />
          <span>{date ? new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Date non definie'}</span>
          {startTime && endTime && (
            <>
              <span className="text-gray-300">|</span>
              <Clock size={16} strokeWidth={1.75} />
              <span>{startTime} - {endTime}</span>
            </>
          )}
          {minCapacity > 0 && (
            <>
              <span className="text-gray-300">|</span>
              <Users size={16} strokeWidth={1.75} />
              <span>{minCapacity}+ places</span>
            </>
          )}
        </Inline>

        <Button
          variant="ghost"
          size="sm"
          onClick={searchAvailableRooms}
          disabled={loading}
          icon={RefreshCw}
          className={loading ? '[&_svg]:animate-spin' : ''}
        >
          Actualiser
        </Button>
      </Flex>

      {/* Error */}
      {error && (
        <Alert variant="error">
          {error}
        </Alert>
      )}

      {/* Mode tabs */}
      {!loading && (availableRooms.length > 0 || unavailableRooms.length > 0) && (
        <Tabs value={searchMode} onChange={setSearchMode}>
          <Tab value="available">
            Disponibles ({availableRooms.length})
          </Tab>
          <Tab value="all">
            Toutes les salles ({availableRooms.length + unavailableRooms.length})
          </Tab>
          {suggestions && (
            <Tab value="suggestions" icon={Sparkles}>
              Suggestions
            </Tab>
          )}
        </Tabs>
      )}

      {/* Content based on mode */}
      {loading ? (
        <Card className="bg-gray-50 rounded-2xl p-12">
          <Center>
            <Stack gap={3} className="items-center">
              <LoadingSpinner size="lg" />
              <Muted className="text-sm">Recherche des disponibilites...</Muted>
            </Stack>
          </Center>
        </Card>
      ) : searchMode === 'available' ? (
        // Available rooms
        <Stack gap={3}>
          {availableRooms.length > 0 ? (
            availableRooms.map(room => renderRoomCard(room, true))
          ) : (
            <EmptyState
              icon={AlertCircle}
              title="Aucune salle disponible"
              description="Aucune salle n'est disponible pour ce creneau."
              action={suggestions ? () => setSearchMode('suggestions') : undefined}
              actionLabel={suggestions ? 'Voir les alternatives' : undefined}
            />
          )}
        </Stack>
      ) : searchMode === 'all' ? (
        // All rooms
        <Stack gap={3}>
          {availableRooms.map(room => renderRoomCard(room, true))}
          {unavailableRooms.map(({ room, reason }) => renderRoomCard(room, false, reason))}
        </Stack>
      ) : searchMode === 'suggestions' && suggestions ? (
        // Suggestions
        <Stack gap={6}>
          {/* Other rooms at the same time */}
          {suggestions.sameDateTime?.length > 0 && (
            <Stack gap={3}>
              <Inline gap={2} className="text-sm font-medium text-gray-900">
                <Building2 size={16} strokeWidth={1.75} />
                <span>Autres salles disponibles au meme moment</span>
              </Inline>
              <Stack gap={2}>
                {suggestions.sameDateTime.map((sug, idx) => (
                  <Card
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="w-full text-left bg-gray-50 rounded-2xl p-4 hover:bg-gray-100/80 transition-colors cursor-pointer"
                  >
                    <Flex justify="between">
                      <Inline gap={2}>
                        <span className="font-medium text-gray-900">{sug.room.name}</span>
                        <Muted className="text-sm">({sug.room.capacity} places)</Muted>
                      </Inline>
                      <Badge variant="info" size="lg">
                        Meme creneau
                      </Badge>
                    </Flex>
                  </Card>
                ))}
              </Stack>
            </Stack>
          )}

          {/* Other slots on the same day */}
          {suggestions.sameDayOtherTimes?.length > 0 && (
            <Stack gap={3}>
              <Inline gap={2} className="text-sm font-medium text-gray-900">
                <Clock size={16} strokeWidth={1.75} />
                <span>Autres creneaux le meme jour</span>
              </Inline>
              <Flex wrap gap={2}>
                {suggestions.sameDayOtherTimes.map((sug, idx) => (
                  <Card
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="bg-gray-50 rounded-xl px-4 py-3 hover:bg-gray-100/80 transition-colors cursor-pointer"
                  >
                    <Stack gap={0}>
                      <span className="text-sm font-medium text-gray-900">
                        {sug.startTime} - {sug.endTime}
                      </span>
                      <Muted>{sug.room.name}</Muted>
                    </Stack>
                  </Card>
                ))}
              </Flex>
            </Stack>
          )}

          {/* Other days */}
          {suggestions.otherDays?.length > 0 && (
            <Stack gap={3}>
              <Inline gap={2} className="text-sm font-medium text-gray-900">
                <Calendar size={16} strokeWidth={1.75} />
                <span>Autres jours disponibles</span>
              </Inline>
              <Grid columns={2} gap={2} className="sm:grid-cols-3">
                {suggestions.otherDays.slice(0, 6).map((sug, idx) => (
                  <Card
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100/80 transition-colors text-left cursor-pointer"
                  >
                    <Stack gap={1}>
                      <span className="text-sm font-medium text-gray-900">
                        {new Date(sug.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                      <Muted>{sug.startTime} - {sug.endTime}</Muted>
                      <Muted className="mt-1">{sug.room.name}</Muted>
                    </Stack>
                  </Card>
                ))}
              </Grid>
            </Stack>
          )}

          {!suggestions.sameDateTime?.length && !suggestions.sameDayOtherTimes?.length && !suggestions.otherDays?.length && (
            <EmptyState
              icon={AlertCircle}
              title="Aucune suggestion"
              description="Aucune alternative n'est disponible pour ce creneau."
            />
          )}
        </Stack>
      ) : !date || !startTime || !endTime ? (
        <EmptyState
          icon={Search}
          title="Recherche de salles"
          description="Selectionnez une date et un horaire pour rechercher les salles disponibles."
        />
      ) : null}
    </Stack>
  );
}
