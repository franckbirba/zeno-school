import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MapPin, Users, Clock, Calendar, ChevronDown, ChevronRight,
  Check, X, AlertCircle, Building2, Wifi, Monitor, Wind,
  Search, RefreshCw, Info, Sparkles
} from 'lucide-react';
import apiService from '../services/apiService';
import { Badge, Button, Alert, LoadingSpinner, EmptyState, Tabs, Tab } from './ui';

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
      <div
        key={room._id}
        className={`bg-gray-50 rounded-2xl transition-all ${
          isSelected
            ? 'ring-2 ring-primary-500 bg-primary-500/5'
            : isAvailable
            ? 'hover:bg-gray-100/80 cursor-pointer'
            : 'opacity-75'
        }`}
      >
        <div
          className="p-4"
          onClick={() => isAvailable && handleSelectRoom(room)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Building2 size={16} strokeWidth={1.75} className={isAvailable ? 'text-primary-600' : 'text-gray-400'} />
                <span className="font-medium text-gray-900">{room.name}</span>
                {room.code && (
                  <span className="text-xs text-gray-500">({room.code})</span>
                )}
              </div>

              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <MapPin size={14} strokeWidth={1.75} />
                  {room.building}{room.floor && `, ${room.floor}`}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={14} strokeWidth={1.75} />
                  {room.capacity} places
                </span>
                {room.type && (
                  <Badge variant="default" size="sm">
                    {ROOM_TYPE_LABELS[room.type] || room.type}
                  </Badge>
                )}
              </div>

              {room.equipment && room.equipment.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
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
                </div>
              )}
            </div>

            <div className="flex flex-col items-end gap-2">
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
            </div>
          </div>

          {reason && !isAvailable && (
            <p className="text-sm text-gray-500 mt-3 flex items-center gap-1">
              <Info size={14} strokeWidth={1.75} />
              {reason}
            </p>
          )}
        </div>

        {/* Available slots for unavailable rooms */}
        {isExpanded && roomSlots[room._id] && (
          <div className="border-t border-gray-200 p-4 bg-white/50 rounded-b-2xl">
            <p className="text-sm font-medium text-gray-900 mb-3">Creneaux disponibles ce jour :</p>
            {roomSlots[room._id].length > 0 ? (
              <div className="flex flex-wrap gap-2">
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
              </div>
            ) : (
              <p className="text-sm text-gray-500">Aucun creneau disponible ce jour</p>
            )}
          </div>
        )}
      </div>
    );
  };

  // Main render
  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header with criteria */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-500">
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
        </div>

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
      </div>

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
        <div className="bg-gray-50 rounded-2xl p-12 text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-3" />
          <p className="text-sm text-gray-500">Recherche des disponibilites...</p>
        </div>
      ) : searchMode === 'available' ? (
        // Available rooms
        <div className="space-y-3">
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
        </div>
      ) : searchMode === 'all' ? (
        // All rooms
        <div className="space-y-3">
          {availableRooms.map(room => renderRoomCard(room, true))}
          {unavailableRooms.map(({ room, reason }) => renderRoomCard(room, false, reason))}
        </div>
      ) : searchMode === 'suggestions' && suggestions ? (
        // Suggestions
        <div className="space-y-6">
          {/* Other rooms at the same time */}
          {suggestions.sameDateTime?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Building2 size={16} strokeWidth={1.75} />
                Autres salles disponibles au meme moment
              </h4>
              <div className="space-y-2">
                {suggestions.sameDateTime.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="w-full text-left bg-gray-50 rounded-2xl p-4 hover:bg-gray-100/80 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-900">{sug.room.name}</span>
                        <span className="text-sm text-gray-500 ml-2">({sug.room.capacity} places)</span>
                      </div>
                      <Badge variant="info" size="lg">
                        Meme creneau
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Other slots on the same day */}
          {suggestions.sameDayOtherTimes?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Clock size={16} strokeWidth={1.75} />
                Autres creneaux le meme jour
              </h4>
              <div className="flex flex-wrap gap-2">
                {suggestions.sameDayOtherTimes.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="bg-gray-50 rounded-xl px-4 py-3 hover:bg-gray-100/80 transition-colors"
                  >
                    <div className="text-sm font-medium text-gray-900">
                      {sug.startTime} - {sug.endTime}
                    </div>
                    <div className="text-xs text-gray-500">{sug.room.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Other days */}
          {suggestions.otherDays?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Calendar size={16} strokeWidth={1.75} />
                Autres jours disponibles
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {suggestions.otherDays.slice(0, 6).map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100/80 transition-colors text-left"
                  >
                    <div className="text-sm font-medium text-gray-900">
                      {new Date(sug.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </div>
                    <div className="text-xs text-gray-500">{sug.startTime} - {sug.endTime}</div>
                    <div className="text-xs text-gray-400 mt-1">{sug.room.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!suggestions.sameDateTime?.length && !suggestions.sameDayOtherTimes?.length && !suggestions.otherDays?.length && (
            <EmptyState
              icon={AlertCircle}
              title="Aucune suggestion"
              description="Aucune alternative n'est disponible pour ce creneau."
            />
          )}
        </div>
      ) : !date || !startTime || !endTime ? (
        <EmptyState
          icon={Search}
          title="Recherche de salles"
          description="Selectionnez une date et un horaire pour rechercher les salles disponibles."
        />
      ) : null}
    </div>
  );
}
