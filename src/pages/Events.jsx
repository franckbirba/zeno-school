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
import useNavigationStore from '../store/navigationStore';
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
  Mail,
  Send,
  History,
  UserPlus,
  UserCheck,
  UserX,
  RefreshCw,
  FileText,
  Target,
  ChevronDown,
  Check,
  MailCheck,
  Clock4,
  Download,
} from 'lucide-react';
import { AudienceSelector, InvitationManager, CONTACT_TYPES } from '../components/AudienceSelector';

// RSVP status config
const RSVP_STATUS_CONFIG = {
  invited: { label: 'Invité', color: 'amber', icon: Mail },
  registered: { label: 'Inscrit', color: 'blue', icon: UserPlus },
  confirmed: { label: 'Confirmé', color: 'emerald', icon: UserCheck },
  declined: { label: 'Décliné', color: 'red', icon: UserX },
  waitlist: { label: 'Liste d\'attente', color: 'purple', icon: Clock4 },
  cancelled: { label: 'Annulé', color: 'gray', icon: XCircle },
};

// Action types for history
const ACTION_LABELS = {
  event_created: 'Événement créé',
  event_updated: 'Événement modifié',
  event_published: 'Événement publié',
  event_cancelled: 'Événement annulé',
  invitation_sent: 'Invitation envoyée',
  invitation_batch_sent: 'Invitations envoyées',
  reminder_sent: 'Rappels envoyés',
  communication_sent: 'Communication envoyée',
  registration_added: 'Inscription ajoutée',
  registration_confirmed: 'Inscription confirmée',
  registration_cancelled: 'Inscription annulée',
  attendance_marked: 'Présence marquée',
};

// Communication types labels
const COMMUNICATION_TYPES = {
  info: { label: 'Information', icon: Info, color: 'blue' },
  update: { label: 'Mise à jour', icon: RefreshCw, color: 'amber' },
  postpone: { label: 'Report', icon: Clock, color: 'orange' },
  cancel: { label: 'Annulation', icon: XCircle, color: 'red' },
  custom: { label: 'Communication', icon: Mail, color: 'gray' },
};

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
    const targetDate = new Date(year, month, day);
    return events.filter(e => {
      const eventDate = new Date(e.startDate || e.date);
      return eventDate.getDate() === targetDate.getDate() &&
             eventDate.getMonth() === targetDate.getMonth() &&
             eventDate.getFullYear() === targetDate.getFullYear();
    });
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
                            key={event._id || event.id}
                            onClick={() => onEventClick(event)}
                            className={`text-xs px-1.5 py-0.5 rounded truncate cursor-pointer ${type?.lightColor} ${type?.textColor}`}
                          >
                            {event.name || event.title}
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

