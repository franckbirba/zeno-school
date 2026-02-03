import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MapPin, Users, Clock, Calendar, ChevronDown, ChevronRight,
  Check, X, AlertCircle, Building2, Wifi, Monitor, Wind,
  Search, RefreshCw, Info, Sparkles
} from 'lucide-react';
import apiService from '../services/apiService';

// Icônes pour les équipements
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
  projector: 'Vidéoprojecteur',
  whiteboard: 'Tableau blanc',
  smartboard: 'Tableau interactif',
  video_conference: 'Visioconférence',
  computers: 'Ordinateurs',
  air_conditioning: 'Climatisation',
  sound_system: 'Sonorisation',
  microphone: 'Micro',
  webcam: 'Webcam',
  printer: 'Imprimante',
  coffee_machine: 'Machine à café',
  screen: 'Écran',
};

const ROOM_TYPE_LABELS = {
  classroom: 'Salle de classe',
  amphitheater: 'Amphithéâtre',
  meeting_room: 'Salle de réunion',
  computer_lab: 'Salle informatique',
  workshop: 'Atelier',
  conference_room: 'Salle de conférence',
  other: 'Autre',
};

/**
 * Composant générique de sélection de salle avec gestion des disponibilités
 *
 * Props:
 * - date: Date de la réservation (format YYYY-MM-DD)
 * - startTime: Heure de début (format HH:mm)
 * - endTime: Heure de fin (format HH:mm)
 * - minCapacity: Capacité minimum requise
 * - selectedRoom: Salle actuellement sélectionnée
 * - onSelect: Callback appelé quand une salle est sélectionnée (room, slot)
 * - onSlotChange: Callback pour proposer un changement de créneau
 * - source: Type de source pour la réservation (ex: 'class_council', 'event', etc.)
 * - requiredEquipment: Équipements requis []
 * - showAlternatives: Afficher les alternatives si créneau non disponible
 * - className: Classes CSS additionnelles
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

  // Stabiliser requiredEquipment pour éviter les boucles infinies
  const equipmentKey = useMemo(() => JSON.stringify(requiredEquipment || []), [requiredEquipment]);
  const stableEquipment = useMemo(() => requiredEquipment || [], [equipmentKey]);

  // Charger toutes les salles
  const fetchRooms = useCallback(async () => {
    try {
      const data = await apiService.request('/rooms');
      setRooms(data);
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError('Impossible de charger les salles');
    }
  }, []);

  // Rechercher les salles disponibles pour le créneau demandé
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

      // Si aucune salle disponible et alternatives demandées, charger les suggestions
      if (data.available.length === 0 && showAlternatives) {
        await loadSuggestions();
      } else {
        setSuggestions(null);
      }
    } catch (err) {
      console.error('Error searching rooms:', err);
      setError('Erreur lors de la recherche de disponibilités');
    } finally {
      setLoading(false);
    }
  }, [date, startTime, endTime, minCapacity, stableEquipment, showAlternatives]);

  // Charger les suggestions d'alternatives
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

  // Charger les créneaux disponibles pour une salle spécifique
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

  // Calcul de la durée en minutes
  const calculateDuration = (start, end) => {
    if (!start || !end) return 60;
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    return (endH * 60 + endM) - (startH * 60 + startM);
  };

  // Effet: charger les salles au montage
  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Effet: rechercher les disponibilités quand les paramètres changent
  useEffect(() => {
    if (date && startTime && endTime) {
      searchAvailableRooms();
    }
  }, [date, startTime, endTime, minCapacity, searchAvailableRooms]);

  // Toggle expansion d'une salle pour voir ses créneaux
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

  // Sélectionner une salle
  const handleSelectRoom = (room, slot = null) => {
    if (onSelect) {
      onSelect(room, slot);
    }
  };

  // Appliquer une suggestion de créneau alternatif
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

  // Rendu d'une carte de salle
  const renderRoomCard = (room, isAvailable = true, reason = null) => {
    const isSelected = selectedRoom?._id === room._id || selectedRoom?.id === room._id;
    const isExpanded = expandedRoom === room._id;

    return (
      <div
        key={room._id}
        className={`border rounded-lg transition-all ${
          isSelected
            ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
            : isAvailable
            ? 'border-gray-200 hover:border-primary-300 hover:shadow-sm cursor-pointer'
            : 'border-gray-200 bg-gray-50 opacity-75'
        }`}
      >
        <div
          className="p-3"
          onClick={() => isAvailable && handleSelectRoom(room)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Building2 size={16} className={isAvailable ? 'text-primary-600' : 'text-gray-400'} />
                <span className="font-medium text-gray-900">{room.name}</span>
                {room.code && (
                  <span className="text-xs text-gray-500">({room.code})</span>
                )}
              </div>

              <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {room.building}{room.floor && `, ${room.floor}`}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={14} />
                  {room.capacity} places
                </span>
                {room.type && (
                  <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full">
                    {ROOM_TYPE_LABELS[room.type] || room.type}
                  </span>
                )}
              </div>

              {room.equipment && room.equipment.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {room.equipment.slice(0, 4).map(eq => (
                    <span
                      key={eq}
                      className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full"
                    >
                      {EQUIPMENT_LABELS[eq] || eq}
                    </span>
                  ))}
                  {room.equipment.length > 4 && (
                    <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                      +{room.equipment.length - 4}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col items-end gap-2">
              {isAvailable ? (
                isSelected ? (
                  <span className="flex items-center gap-1 text-xs font-medium text-primary-600 bg-primary-100 px-2 py-1 rounded-full">
                    <Check size={14} />
                    Sélectionnée
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                    <Check size={14} />
                    Disponible
                  </span>
                )
              ) : (
                <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">
                  <X size={14} />
                  Indisponible
                </span>
              )}

              {!isAvailable && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRoomExpansion(room._id);
                  }}
                  className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700"
                >
                  <Clock size={14} />
                  Voir créneaux
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              )}
            </div>
          </div>

          {reason && !isAvailable && (
            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
              <Info size={12} />
              {reason}
            </p>
          )}
        </div>

        {/* Créneaux disponibles pour les salles indisponibles */}
        {isExpanded && roomSlots[room._id] && (
          <div className="border-t border-gray-200 p-3 bg-gray-50">
            <p className="text-xs font-medium text-gray-700 mb-2">Créneaux disponibles ce jour :</p>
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
                    className="text-xs px-3 py-1.5 bg-white border border-primary-200 text-primary-700 rounded-lg hover:bg-primary-50 transition-colors"
                  >
                    {slot.startTime} - {slot.endTime}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500">Aucun créneau disponible ce jour</p>
            )}
          </div>
        )}
      </div>
    );
  };

  // Rendu principal
  return (
    <div className={`space-y-4 ${className}`}>
      {/* En-tête avec critères */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar size={16} />
          <span>{date ? new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Date non définie'}</span>
          {startTime && endTime && (
            <>
              <span className="text-gray-400">|</span>
              <Clock size={16} />
              <span>{startTime} - {endTime}</span>
            </>
          )}
          {minCapacity > 0 && (
            <>
              <span className="text-gray-400">|</span>
              <Users size={16} />
              <span>{minCapacity}+ places</span>
            </>
          )}
        </div>

        <button
          onClick={searchAvailableRooms}
          disabled={loading}
          className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {/* Erreur */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Onglets de mode */}
      {!loading && (availableRooms.length > 0 || unavailableRooms.length > 0) && (
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setSearchMode('available')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              searchMode === 'available'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Disponibles ({availableRooms.length})
          </button>
          <button
            onClick={() => setSearchMode('all')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              searchMode === 'all'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Toutes les salles ({availableRooms.length + unavailableRooms.length})
          </button>
          {suggestions && (
            <button
              onClick={() => setSearchMode('suggestions')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1 ${
                searchMode === 'suggestions'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Sparkles size={14} />
              Suggestions
            </button>
          )}
        </div>
      )}

      {/* Contenu selon le mode */}
      {loading ? (
        <div className="text-center py-8 text-gray-500">
          <RefreshCw size={24} className="animate-spin mx-auto mb-2" />
          <p className="text-sm">Recherche des disponibilités...</p>
        </div>
      ) : searchMode === 'available' ? (
        // Salles disponibles
        <div className="space-y-2">
          {availableRooms.length > 0 ? (
            availableRooms.map(room => renderRoomCard(room, true))
          ) : (
            <div className="text-center py-6 text-gray-500">
              <AlertCircle size={24} className="mx-auto mb-2 text-amber-500" />
              <p className="text-sm">Aucune salle disponible pour ce créneau</p>
              {suggestions && (
                <button
                  onClick={() => setSearchMode('suggestions')}
                  className="mt-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Voir les alternatives suggérées
                </button>
              )}
            </div>
          )}
        </div>
      ) : searchMode === 'all' ? (
        // Toutes les salles
        <div className="space-y-2">
          {availableRooms.map(room => renderRoomCard(room, true))}
          {unavailableRooms.map(({ room, reason }) => renderRoomCard(room, false, reason))}
        </div>
      ) : searchMode === 'suggestions' && suggestions ? (
        // Suggestions
        <div className="space-y-4">
          {/* Autres salles au même moment */}
          {suggestions.sameDateTime?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Building2 size={16} />
                Autres salles disponibles au même moment
              </h4>
              <div className="space-y-2">
                {suggestions.sameDateTime.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-900">{sug.room.name}</span>
                        <span className="text-sm text-gray-500 ml-2">({sug.room.capacity} places)</span>
                      </div>
                      <span className="text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                        Même créneau
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Autres créneaux le même jour */}
          {suggestions.sameDayOtherTimes?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Clock size={16} />
                Autres créneaux le même jour
              </h4>
              <div className="flex flex-wrap gap-2">
                {suggestions.sameDayOtherTimes.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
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

          {/* Autres jours */}
          {suggestions.otherDays?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Calendar size={16} />
                Autres jours disponibles
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {suggestions.otherDays.slice(0, 6).map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplySuggestion(sug)}
                    className="p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors text-left"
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
            <div className="text-center py-6 text-gray-500">
              <AlertCircle size={24} className="mx-auto mb-2" />
              <p className="text-sm">Aucune suggestion disponible</p>
            </div>
          )}
        </div>
      ) : !date || !startTime || !endTime ? (
        <div className="text-center py-8 text-gray-500">
          <Search size={24} className="mx-auto mb-2" />
          <p className="text-sm">Sélectionnez une date et un horaire pour rechercher les salles disponibles</p>
        </div>
      ) : null}
    </div>
  );
}
