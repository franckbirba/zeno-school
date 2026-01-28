/**
 * Events Module - Campus Events Management
 *
 * TODO: API Migration Status
 * - Uses useApiStore for state management (apiStore.js)
 * - fetchEvents() called on mount to load data from backend
 * - addEvent and deleteEvent operations use API store methods
 * - Empty state handling implemented for when no events exist
 * - All mock data has been removed from this module
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useApiStore } from '../store/apiStore';
import apiService from '../services/apiService';
import {
  Calendar,
  Plus,
  Search,
  MapPin,
  Clock,
  Users,
  X,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Tag,
  CheckCircle,
  AlertCircle,
  Eye,
  CalendarDays,
  Grid3X3,
  List,
  Building2,
  Monitor,
  Laptop,
  Printer,
  Wifi,
  Server,
  Tv,
  Speaker,
  Armchair,
  Package,
  Loader2,
  XCircle,
  Wrench,
  Info,
  Home,
} from 'lucide-react';

// Inventory category config for equipment display
const INVENTORY_CATEGORY_CONFIG = {
  computer: { label: 'Ordinateur', icon: Monitor, color: 'blue' },
  laptop: { label: 'Portable', icon: Laptop, color: 'indigo' },
  printer: { label: 'Imprimante', icon: Printer, color: 'gray' },
  projector: { label: 'Vidéoprojecteur', icon: Monitor, color: 'purple' },
  screen: { label: 'Écran', icon: Tv, color: 'cyan' },
  network: { label: 'Réseau', icon: Wifi, color: 'green' },
  server: { label: 'Serveur', icon: Server, color: 'slate' },
  audiovisual: { label: 'Audiovisuel', icon: Speaker, color: 'pink' },
  climate: { label: 'Climatisation', icon: Monitor, color: 'sky' },
  furniture: { label: 'Mobilier', icon: Armchair, color: 'amber' },
  whiteboard: { label: 'Tableau', icon: Monitor, color: 'emerald' },
  security: { label: 'Sécurité', icon: Monitor, color: 'red' },
  other: { label: 'Autre', icon: Package, color: 'gray' },
};

const INVENTORY_STATUS_CONFIG = {
  operational: { label: 'Opérationnel', color: 'emerald', icon: CheckCircle },
  in_use: { label: 'En utilisation', color: 'blue', icon: CheckCircle },
  maintenance: { label: 'Maintenance', color: 'amber', icon: Wrench },
  repair: { label: 'En réparation', color: 'orange', icon: Wrench },
  broken: { label: 'Hors service', color: 'red', icon: XCircle },
};

const EVENT_TYPES = [
  { id: 'conference', label: 'Conférence', color: 'bg-blue-500', lightColor: 'bg-blue-100', textColor: 'text-blue-700', emoji: '🎤' },
  { id: 'workshop', label: 'Workshop', color: 'bg-purple-500', lightColor: 'bg-purple-100', textColor: 'text-purple-700', emoji: '🛠️' },
  { id: 'hackathon', label: 'Hackathon', color: 'bg-orange-500', lightColor: 'bg-orange-100', textColor: 'text-orange-700', emoji: '💻' },
  { id: 'career', label: 'Career Fair', color: 'bg-green-500', lightColor: 'bg-green-100', textColor: 'text-green-700', emoji: '💼' },
  { id: 'social', label: 'Social', color: 'bg-pink-500', lightColor: 'bg-pink-100', textColor: 'text-pink-700', emoji: '🎉' },
  { id: 'meeting', label: 'Réunion', color: 'bg-gray-500', lightColor: 'bg-gray-100', textColor: 'text-gray-700', emoji: '📋' },
];

const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function EventCard({ event, onClick }) {
  const eventType = EVENT_TYPES.find(t => t.id === event.type) || EVENT_TYPES[0];
  const eventDate = new Date(event.startDate || event.date);
  const isUpcoming = eventDate >= new Date();
  const isPast = eventDate < new Date();

  return (
    <div
      onClick={() => onClick(event)}
      className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-all group ${
        isPast ? 'opacity-75' : ''
      }`}
    >
      <div className={`h-2 ${eventType.color}`}></div>
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 ${eventType.lightColor} rounded-xl flex items-center justify-center text-2xl`}>
              {eventType.emoji}
            </div>
            <div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${eventType.lightColor} ${eventType.textColor}`}>
                {eventType.label}
              </span>
              <h3 className="font-semibold text-gray-900 mt-1 group-hover:text-primary-600 transition-colors">
                {event.name || event.title}
              </h3>
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{event.description}</p>

        <div className="space-y-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-400" />
            <span>
              {eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-gray-400" />
            <span>{event.startTime} - {event.endTime}</span>
          </div>
          {event.roomId ? (
            <div className="flex items-center gap-2">
              <Building2 size={16} className="text-primary-500" />
              <span className="text-primary-600 font-medium">
                {event.roomName || event.location}
                {event.roomBuilding && <span className="text-gray-400 font-normal"> • {event.roomBuilding}</span>}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-gray-400" />
              <span>{event.location || event.venue}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-gray-400" />
            <span className="text-sm text-gray-600">
              {event.attendees || 0} participants
            </span>
          </div>
          {isUpcoming && (
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              À venir
            </span>
          )}
          {isPast && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
              Terminé
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function CalendarView({ events, currentDate, onDateChange, onEventClick }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startDay = (firstDayOfMonth.getDay() + 6) % 7; // Adjust for Monday start

  const daysInMonth = lastDayOfMonth.getDate();
  const days = [];

  // Fill in empty days before the first day of the month
  for (let i = 0; i < startDay; i++) {
    days.push(null);
  }

  // Fill in the days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const getEventsForDay = (day) => {
    if (!day) return [];
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  const isToday = (day) => {
    if (!day) return false;
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <button
          onClick={() => onDateChange(new Date(year, month - 1, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
        <h3 className="text-lg font-semibold text-gray-900">
          {MONTHS[month]} {year}
        </h3>
        <button
          onClick={() => onDateChange(new Date(year, month + 1, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRight size={20} className="text-gray-600" />
        </button>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAYS.map(day => (
            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            const dayEvents = getEventsForDay(day);
            return (
              <div
                key={index}
                className={`min-h-[100px] p-1 rounded-lg border ${
                  day ? 'border-gray-100 hover:border-primary-200 hover:bg-primary-50/30' : 'border-transparent'
                } ${isToday(day) ? 'bg-primary-50 border-primary-200' : ''}`}
              >
                {day && (
                  <>
                    <span className={`text-sm font-medium ${
                      isToday(day) ? 'text-primary-600' : 'text-gray-700'
                    }`}>
                      {day}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayEvents.slice(0, 2).map(event => {
                        const type = EVENT_TYPES.find(t => t.id === event.type);
                        return (
                          <div
                            key={event.id}
                            onClick={() => onEventClick(event)}
                            className={`text-xs px-1.5 py-0.5 rounded truncate cursor-pointer ${type?.lightColor} ${type?.textColor}`}
                          >
                            {event.title}
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <div className="text-xs text-gray-500 pl-1">
                          +{dayEvents.length - 2} autres
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EventDetailModal({ event, onClose, onEdit, onDelete }) {
  const eventType = EVENT_TYPES.find(t => t.id === event.type) || EVENT_TYPES[0];
  const eventDate = new Date(event.date);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden">
        <div className={`h-3 ${eventType.color}`}></div>
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-14 h-14 ${eventType.lightColor} rounded-xl flex items-center justify-center text-3xl`}>
                {eventType.emoji}
              </div>
              <div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${eventType.lightColor} ${eventType.textColor}`}>
                  {eventType.label}
                </span>
                <h2 className="text-xl font-bold text-gray-900 mt-1">{event.title}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(event)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit size={18} className="text-gray-500" />
              </button>
              <button
                onClick={() => { onDelete(event.id); onClose(); }}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={18} className="text-red-500" />
              </button>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
          </div>

          <p className="text-gray-600 mb-6">{event.description}</p>

          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Calendar className="text-gray-400" size={20} />
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium text-gray-900">
                  {eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Clock className="text-gray-400" size={20} />
              <div>
                <p className="text-sm text-gray-500">Horaires</p>
                <p className="font-medium text-gray-900">{event.startTime} - {event.endTime}</p>
              </div>
            </div>
            {event.roomId ? (
              <div className="p-3 bg-primary-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Building2 className="text-primary-500" size={20} />
                  <div className="flex-1">
                    <p className="text-sm text-primary-600">Salle réservée</p>
                    <p className="font-medium text-primary-900">
                      {event.roomName || event.location}
                    </p>
                    {event.roomBuilding && (
                      <p className="text-sm text-primary-600">
                        {event.roomBuilding} {event.roomFloor && `• ${event.roomFloor}`}
                      </p>
                    )}
                  </div>
                  <CheckCircle size={20} className="text-primary-500" />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <MapPin className="text-gray-400" size={20} />
                <div>
                  <p className="text-sm text-gray-500">Lieu</p>
                  <p className="font-medium text-gray-900">{event.location || event.venue}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Users className="text-gray-400" size={20} />
              <div>
                <p className="text-sm text-gray-500">Participants</p>
                <p className="font-medium text-gray-900">
                  {event.attendees || event.registered || 0} inscrits
                  {event.capacity && <span className="text-gray-400"> / {event.capacity} places</span>}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex-1 bg-primary-600 text-white py-2.5 rounded-xl hover:bg-primary-700 transition-colors font-medium">
              Gérer les inscriptions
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

function AddEventModal({ onClose, onAdd }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'conference',
    date: '',
    startTime: '09:00',
    endTime: '17:00',
    roomId: '',
    location: '',
    attendees: 0,
    capacity: 0,
  });

  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [useManualLocation, setUseManualLocation] = useState(false);

  // Load rooms on mount
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await apiService.getRooms();
        setRooms(data.filter(r => r.status === 'available') || []);
      } catch (error) {
        console.error('Error fetching rooms:', error);
      } finally {
        setLoadingRooms(false);
      }
    };
    fetchRooms();
  }, []);

  // Check availability when room, date, or times change
  useEffect(() => {
    if (!formData.roomId || !formData.date || !formData.startTime || !formData.endTime) {
      setAvailabilityStatus(null);
      return;
    }

    const checkAvailability = async () => {
      setCheckingAvailability(true);
      try {
        const result = await apiService.checkRoomAvailability({
          roomId: formData.roomId,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
        });
        setAvailabilityStatus(result);
      } catch (error) {
        console.error('Error checking availability:', error);
        setAvailabilityStatus({ available: false, reason: 'Erreur de vérification' });
      } finally {
        setCheckingAvailability(false);
      }
    };

    const debounce = setTimeout(checkAvailability, 500);
    return () => clearTimeout(debounce);
  }, [formData.roomId, formData.date, formData.startTime, formData.endTime]);

  // Update selected room when roomId changes
  useEffect(() => {
    if (formData.roomId) {
      const room = rooms.find(r => r._id === formData.roomId || r.id === formData.roomId);
      setSelectedRoom(room || null);
      if (room) {
        setFormData(prev => ({ ...prev, capacity: room.capacity || 0 }));
      }
    } else {
      setSelectedRoom(null);
    }
  }, [formData.roomId, rooms]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate availability if room is selected
    if (formData.roomId && (!availabilityStatus || !availabilityStatus.available)) {
      alert('La salle sélectionnée n\'est pas disponible pour ce créneau');
      return;
    }

    setSubmitting(true);
    try {
      const eventData = {
        name: formData.title,
        description: formData.description,
        type: formData.type,
        startDate: formData.date,
        endDate: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        capacity: formData.capacity,
        status: 'published',
      };

      if (formData.roomId && selectedRoom) {
        eventData.roomId = formData.roomId;
        eventData.location = `${selectedRoom.name} - ${selectedRoom.building}`;
      } else if (formData.location) {
        eventData.location = formData.location;
      }

      await onAdd(eventData);
      onClose();
    } catch (error) {
      console.error('Error creating event:', error);
      alert(error.message || 'Erreur lors de la création de l\'événement');
    } finally {
      setSubmitting(false);
    }
  };

  // Group rooms by building
  const roomsByBuilding = useMemo(() => {
    const grouped = {};
    rooms.forEach(room => {
      const building = room.building || 'Autres';
      if (!grouped[building]) grouped[building] = [];
      grouped[building].push(room);
    });
    return grouped;
  }, [rooms]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Nouvel événement</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informations de base */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <Info size={16} className="text-primary-600" />
              Informations générales
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Nom de l'événement"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {EVENT_TYPES.map(t => (
                    <option key={t.id} value={t.id}>{t.emoji} {t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Capacité attendue</label>
                <input
                  type="number"
                  min="0"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  placeholder="Nombre de participants"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                placeholder="Description de l'événement..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Date et horaires */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <Clock size={16} className="text-primary-600" />
              Date et horaires
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Début *</label>
                <input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fin *</label>
                <input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Réservation de salle */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                <Building2 size={16} className="text-primary-600" />
                Lieu de l'événement
              </h3>
              <button
                type="button"
                onClick={() => {
                  setUseManualLocation(!useManualLocation);
                  if (!useManualLocation) {
                    setFormData({ ...formData, roomId: '' });
                    setSelectedRoom(null);
                  }
                }}
                className="text-xs text-primary-600 hover:text-primary-700"
              >
                {useManualLocation ? 'Sélectionner une salle' : 'Saisir manuellement'}
              </button>
            </div>

            {!useManualLocation ? (
              <>
                {/* Sélection de salle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Salle {!formData.roomId && '*'}
                  </label>
                  {loadingRooms ? (
                    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                      <Loader2 size={16} className="animate-spin text-primary-600" />
                      <span className="text-sm text-gray-600">Chargement des salles...</span>
                    </div>
                  ) : rooms.length === 0 ? (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-amber-800">Aucune salle disponible</p>
                          <p className="text-xs text-amber-700 mt-1">
                            Créez des salles dans le module "Réservation Salles" ou utilisez la saisie manuelle ci-dessus.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setUseManualLocation(true);
                              setFormData({ ...formData, roomId: '' });
                            }}
                            className="mt-2 text-xs text-amber-800 font-medium underline hover:no-underline"
                          >
                            Saisir un lieu manuellement
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <select
                      value={formData.roomId}
                      onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required={!useManualLocation}
                    >
                      <option value="">Sélectionner une salle</option>
                      {Object.entries(roomsByBuilding).map(([building, buildingRooms]) => (
                        <optgroup key={building} label={building}>
                          {buildingRooms.map(room => (
                            <option key={room._id || room.id} value={room._id || room.id}>
                              {room.name} ({room.code}) - {room.capacity} places
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  )}
                </div>

                {/* Statut de disponibilité */}
                {formData.roomId && formData.date && formData.startTime && formData.endTime && (
                  <div className={`p-3 rounded-lg ${
                    checkingAvailability ? 'bg-gray-50' :
                    availabilityStatus?.available ? 'bg-emerald-50' : 'bg-red-50'
                  }`}>
                    {checkingAvailability ? (
                      <div className="flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin text-gray-600" />
                        <span className="text-sm text-gray-600">Vérification de la disponibilité...</span>
                      </div>
                    ) : availabilityStatus?.available ? (
                      <div className="flex items-center gap-2">
                        <CheckCircle size={16} className="text-emerald-600" />
                        <span className="text-sm text-emerald-700 font-medium">Salle disponible pour ce créneau</span>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-2">
                          <XCircle size={16} className="text-red-600" />
                          <span className="text-sm text-red-700 font-medium">Salle non disponible</span>
                        </div>
                        {availabilityStatus?.reason && (
                          <p className="text-xs text-red-600 mt-1">{availabilityStatus.reason}</p>
                        )}
                        {availabilityStatus?.conflicts?.length > 0 && (
                          <div className="mt-2 space-y-1">
                            <p className="text-xs text-red-600 font-medium">Conflits :</p>
                            {availabilityStatus.conflicts.map((c, idx) => (
                              <p key={idx} className="text-xs text-red-600">
                                • {c.title} ({c.startTime} - {c.endTime})
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Détails de la salle sélectionnée */}
                {selectedRoom && (
                  <div className="p-4 bg-gray-50 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                          <Home size={20} className="text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{selectedRoom.name}</p>
                          <p className="text-sm text-gray-500">
                            {selectedRoom.building} • {selectedRoom.floor || 'RDC'} • {selectedRoom.capacity} places
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Équipements de la salle */}
                    {selectedRoom.inventoryEquipment && selectedRoom.inventoryEquipment.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2">Équipements disponibles :</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedRoom.inventoryEquipment.map((eq, idx) => {
                            const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                            const statusConfig = INVENTORY_STATUS_CONFIG[eq.status] || INVENTORY_STATUS_CONFIG.operational;
                            const CategoryIcon = categoryConfig.icon;
                            const isOperational = ['operational', 'in_use'].includes(eq.status);

                            return (
                              <div
                                key={eq.inventoryId || idx}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs ${
                                  isOperational
                                    ? `bg-${categoryConfig.color}-50 text-${categoryConfig.color}-700`
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                <CategoryIcon size={12} />
                                <span>{eq.name}</span>
                                {!isOperational && (
                                  <span className="text-[10px] px-1 py-0.5 bg-amber-100 rounded">
                                    {statusConfig.label}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Équipements legacy */}
                    {(!selectedRoom.inventoryEquipment || selectedRoom.inventoryEquipment.length === 0) &&
                      selectedRoom.equipment && selectedRoom.equipment.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2">Équipements :</p>
                        <div className="flex flex-wrap gap-1">
                          {selectedRoom.equipment.map((eq, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-gray-200 text-gray-600 rounded text-xs">
                              {eq}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              /* Saisie manuelle du lieu */
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lieu *</label>
                <input
                  type="text"
                  required={useManualLocation}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ex: Auditorium externe, Salle partenaire..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Pour un lieu externe au campus, aucune réservation de salle ne sera créée.
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button
              type="submit"
              disabled={submitting || (formData.roomId && !availabilityStatus?.available)}
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 size={18} className="animate-spin" />}
              Créer l'événement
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

export default function Events() {
  const {
    events,
    loading,
    errors,
    fetchEvents,
    addEvent: apiAddEvent,
    deleteEvent: apiDeleteEvent,
  } = useApiStore();

  const [view, setView] = useState('grid'); // 'grid' | 'calendar' | 'list'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [currentDate, setCurrentDate] = useState(new Date());

  // TODO: API Migration - Fetch events from backend on component mount
  // This replaces the old mock data initialization pattern
  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = events.filter(e => {
    const matchesSearch = searchQuery === '' ||
      e.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || e.type === filterType;
    return matchesSearch && matchesType;
  });

  const upcomingEvents = filteredEvents
    .filter(e => new Date(e.startDate || e.date) >= new Date())
    .sort((a, b) => new Date(a.startDate || a.date) - new Date(b.startDate || b.date));

  const pastEvents = filteredEvents
    .filter(e => new Date(e.startDate || e.date) < new Date())
    .sort((a, b) => new Date(b.startDate || b.date) - new Date(a.startDate || a.date));

  const stats = {
    total: events.length,
    upcoming: events.filter(e => new Date(e.startDate || e.date) >= new Date()).length,
    thisMonth: events.filter(e => {
      const eventDate = new Date(e.startDate || e.date);
      const now = new Date();
      return eventDate.getMonth() === now.getMonth() && eventDate.getFullYear() === now.getFullYear();
    }).length,
  };

  // Loading state
  if (loading.events && events.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des événements...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.events) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-medium mb-2">Erreur de chargement</p>
          <p className="text-gray-500 text-sm mb-4">{errors.events}</p>
          <button
            onClick={() => fetchEvents()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total événements</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <CalendarDays className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">À venir</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{stats.upcoming}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Clock className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Ce mois-ci</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{stats.thisMonth}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Calendar className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Rechercher un événement..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Tous les types</option>
              {EVENT_TYPES.map(t => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setView('grid')}
                className={`p-2 rounded-lg transition-colors ${view === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              >
                <Grid3X3 size={18} className={view === 'grid' ? 'text-primary-600' : 'text-gray-500'} />
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`p-2 rounded-lg transition-colors ${view === 'calendar' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              >
                <CalendarDays size={18} className={view === 'calendar' ? 'text-primary-600' : 'text-gray-500'} />
              </button>
              <button
                onClick={() => setView('list')}
                className={`p-2 rounded-lg transition-colors ${view === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              >
                <List size={18} className={view === 'list' ? 'text-primary-600' : 'text-gray-500'} />
              </button>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
            >
              <Plus size={18} />
              Nouvel événement
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {view === 'calendar' ? (
        <CalendarView
          events={events}
          currentDate={currentDate}
          onDateChange={setCurrentDate}
          onEventClick={setSelectedEvent}
        />
      ) : view === 'grid' ? (
        <div className="space-y-6">
          {upcomingEvents.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">À venir</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingEvents.map(event => (
                  <EventCard key={event.id} event={event} onClick={setSelectedEvent} />
                ))}
              </div>
            </div>
          )}
          {pastEvents.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-500 mb-4">Passés</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pastEvents.map(event => (
                  <EventCard key={event.id} event={event} onClick={setSelectedEvent} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Événement</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Type</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Lieu</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">Participants</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map(event => {
                const type = EVENT_TYPES.find(t => t.id === event.type);
                return (
                  <tr key={event.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="font-medium text-gray-900">{event.title}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${type?.lightColor} ${type?.textColor}`}>
                        {type?.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {new Date(event.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{event.location}</td>
                    <td className="py-3 px-4 text-center text-gray-600">{event.attendees || 0}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedEvent(event)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Eye size={18} className="text-gray-500" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {filteredEvents.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center">
          <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun événement trouvé</h3>
          <p className="text-gray-500 mb-4">Créez votre premier événement pour animer votre campus.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
          >
            <Plus size={18} />
            Nouvel événement
          </button>
        </div>
      )}

      {/* Modals */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onEdit={() => {}}
          onDelete={apiDeleteEvent}
        />
      )}

      {showAddModal && (
        <AddEventModal
          onClose={() => setShowAddModal(false)}
          onAdd={(event) => {
            apiAddEvent(event);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}