function EventDetailModal({ event, onClose, onEdit, onDelete, onRefresh }) {
  const eventType = EVENT_TYPES.find(t => t.id === event.type) || EVENT_TYPES[0];
  const eventDate = new Date(event.startDate || event.date);
  const [activeTab, setActiveTab] = useState('details');
  const [showInvitationManager, setShowInvitationManager] = useState(false);
  const [invitationMode, setInvitationMode] = useState('invitation'); // 'invitation' | 'reminder' | 'communication'

  // Fonction pour envoyer selon le mode
  const handleSend = async (formData) => {
    try {
      let endpoint = '';
      switch (invitationMode) {
        case 'reminder':
          endpoint = `/events/${event._id}/reminders/send`;
          break;
        case 'communication':
          endpoint = `/events/${event._id}/communications/send`;
          break;
        case 'invitation':
        default:
          endpoint = `/events/${event._id}/invitations/send`;
      }
      await apiService.post(endpoint, formData);
      onRefresh && onRefresh();
    } catch (error) {
      throw error;
    }
  };

  // Ouvrir le manager avec un mode spécifique
  const openSendModal = (mode) => {
    setInvitationMode(mode);
    setShowInvitationManager(true);
  };

  // Statistiques d'inscription
  const registrationStats = {
    total: event?.registrations?.length || 0,
    invited: event?.registrations?.filter(r => r.rsvpStatus === 'invited').length || 0,
    registered: event?.registrations?.filter(r => ['registered', 'confirmed'].includes(r.rsvpStatus)).length || 0,
  };

  const tabs = [
    { id: 'details', label: 'Détails', icon: Info },
    { id: 'registrations', label: 'Inscriptions', icon: Users, count: event?.registrations?.length || 0 },
    { id: 'history', label: 'Historique', icon: History },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className={`h-3 ${eventType.color} flex-shrink-0`}></div>

        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-14 h-14 ${eventType.lightColor} rounded-xl flex items-center justify-center text-3xl`}>
                {eventType.emoji}
              </div>
              <div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${eventType.lightColor} ${eventType.textColor}`}>
                  {eventType.label}
                </span>
                <h2 className="text-xl font-bold text-gray-900 mt-1">{event.name || event.title}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(event)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Modifier"
              >
                <Edit size={18} className="text-gray-500" />
              </button>
              <button
                onClick={() => { onDelete(event._id || event.id); onClose(); }}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                title="Supprimer"
              >
                <Trash2 size={18} className="text-red-500" />
              </button>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {tabs.map(tab => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setShowInvitationManager(false);
                    setActiveTab(tab.id);
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id && !showInvitationManager
                      ? 'bg-white shadow-sm text-primary-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <TabIcon size={16} />
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id ? 'bg-primary-100 text-primary-700' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {showInvitationManager ? (
            <InvitationManager
              event={event}
              mode={invitationMode}
              onClose={() => setShowInvitationManager(false)}
              onSend={handleSend}
            />
          ) : activeTab === 'details' ? (
            <div className="space-y-4">
              <p className="text-gray-600">{event.description}</p>

              <div className="space-y-3">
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

                {/* Audience info */}
                {event.audience && event.audience.type !== 'everyone' && (
                  <div className="p-3 bg-indigo-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Target className="text-indigo-500" size={20} />
                      <div>
                        <p className="text-sm text-indigo-600">Audience ciblée</p>
                        <p className="font-medium text-indigo-900">
                          {event.audience.type === 'specific_types' && event.audience.contactTypes?.join(', ')}
                          {event.audience.type === 'specific_promotions' && event.audience.promotionNames?.join(', ')}
                          {event.audience.type === 'custom' && 'Personnalisée'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CRM Actions */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <Mail size={16} className="text-primary-600" />
                  Actions CRM
                </h4>

                {/* Boutons principaux */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => openSendModal('invitation')}
                    className="flex items-center justify-center gap-2 p-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
                  >
                    <Send size={16} />
                    Envoyer invitations
                  </button>
                  <button
                    onClick={() => setActiveTab('registrations')}
                    className="flex items-center justify-center gap-2 p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                  >
                    <Users size={16} />
                    Voir inscriptions ({registrationStats.total})
                  </button>
                </div>

                {/* Boutons secondaires - Rappels et Communications */}
                <div className="grid grid-cols-2 gap-3">
                  {registrationStats.total > 0 ? (
                    <button
                      onClick={() => openSendModal('reminder')}
                      className="flex items-center justify-center gap-2 p-2.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors text-sm font-medium"
                    >
                      <RefreshCw size={14} />
                      Envoyer rappels
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-2 p-2.5 bg-gray-50 text-gray-400 border border-gray-200 rounded-xl text-sm font-medium cursor-not-allowed">
                      <RefreshCw size={14} />
                      Envoyer rappels
                    </div>
                  )}
                  <button
                    onClick={() => openSendModal('communication')}
                    className="flex items-center justify-center gap-2 p-2.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors text-sm font-medium"
                  >
                    <Mail size={14} />
                    Communication
                  </button>
                </div>

                {/* Aide contextuelle pour les rappels */}
                {registrationStats.total === 0 && (
                  <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                    Les rappels seront disponibles une fois les premières invitations envoyées.
                  </p>
                )}
              </div>
            </div>
          ) : activeTab === 'registrations' ? (
            <RegistrationList event={event} onRefresh={onRefresh} />
          ) : activeTab === 'history' ? (
            <EventActionHistory event={event} />
          ) : null}
        </div>

        {/* Footer - masqué quand InvitationManager est affiché */}
        {!showInvitationManager && (
          <div className="p-4 border-t border-gray-100 flex-shrink-0">
            <button
              onClick={onClose}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Fermer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


function RegistrationList({ event, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [marking, setMarking] = useState(false);

  const registrations = event?.registrations || [];

  const filteredRegistrations = registrations.filter(reg => {
    const matchesStatus = statusFilter === 'all' || reg.rsvpStatus === statusFilter;
    const matchesSearch = searchQuery === '' ||
      reg.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reg.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reg.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleMarkAttendance = async () => {
    if (selectedIds.length === 0) return;
    setMarking(true);
    try {
      const attendees = selectedIds.map(email => ({ email, attended: true }));
      await apiService.post(`/events/${event._id}/attendance`, { attendees });
      onRefresh();
      setSelectedIds([]);
    } catch (error) {
      console.error('Error marking attendance:', error);
    } finally {
      setMarking(false);
    }
  };

  const toggleSelect = (email) => {
    setSelectedIds(prev =>
      prev.includes(email)
        ? prev.filter(e => e !== email)
        : [...prev, email]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredRegistrations.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRegistrations.map(r => r.email));
    }
  };

  const stats = {
    invited: registrations.filter(r => r.rsvpStatus === 'invited').length,
    registered: registrations.filter(r => r.rsvpStatus === 'registered').length,
    confirmed: registrations.filter(r => r.rsvpStatus === 'confirmed').length,
    attended: registrations.filter(r => r.attended).length,
  };

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="p-3 bg-amber-50 rounded-lg text-center">
          <p className="text-lg font-bold text-amber-700">{stats.invited}</p>
          <p className="text-xs text-amber-600">Invités</p>
        </div>
        <div className="p-3 bg-blue-50 rounded-lg text-center">
          <p className="text-lg font-bold text-blue-700">{stats.registered}</p>
          <p className="text-xs text-blue-600">Inscrits</p>
        </div>
        <div className="p-3 bg-emerald-50 rounded-lg text-center">
          <p className="text-lg font-bold text-emerald-700">{stats.confirmed}</p>
          <p className="text-xs text-emerald-600">Confirmés</p>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg text-center">
          <p className="text-lg font-bold text-purple-700">{stats.attended}</p>
          <p className="text-xs text-purple-600">Présents</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
        >
          <option value="all">Tous les statuts</option>
          {Object.entries(RSVP_STATUS_CONFIG).map(([key, config]) => (
            <option key={key} value={key}>{config.label}</option>
          ))}
        </select>
        {selectedIds.length > 0 && (
          <button
            onClick={handleMarkAttendance}
            disabled={marking}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700"
          >
            {marking ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
            Marquer présent ({selectedIds.length})
          </button>
        )}
      </div>

      {/* List */}
      {filteredRegistrations.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <Users size={32} className="mx-auto mb-2 text-gray-300" />
          <p>Aucune inscription trouvée</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="w-10 py-2 px-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredRegistrations.length}
                    onChange={toggleSelectAll}
                    className="rounded"
                  />
                </th>
                <th className="text-left py-2 px-3 font-medium text-gray-600">Nom</th>
                <th className="text-left py-2 px-3 font-medium text-gray-600">Email</th>
                <th className="text-left py-2 px-3 font-medium text-gray-600">Statut</th>
                <th className="text-center py-2 px-3 font-medium text-gray-600">Présent</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.map((reg, idx) => {
                const statusConfig = RSVP_STATUS_CONFIG[reg.rsvpStatus] || RSVP_STATUS_CONFIG.registered;
                const StatusIcon = statusConfig.icon;
                return (
                  <tr key={reg.email || idx} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(reg.email)}
                        onChange={() => toggleSelect(reg.email)}
                        className="rounded"
                      />
                    </td>
                    <td className="py-2 px-3 font-medium text-gray-900">
                      {reg.firstName} {reg.lastName}
                    </td>
                    <td className="py-2 px-3 text-gray-600">{reg.email}</td>
                    <td className="py-2 px-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-${statusConfig.color}-100 text-${statusConfig.color}-700`}>
                        <StatusIcon size={12} />
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      {reg.attended ? (
                        <CheckCircle size={18} className="text-emerald-500 mx-auto" />
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EventActionHistory({ event }) {
  const history = event?.actionHistory || [];
  const [expandedIdx, setExpandedIdx] = useState(null);

  const sortedHistory = [...history].sort((a, b) =>
    new Date(b.performedAt) - new Date(a.performedAt)
  );

  // Fonction pour obtenir l'icône selon le type d'action
  const getActionIcon = (action) => {
    switch (action.action) {
      case 'invitation_batch_sent':
      case 'invitation_sent':
        return { icon: Send, color: 'primary', bg: 'bg-primary-100' };
      case 'reminder_sent':
        return { icon: RefreshCw, color: 'amber', bg: 'bg-amber-100' };
      case 'communication_sent':
        const commType = COMMUNICATION_TYPES[action.details?.communicationType] || COMMUNICATION_TYPES.custom;
        return { icon: commType.icon, color: commType.color, bg: `bg-${commType.color}-100` };
      case 'registration_added':
        return { icon: UserPlus, color: 'blue', bg: 'bg-blue-100' };
      case 'registration_confirmed':
        return { icon: UserCheck, color: 'emerald', bg: 'bg-emerald-100' };
      case 'registration_cancelled':
        return { icon: UserX, color: 'red', bg: 'bg-red-100' };
      case 'attendance_marked':
        return { icon: CheckCircle, color: 'emerald', bg: 'bg-emerald-100' };
      default:
        return { icon: History, color: 'gray', bg: 'bg-gray-100' };
    }
  };

  // Fonction pour obtenir le label enrichi
  const getActionLabel = (action) => {
    if (action.action === 'communication_sent') {
      const commType = COMMUNICATION_TYPES[action.details?.communicationType] || COMMUNICATION_TYPES.custom;
      return `${commType.label} envoyée`;
    }
    return ACTION_LABELS[action.action] || action.action;
  };

  if (sortedHistory.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <History size={32} className="mx-auto mb-2 text-gray-300" />
        <p>Aucune action enregistrée</p>
        <p className="text-xs mt-1">Les envois d'emails et autres actions apparaîtront ici</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto">
      {sortedHistory.map((action, idx) => {
        const { icon: ActionIcon, color, bg } = getActionIcon(action);
        const isExpanded = expandedIdx === idx;
        const isEmailAction = ['invitation_batch_sent', 'invitation_sent', 'reminder_sent', 'communication_sent'].includes(action.action);

        return (
          <div
            key={idx}
            className={`rounded-lg border transition-colors ${
              isExpanded ? 'border-primary-200 bg-primary-50/50' : 'border-gray-100 bg-gray-50 hover:bg-gray-100'
            }`}
          >
            <div
              className="flex items-start gap-3 p-3 cursor-pointer"
              onClick={() => setExpandedIdx(isExpanded ? null : idx)}
            >
              <div className={`w-8 h-8 ${bg} rounded-full flex items-center justify-center flex-shrink-0`}>
                <ActionIcon size={14} className={`text-${color}-600`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900 text-sm">
                    {getActionLabel(action)}
                  </p>
                  {isEmailAction && action.details?.templateName && (
                    <span className="px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded text-[10px] truncate max-w-[120px]">
                      {action.details.templateName}
                    </span>
                  )}
                </div>
                {action.performedBy?.name && (
                  <p className="text-xs text-gray-500">par {action.performedBy.name}</p>
                )}
                {action.recipientCount !== undefined && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      action.failedCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {action.successCount || 0}/{action.recipientCount} envoyé(s)
                    </span>
                    {action.failedCount > 0 && (
                      <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-700 rounded">
                        {action.failedCount} échec(s)
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <p className="text-xs text-gray-400">
                  {new Date(action.performedAt).toLocaleString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
                {isEmailAction && (
                  <ChevronDown size={14} className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                )}
              </div>
            </div>

            {/* Détails expandables pour les actions email */}
            {isExpanded && isEmailAction && action.details && (
              <div className="px-3 pb-3 pt-0 border-t border-gray-100 mt-1">
                <div className="pl-11 space-y-2 text-xs">
                  {action.details.subject && (
                    <div>
                      <span className="text-gray-500">Sujet : </span>
                      <span className="text-gray-700 font-medium">{action.details.subject}</span>
                    </div>
                  )}
                  {action.details.fromEmail && (
                    <div>
                      <span className="text-gray-500">De : </span>
                      <span className="text-gray-700">
                        {action.details.fromName && `${action.details.fromName} `}
                        &lt;{action.details.fromEmail}&gt;
                      </span>
                    </div>
                  )}
                  {action.details.targetGroup && (
                    <div>
                      <span className="text-gray-500">Destinataires : </span>
                      <span className="text-gray-700">
                        {action.details.targetGroup === 'all' && 'Tous'}
                        {action.details.targetGroup === 'registered' && 'Inscrits'}
                        {action.details.targetGroup === 'confirmed' && 'Confirmés'}
                        {action.details.targetGroup === 'invited' && 'Invités'}
                      </span>
                    </div>
                  )}
                  {action.details.recipientEmails?.length > 0 && (
                    <div>
                      <span className="text-gray-500">Emails : </span>
                      <span className="text-gray-600">
                        {action.details.recipientEmails.slice(0, 5).join(', ')}
                        {action.details.recipientEmails.length > 5 && ` +${action.details.recipientEmails.length - 5} autres`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function AddEventModal({ onClose, onAdd, event }) {
  const isEditing = !!event;

  // Helper to format date for input
  const formatDateForInput = (dateValue) => {
    if (!dateValue) return '';
    const d = new Date(dateValue);
    return d.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    title: event?.name || event?.title || '',
    description: event?.description || '',
    type: event?.type || 'conference',
    date: formatDateForInput(event?.startDate || event?.date) || '',
    endDate: formatDateForInput(event?.endDate) || '',
    startTime: event?.startTime || '09:00',
    endTime: event?.endTime || '17:00',
    roomId: event?.roomId || '',
    location: event?.location || event?.venue || '',
    attendees: event?.registered || event?.attendees || 0,
    capacity: event?.capacity || 0,
    audience: event?.audience || { type: 'everyone' },
    registrationSettings: event?.registrationSettings || {
      registrationRequired: true,
      requiresApproval: false,
      maxRegistrations: 0,
      registrationDeadline: '',
      allowWaitlist: true,
      confirmationRequired: false,
    },
  });

  const [rooms, setRooms] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [useManualLocation, setUseManualLocation] = useState(!!(event?.location || event?.venue));

  // Load rooms and promotions on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomsData, promotionsData] = await Promise.all([
          apiService.getRooms(),
          apiService.getPromotions(),
        ]);
        setRooms(roomsData?.filter(r => r.status === 'available') || []);
        setPromotions(promotionsData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoadingRooms(false);
      }
    };
    fetchData();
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
        audience: formData.audience,
        registrationSettings: formData.registrationSettings,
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
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? 'Modifier l\'événement' : 'Nouvel événement'}
            </h2>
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

          {/* Audience ciblée */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <Target size={16} className="text-primary-600" />
              Audience ciblée
            </h3>
            <AudienceSelector
              audience={formData.audience}
              promotions={promotions}
              onChange={(audience) => setFormData({ ...formData, audience })}
            />
          </div>

          {/* Paramètres d'inscription */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <UserPlus size={16} className="text-primary-600" />
              Paramètres d'inscription
            </h3>

            {/* Toggle inscription requise */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900 text-sm">Inscription requise</p>
                <p className="text-xs text-gray-500">Les participants doivent s'inscrire pour participer</p>
              </div>
              <button
                type="button"
                onClick={() => setFormData({
                  ...formData,
                  registrationSettings: {
                    ...formData.registrationSettings,
                    registrationRequired: !formData.registrationSettings.registrationRequired,
                  },
                })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  formData.registrationSettings.registrationRequired ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    formData.registrationSettings.registrationRequired ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Options supplémentaires si inscription requise */}
            {formData.registrationSettings.registrationRequired && (
              <div className="space-y-3 pl-4 border-l-2 border-gray-200">
                {/* Nombre max d'inscriptions */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Limite d'inscriptions
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.registrationSettings.maxRegistrations || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          maxRegistrations: parseInt(e.target.value) || 0,
                        },
                      })}
                      placeholder="0 = illimité"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date limite d'inscription
                    </label>
                    <input
                      type="date"
                      value={formData.registrationSettings.registrationDeadline || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          registrationDeadline: e.target.value,
                        },
                      })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                {/* Options toggles */}
                <div className="space-y-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.registrationSettings.requiresApproval}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          requiresApproval: e.target.checked,
                        },
                      })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Approbation requise</span>
                      <p className="text-xs text-gray-500">Les inscriptions doivent être validées par un admin</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.registrationSettings.confirmationRequired}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          confirmationRequired: e.target.checked,
                        },
                      })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Confirmation requise</span>
                      <p className="text-xs text-gray-500">Les inscrits doivent confirmer leur présence</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.registrationSettings.allowWaitlist}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          allowWaitlist: e.target.checked,
                        },
                      })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Liste d'attente</span>
                      <p className="text-xs text-gray-500">Permettre les inscriptions en liste d'attente si complet</p>
                    </div>
                  </label>
                </div>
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
              {isEditing ? 'Enregistrer les modifications' : 'Créer l\'événement'}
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
    updateEvent: apiUpdateEvent,
    deleteEvent: apiDeleteEvent,
  } = useApiStore();

  const { consumeParams, hasPendingParams } = useNavigationStore();

  const [view, setView] = useState('grid'); // 'grid' | 'calendar' | 'list'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [currentDate, setCurrentDate] = useState(new Date());

  // TODO: API Migration - Fetch events from backend on component mount
  // This replaces the old mock data initialization pattern
  useEffect(() => {
    fetchEvents();
  }, []);

  // Handle navigation from other modules (e.g., Rooms module)
  useEffect(() => {
    if (hasPendingParams('events') && events.length > 0) {
      const params = consumeParams();
      if (params.selectedEventId) {
        // Find and select the event
        const event = events.find(e => e._id === params.selectedEventId || e.id === params.selectedEventId);
        if (event) {
          setSelectedEvent(event);
        }
      }
    }
  }, [events, hasPendingParams, consumeParams]);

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
                  <tr key={event._id || event.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="font-medium text-gray-900">{event.name || event.title}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${type?.lightColor} ${type?.textColor}`}>
                        {type?.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {new Date(event.startDate || event.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{event.location || event.venue || event.roomName || '-'}</td>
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
          onEdit={(event) => {
            setEditingEvent(event);
            setSelectedEvent(null);
          }}
          onDelete={async (id) => {
            await apiDeleteEvent(id);
            setSelectedEvent(null);
          }}
          onRefresh={async () => {
            await fetchEvents();
            // Récupérer l'événement mis à jour directement depuis l'API
            try {
              const eventId = selectedEvent._id || selectedEvent.id;
              const updatedEvent = await apiService.get(`/events/${eventId}`);
              if (updatedEvent) {
                setSelectedEvent(updatedEvent);
              }
            } catch (error) {
              console.error('Error refreshing event:', error);
            }
          }}
        />
      )}

      {(showAddModal || editingEvent) && (
        <AddEventModal
          event={editingEvent}
          onClose={() => {
            setShowAddModal(false);
            setEditingEvent(null);
          }}
          onAdd={async (eventData) => {
            if (editingEvent) {
              await apiUpdateEvent(editingEvent._id || editingEvent.id, eventData);
            } else {
              await apiAddEvent(eventData);
            }
            setShowAddModal(false);
            setEditingEvent(null);
          }}
        />
      )}
    </div>
  );
}
