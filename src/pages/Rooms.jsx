import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Building2,
  Plus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Users,
  Clock,
  MapPin,
  X,
  Edit2,
  Trash2,
  Search,
  AlertCircle,
  BookOpen,
  Code,
  Shield,
  GraduationCap,
  Settings,
  Monitor,
  Wind,
  Wifi,
  RefreshCw,
  Check,
  Layers,
  ChevronDown,
  ChevronUp,
  Home,
  Laptop,
  Printer,
  Tv,
  Server,
  Speaker,
  Camera,
  Thermometer,
  Armchair,
  Package,
  Wrench,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
  Info,
} from 'lucide-react';
// Room reservations are now fetched from API (Planning + Events modules)
import apiService from '../services/apiService';
import useNavigationStore from '../store/navigationStore';

const ROOM_TYPE_LABELS = {
  classroom: 'Salle de classe',
  amphitheater: 'Amphithéâtre',
  meeting_room: 'Salle de réunion',
  computer_lab: 'Salle informatique',
  workshop: 'Atelier',
  conference_room: 'Salle de conférence',
  other: 'Autre',
};

const EQUIPMENT_OPTIONS = [
  { id: 'projector', label: 'Vidéoprojecteur', icon: Monitor },
  { id: 'whiteboard', label: 'Tableau blanc', icon: Monitor },
  { id: 'smartboard', label: 'Tableau interactif', icon: Monitor },
  { id: 'video_conference', label: 'Visioconférence', icon: Wifi },
  { id: 'computers', label: 'Ordinateurs', icon: Monitor },
  { id: 'air_conditioning', label: 'Climatisation', icon: Wind },
  { id: 'sound_system', label: 'Sonorisation', icon: Monitor },
  { id: 'microphone', label: 'Micro', icon: Monitor },
  { id: 'webcam', label: 'Webcam', icon: Monitor },
  { id: 'screen', label: 'Écran', icon: Monitor },
];

const EQUIPMENT_LABELS = EQUIPMENT_OPTIONS.reduce((acc, eq) => {
  acc[eq.id] = eq.label;
  return acc;
}, {});

// Inventory category labels and icons for equipment from inventory module
const INVENTORY_CATEGORY_CONFIG = {
  computer: { label: 'Ordinateur', icon: Monitor, color: 'blue' },
  laptop: { label: 'Portable', icon: Laptop, color: 'indigo' },
  printer: { label: 'Imprimante', icon: Printer, color: 'gray' },
  projector: { label: 'Vidéoprojecteur', icon: Monitor, color: 'purple' },
  screen: { label: 'Écran', icon: Tv, color: 'cyan' },
  network: { label: 'Réseau', icon: Wifi, color: 'green' },
  server: { label: 'Serveur', icon: Server, color: 'slate' },
  audiovisual: { label: 'Audiovisuel', icon: Speaker, color: 'pink' },
  climate: { label: 'Climatisation', icon: Thermometer, color: 'sky' },
  furniture: { label: 'Mobilier', icon: Armchair, color: 'amber' },
  whiteboard: { label: 'Tableau', icon: Monitor, color: 'emerald' },
  security: { label: 'Sécurité', icon: Camera, color: 'red' },
  other: { label: 'Autre', icon: Package, color: 'gray' },
};

const INVENTORY_STATUS_CONFIG = {
  operational: { label: 'Opérationnel', color: 'emerald', icon: CheckCircle2 },
  in_use: { label: 'En utilisation', color: 'blue', icon: Check },
  maintenance: { label: 'Maintenance', color: 'amber', icon: Wrench },
  repair: { label: 'En réparation', color: 'orange', icon: Wrench },
  broken: { label: 'Hors service', color: 'red', icon: XCircle },
  retired: { label: 'Retiré', color: 'gray', icon: XCircle },
  storage: { label: 'Stockage', color: 'slate', icon: Package },
};

const INVENTORY_CONDITION_CONFIG = {
  new: { label: 'Neuf', color: 'emerald' },
  excellent: { label: 'Excellent', color: 'green' },
  good: { label: 'Bon', color: 'blue' },
  fair: { label: 'Correct', color: 'amber' },
  poor: { label: 'Mauvais', color: 'orange' },
  damaged: { label: 'Endommagé', color: 'red' },
};

const EVENT_TYPES = {
  // Planning events
  course: { label: 'Cours', color: 'bg-blue-500', icon: BookOpen },
  kickoff: { label: 'Kickoff', color: 'bg-green-500', icon: Users },
  tp: { label: 'TP', color: 'bg-purple-500', icon: Code },
  defense: { label: 'Soutenance', color: 'bg-orange-500', icon: GraduationCap },
  exam: { label: 'Examen', color: 'bg-red-500', icon: Shield },
  period: { label: 'Période', color: 'bg-yellow-500', icon: Calendar },
  masterclass: { label: 'Masterclass', color: 'bg-violet-600', icon: Users },
  intervention: { label: 'Intervention', color: 'bg-fuchsia-500', icon: Users },
  meeting: { label: 'Réunion', color: 'bg-indigo-500', icon: Users },
  // Campus events
  meetup: { label: 'Meetup', color: 'bg-cyan-500', icon: Users },
  hackathon: { label: 'Hackathon', color: 'bg-indigo-500', icon: Code },
  demo_day: { label: 'Demo Day', color: 'bg-teal-500', icon: Users },
  student_association: { label: 'Association Étudiante', color: 'bg-pink-500', icon: Users },
  workshop: { label: 'Workshop', color: 'bg-amber-500', icon: BookOpen },
  conference: { label: 'Conférence', color: 'bg-violet-500', icon: Users },
  other: { label: 'Autre', color: 'bg-gray-500', icon: Calendar },
};

export default function Rooms() {
  // Rooms from backend
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [showRoomManagement, setShowRoomManagement] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [showRoomModal, setShowRoomModal] = useState(false);

  // All room events from multiple sources (Planning + Events)
  const [allRoomReservations, setAllRoomReservations] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(true);

  // Buildings configuration from settings
  const [buildings, setBuildings] = useState([]);
  const [selectedBuildingFilter, setSelectedBuildingFilter] = useState('all');

  // Load rooms, buildings and reservations from backend
  useEffect(() => {
    fetchRooms();
    fetchBuildings();
    fetchAllReservations();
  }, []);

  // Fetch all reservations from Planning and Events APIs
  const fetchAllReservations = async () => {
    setLoadingReservations(true);
    try {
      const [planningResponse, eventsResponse] = await Promise.all([
        apiService.getPlanningEvents(),
        apiService.getEvents(),
      ]);

      // Normalize planning events
      const planningEvents = (planningResponse.events || [])
        .filter(e => e.roomId)
        .map(e => ({
          id: e._id,
          _id: e._id,
          title: e.title,
          type: e.type,
          date: e.date ? new Date(e.date).toISOString().split('T')[0] : '',
          startTime: e.startTime,
          endTime: e.endTime,
          roomId: e.roomId?._id || e.roomId,
          roomName: e.roomId?.name || e.roomName,
          source: 'planning',
        }));

      // Normalize events
      const events = (eventsResponse || [])
        .filter(e => e.roomId)
        .map(e => ({
          id: e._id,
          _id: e._id,
          title: e.name || e.title,
          type: e.type,
          date: e.startDate ? new Date(e.startDate).toISOString().split('T')[0] : '',
          startTime: e.startTime || '09:00',
          endTime: e.endTime || '18:00',
          roomId: e.roomId?._id || e.roomId,
          roomName: e.roomId?.name || e.roomName || e.location,
          source: 'events',
        }));

      setAllRoomReservations([...planningEvents, ...events]);
    } catch (error) {
      console.error('Error fetching reservations:', error);
      setAllRoomReservations([]);
    } finally {
      setLoadingReservations(false);
    }
  };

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

  const fetchRooms = async () => {
    setLoadingRooms(true);
    try {
      const data = await apiService.getRooms();
      // Transform backend data to match expected format
      const transformedRooms = data.map(room => ({
        id: room._id,
        _id: room._id,
        code: room.code,
        name: room.name,
        capacity: room.capacity,
        building: room.building,
        floor: room.floor,
        type: room.type,
        equipment: room.equipment || [],
        inventoryEquipment: room.inventoryEquipment || [],
        status: room.status,
        color: room.color,
        defaultAvailability: room.defaultAvailability,
        restrictions: room.restrictions,
      }));
      setRooms(transformedRooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      // Fallback to empty array if API fails
      setRooms([]);
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleCreateRoom = async (roomData) => {
    try {
      await apiService.createRoom(roomData);
      await fetchRooms();
      setShowRoomModal(false);
      setEditRoom(null);
    } catch (error) {
      console.error('Error creating room:', error);
      alert('Erreur lors de la création de la salle');
    }
  };

  const handleUpdateRoom = async (roomId, roomData) => {
    try {
      await apiService.updateRoom(roomId, roomData);
      await fetchRooms();
      setShowRoomModal(false);
      setEditRoom(null);
    } catch (error) {
      console.error('Error updating room:', error);
      alert('Erreur lors de la mise à jour de la salle');
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette salle ?')) return;
    try {
      await apiService.deleteRoom(roomId);
      await fetchRooms();
    } catch (error) {
      console.error('Error deleting room:', error);
      alert(error.message || 'Erreur lors de la suppression de la salle');
    }
  };

  const [viewMode, setViewMode] = useState('week'); // 'day', 'week', 'month'
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const now = new Date();
    const firstDay = new Date(now.setDate(now.getDate() - now.getDay() + 1));
    return firstDay.toISOString().split('T')[0];
  });
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [showEventModal, setShowEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false); // For Events module events (read-only)
  const [editEvent, setEditEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { navigateTo } = useNavigationStore();

  // Handle event click based on source
  const handleEventClick = (event) => {
    if (event.source === 'events') {
      // Events module - show read-only detail modal
      setEditEvent(event);
      setShowEventDetailModal(true);
    } else {
      // Planning module - show editable modal
      setEditEvent(event);
      setShowEventModal(true);
    }
  };

  // Navigate to Events module with selected event
  const handleOpenInEventsModule = (eventId) => {
    setShowEventDetailModal(false);
    setEditEvent(null);
    navigateTo('events', { selectedEventId: eventId });
  };

  // Show ALL events that use rooms (from both Planning and Events modules)
  const allRoomEvents = useMemo(() => {
    return allRoomReservations;
  }, [allRoomReservations]);

  // Get week dates
  const weekDates = useMemo(() => {
    const start = new Date(selectedWeek);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return date;
    });
  }, [selectedWeek]);

  // Get month calendar days
  const getMonthDays = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    let firstDayOfWeek = firstDay.getDay();
    firstDayOfWeek = firstDayOfWeek === 0 ? 7 : firstDayOfWeek;

    const days = [];

    // Padding days from previous month
    const prevMonthLastDay = new Date(year, month - 1, 0);
    for (let i = firstDayOfWeek - 2; i >= 0; i--) {
      const date = new Date(prevMonthLastDay);
      date.setDate(prevMonthLastDay.getDate() - i);
      days.push({ date, isCurrentMonth: false });
    }

    // Current month days
    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push({ date: new Date(year, month - 1, day), isCurrentMonth: true });
    }

    // Padding days from next month
    const remainingDays = 7 - (days.length % 7);
    if (remainingDays < 7) {
      for (let day = 1; day <= remainingDays; day++) {
        days.push({ date: new Date(year, month, day), isCurrentMonth: false });
      }
    }

    return days;
  };

  const navigateWeek = (direction) => {
    const current = new Date(selectedWeek);
    current.setDate(current.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(current.toISOString().split('T')[0]);
  };

  const navigateMonth = (direction) => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    date.setMonth(date.getMonth() + (direction === 'next' ? 1 : -1));
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const goToToday = () => {
    const now = new Date();
    const firstDay = new Date(now.setDate(now.getDate() - now.getDay() + 1));
    setSelectedWeek(firstDay.toISOString().split('T')[0]);
    setSelectedMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
    setSelectedDay(now.toISOString().split('T')[0]);
  };

  // Group events by room and date
  const getEventsByRoomAndDate = (dateStr) => {
    const result = {};
    rooms.forEach(room => {
      result[room.id] = allRoomEvents.filter(e =>
        e.roomId === room.id && e.date === dateStr
      ).sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return result;
  };

  // Group events by date for month view
  const eventsByDate = useMemo(() => {
    const grouped = {};
    allRoomEvents.forEach(event => {
      if (!grouped[event.date]) {
        grouped[event.date] = [];
      }
      grouped[event.date].push(event);
    });
    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return grouped;
  }, [allRoomEvents]);

  const timeToMinutes = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  const TIME_SLOTS = Array.from({ length: 15 }, (_, i) => {
    const hour = 8 + i;
    return `${String(hour).padStart(2, '0')}:00`;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Gestion des Salles</h1>
            <p className="text-emerald-100">
              Visualisez la disponibilité des salles et organisez des événements campus
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowRoomManagement(!showRoomManagement)}
              className={`px-4 py-3 rounded-xl transition-colors font-medium flex items-center gap-2 ${
                showRoomManagement
                  ? 'bg-emerald-800 text-white'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <Settings size={18} />
              Gérer les salles
            </button>
            <button
              onClick={() => { setEditEvent(null); setShowEventModal(true); }}
              className="px-6 py-3 bg-white text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-medium flex items-center gap-2 shadow-lg"
            >
              <Plus size={20} />
              Nouvel événement campus
            </button>
          </div>
        </div>
      </div>

      {/* Room Management Panel */}
      {showRoomManagement && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Configuration des salles</h2>
              <p className="text-sm text-gray-500 mt-1">Gérez les salles du campus</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchRooms}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors flex items-center gap-2"
              >
                <RefreshCw size={16} className={loadingRooms ? 'animate-spin' : ''} />
                Actualiser
              </button>
              <button
                onClick={() => { setEditRoom(null); setShowRoomModal(true); }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2"
              >
                <Plus size={18} />
                Nouvelle salle
              </button>
            </div>
          </div>

          {/* Building filter */}
          {buildings.length > 0 && rooms.length > 0 && (
            <div className="mb-4 flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Filtrer par bâtiment :</label>
              <select
                value={selectedBuildingFilter}
                onChange={(e) => setSelectedBuildingFilter(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="all">Tous les bâtiments</option>
                {buildings.filter(b => b.active !== false).map(building => (
                  <option key={building.id} value={building.name}>
                    {building.name} {building.code ? `(${building.code})` : ''}
                  </option>
                ))}
                <option value="other">Autres / Non assigné</option>
              </select>
            </div>
          )}

          {loadingRooms ? (
            <div className="text-center py-8">
              <RefreshCw size={24} className="animate-spin mx-auto mb-2 text-emerald-600" />
              <p className="text-gray-500">Chargement des salles...</p>
            </div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <Building2 size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 mb-4">Aucune salle configurée</p>
              <button
                onClick={() => { setEditRoom(null); setShowRoomModal(true); }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
              >
                Créer la première salle
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {(() => {
                // Group rooms by building
                const roomsByBuilding = {};
                const filteredRooms = selectedBuildingFilter === 'all'
                  ? rooms
                  : selectedBuildingFilter === 'other'
                    ? rooms.filter(r => !buildings.some(b => b.name === r.building))
                    : rooms.filter(r => r.building === selectedBuildingFilter);

                filteredRooms.forEach(room => {
                  const buildingName = room.building || 'Non assigné';
                  if (!roomsByBuilding[buildingName]) {
                    roomsByBuilding[buildingName] = [];
                  }
                  roomsByBuilding[buildingName].push(room);
                });

                // Sort buildings alphabetically
                const sortedBuildings = Object.keys(roomsByBuilding).sort((a, b) => {
                  if (a === 'Non assigné') return 1;
                  if (b === 'Non assigné') return -1;
                  return a.localeCompare(b);
                });

                if (sortedBuildings.length === 0) {
                  return (
                    <div className="text-center py-8 text-gray-500">
                      Aucune salle dans ce bâtiment
                    </div>
                  );
                }

                return sortedBuildings.map(buildingName => {
                  const buildingRooms = roomsByBuilding[buildingName];
                  const buildingInfo = buildings.find(b => b.name === buildingName);

                  // Group rooms by floor within building
                  const roomsByFloor = {};
                  buildingRooms.forEach(room => {
                    const floorName = room.floor || 'Non spécifié';
                    if (!roomsByFloor[floorName]) {
                      roomsByFloor[floorName] = [];
                    }
                    roomsByFloor[floorName].push(room);
                  });

                  // Sort floors by level if building info available
                  const sortedFloors = Object.keys(roomsByFloor).sort((a, b) => {
                    if (!buildingInfo?.floors) return a.localeCompare(b);
                    const floorA = buildingInfo.floors.find(f => f.name === a);
                    const floorB = buildingInfo.floors.find(f => f.name === b);
                    const levelA = floorA?.level ?? 999;
                    const levelB = floorB?.level ?? 999;
                    return levelA - levelB;
                  });

                  return (
                    <div key={buildingName} className="border border-gray-200 rounded-xl overflow-hidden">
                      {/* Building header */}
                      <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <Building2 size={20} className="text-emerald-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{buildingName}</h3>
                            {buildingInfo?.address && (
                              <p className="text-xs text-gray-500">{buildingInfo.address}</p>
                            )}
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">
                          {buildingRooms.length} salle{buildingRooms.length > 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* Rooms grouped by floor */}
                      <div className="p-4 space-y-4">
                        {sortedFloors.map(floorName => (
                          <div key={floorName}>
                            <div className="flex items-center gap-2 mb-2">
                              <Layers size={14} className="text-gray-400" />
                              <span className="text-sm font-medium text-gray-600">{floorName}</span>
                              <span className="text-xs text-gray-400">({roomsByFloor[floorName].length})</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 ml-5">
                              {roomsByFloor[floorName].map(room => (
                                <div
                                  key={room.id}
                                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all bg-white"
                                >
                                  <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                      <div
                                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                                        style={{ backgroundColor: room.color || '#10B981' }}
                                      >
                                        {room.name?.charAt(0) || 'S'}
                                      </div>
                                      <div>
                                        <h3 className="font-semibold text-gray-900">{room.name}</h3>
                                        <p className="text-xs text-gray-500">{room.code}</p>
                                      </div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                      room.status === 'available' ? 'bg-green-100 text-green-700' :
                                      room.status === 'maintenance' ? 'bg-amber-100 text-amber-700' :
                                      'bg-gray-100 text-gray-700'
                                    }`}>
                                      {room.status === 'available' ? 'Disponible' :
                                       room.status === 'maintenance' ? 'Maintenance' : 'Indisponible'}
                                    </span>
                                  </div>

                                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                                    <div className="flex items-center gap-2">
                                      <Users size={14} />
                                      <span>{room.capacity} places</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Building2 size={14} />
                                      <span className="capitalize">{ROOM_TYPE_LABELS[room.type] || room.type}</span>
                                    </div>
                                  </div>

                                  {/* Équipements depuis l'inventaire */}
                                  {room.inventoryEquipment && room.inventoryEquipment.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mb-3">
                                      {room.inventoryEquipment.slice(0, 3).map(eq => {
                                        const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                                        const statusConfig = INVENTORY_STATUS_CONFIG[eq.status] || INVENTORY_STATUS_CONFIG.operational;
                                        const CategoryIcon = categoryConfig.icon;
                                        return (
                                          <span
                                            key={eq.inventoryId}
                                            className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-${categoryConfig.color}-50 text-${categoryConfig.color}-700`}
                                          >
                                            <CategoryIcon size={10} />
                                            {eq.name}
                                            {eq.status !== 'operational' && eq.status !== 'in_use' && (
                                              <span className={`w-1.5 h-1.5 rounded-full bg-${statusConfig.color}-500`} />
                                            )}
                                          </span>
                                        );
                                      })}
                                      {room.inventoryEquipment.length > 3 && (
                                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                                          +{room.inventoryEquipment.length - 3} équip.
                                        </span>
                                      )}
                                    </div>
                                  )}

                                  {/* Équipements hérités (ancien système) */}
                                  {room.equipment && room.equipment.length > 0 && (!room.inventoryEquipment || room.inventoryEquipment.length === 0) && (
                                    <div className="flex flex-wrap gap-1 mb-3">
                                      {room.equipment.slice(0, 3).map(eq => (
                                        <span key={eq} className="text-xs px-2 py-0.5 bg-gray-50 text-gray-600 rounded-full">
                                          {EQUIPMENT_LABELS[eq] || eq}
                                        </span>
                                      ))}
                                      {room.equipment.length > 3 && (
                                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                                          +{room.equipment.length - 3}
                                        </span>
                                      )}
                                    </div>
                                  )}

                                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                                    <button
                                      onClick={() => { setEditRoom(room); setShowRoomModal(true); }}
                                      className="flex-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-1"
                                    >
                                      <Edit2 size={14} />
                                      Modifier
                                    </button>
                                    <button
                                      onClick={() => handleDeleteRoom(room._id || room.id)}
                                      className="px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>
      )}

      {/* Filters & Navigation */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            {/* View Mode Selector */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'week' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Semaine
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'day' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Jour
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'month' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Mois
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => viewMode === 'month' ? navigateMonth('prev') : navigateWeek('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goToToday}
              className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              Aujourd'hui
            </button>
            <button
              onClick={() => viewMode === 'month' ? navigateMonth('next') : navigateWeek('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Week View - Google Calendar Style */}
      {viewMode === 'week' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Header with days */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b-2 border-gray-200 sticky top-0 bg-white z-20">
            <div className="p-2 text-[10px] text-gray-400"></div>
            {weekDates.map((date, idx) => {
              const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
              const dayName = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][idx];

              return (
                <div
                  key={idx}
                  className={`border-r border-gray-200 last:border-r-0 p-2 ${
                    isToday ? 'bg-emerald-50' : ''
                  }`}
                >
                  <div className="text-center">
                    <p className={`text-xs font-semibold ${isToday ? 'text-emerald-600' : 'text-gray-500'}`}>
                      {dayName}
                    </p>
                    <p className={`text-2xl font-bold ${isToday ? 'text-emerald-600' : 'text-gray-900'}`}>
                      {date.getDate()}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {date.toLocaleDateString('fr-FR', { month: 'short' })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Timeline */}
          <div className="relative">
            <div className="grid grid-cols-[60px_repeat(7,1fr)]">
              {/* Time labels column */}
              <div className="border-r border-gray-200">
                {TIME_SLOTS.map(time => (
                  <div key={time} className="h-14 border-b border-gray-100 p-1 text-[10px] text-gray-400 text-right pr-2">
                    {time}
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {weekDates.map((date, dayIdx) => {
                const dateStr = date.toISOString().split('T')[0];
                const isToday = dateStr === new Date().toISOString().split('T')[0];

                // Get all events for this day across all rooms
                let dayEvents = allRoomEvents.filter(e => e.date === dateStr);

                // Detect overlapping events and assign columns
                const eventsWithLayout = [];
                dayEvents.forEach(event => {
                  const startMinutes = timeToMinutes(event.startTime);
                  const endMinutes = timeToMinutes(event.endTime);

                  // Find overlapping events
                  let column = 0;
                  let maxColumn = 0;

                  eventsWithLayout.forEach(existing => {
                    const existingStart = timeToMinutes(existing.startTime);
                    const existingEnd = timeToMinutes(existing.endTime);

                    // Check if they overlap
                    if (startMinutes < existingEnd && endMinutes > existingStart) {
                      maxColumn = Math.max(maxColumn, existing.column + 1);
                      if (existing.column === column) {
                        column = maxColumn;
                      }
                    }
                  });

                  eventsWithLayout.push({
                    ...event,
                    column,
                    totalColumns: Math.max(maxColumn + 1, column + 1),
                  });
                });

                // Update totalColumns for all overlapping groups
                eventsWithLayout.forEach(event => {
                  const startMinutes = timeToMinutes(event.startTime);
                  const endMinutes = timeToMinutes(event.endTime);

                  let maxCols = event.totalColumns;
                  eventsWithLayout.forEach(other => {
                    const otherStart = timeToMinutes(other.startTime);
                    const otherEnd = timeToMinutes(other.endTime);

                    if (startMinutes < otherEnd && endMinutes > otherStart) {
                      maxCols = Math.max(maxCols, other.totalColumns);
                    }
                  });
                  event.totalColumns = maxCols;
                });

                return (
                  <div
                    key={dayIdx}
                    className={`border-r border-gray-200 last:border-r-0 relative ${isToday ? 'bg-emerald-50 bg-opacity-30' : ''}`}
                  >
                    {/* Hour grid */}
                    {TIME_SLOTS.map((time, idx) => (
                      <div
                        key={time}
                        className="h-14 border-b border-gray-100"
                      ></div>
                    ))}

                    {/* Events positioned absolutely */}
                    {eventsWithLayout.map(event => {
                      const startMinutes = timeToMinutes(event.startTime);
                      const endMinutes = timeToMinutes(event.endTime);
                      const topOffset = ((startMinutes - 480) / 60) * 56; // 480 = 8*60, 56px per hour
                      const height = ((endMinutes - startMinutes) / 60) * 56;

                      const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                      const room = rooms.find(r => r.id === event.roomId);

                      // Calculate width and left position based on column
                      const width = 100 / event.totalColumns;
                      const left = (event.column * width);

                      return (
                        <div
                          key={event.id}
                          className={`absolute ${eventType.color} bg-opacity-85 hover:bg-opacity-100 rounded-md p-1.5 cursor-pointer hover:shadow-lg transition-all overflow-hidden border-l-4 border-white z-10`}
                          style={{
                            top: `${topOffset}px`,
                            height: `${Math.max(height, 28)}px`,
                            left: `${left}%`,
                            width: `${width - 1}%`,
                          }}
                          onClick={() => handleEventClick(event)}
                          title={`${room?.name}\n${event.title}\n${event.startTime} - ${event.endTime}`}
                        >
                          <div className="text-white">
                            <p className="font-bold text-[10px] leading-tight truncate">{room?.name}</p>
                            <p className="font-semibold text-[11px] leading-tight truncate">{event.title}</p>
                            <p className="text-[9px] opacity-90 leading-tight">{event.startTime}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Day View - Compact Matrix */}
      {viewMode === 'day' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Day header */}
          <div className="p-4 border-b-2 border-gray-200 flex items-center justify-between">
            <button
              onClick={() => {
                const date = new Date(selectedDay);
                date.setDate(date.getDate() - 1);
                setSelectedDay(date.toISOString().split('T')[0]);
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-xl font-bold text-gray-900">
              {new Date(selectedDay).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h2>
            <button
              onClick={() => {
                const date = new Date(selectedDay);
                date.setDate(date.getDate() + 1);
                setSelectedDay(date.toISOString().split('T')[0]);
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Compact timeline table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-gray-50 z-10">
                <tr>
                  <th className="border-r-2 border-gray-300 p-2 text-left text-sm font-bold text-gray-700 min-w-[140px]">
                    Salle
                  </th>
                  {TIME_SLOTS.map(time => (
                    <th key={time} className="border-r border-gray-200 p-1 text-[10px] font-semibold text-gray-500 min-w-[45px]">
                      {time.split(':')[0]}h
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rooms.map(room => {
                  const events = getEventsByRoomAndDate(selectedDay)[room.id] || [];

                  return (
                    <tr key={room.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="border-r-2 border-gray-300 p-2 bg-gray-50">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                            {room.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{room.name}</p>
                            <p className="text-[10px] text-gray-500">{room.capacity}p</p>
                          </div>
                        </div>
                      </td>
                      {TIME_SLOTS.map((time, idx) => {
                        const hour = parseInt(time.split(':')[0]);

                        // Check if this hour is occupied
                        const occupyingEvent = events.find(event => {
                          const startHour = parseInt(event.startTime.split(':')[0]);
                          const endHour = parseInt(event.endTime.split(':')[0]);
                          const endMinutes = parseInt(event.endTime.split(':')[1]);
                          return hour >= startHour && (hour < endHour || (hour === endHour && endMinutes > 0));
                        });

                        const eventType = occupyingEvent ? EVENT_TYPES[occupyingEvent.type] || EVENT_TYPES.other : null;

                        return (
                          <td
                            key={time}
                            className={`border-r border-gray-200 p-0 h-14 relative group ${
                              occupyingEvent ? 'cursor-pointer' : ''
                            }`}
                            onClick={() => {
                              if (occupyingEvent) {
                                setEditEvent(occupyingEvent);
                                setShowEventModal(true);
                              }
                            }}
                            title={occupyingEvent ? `${occupyingEvent.title}\n${occupyingEvent.startTime} - ${occupyingEvent.endTime}` : ''}
                          >
                            {occupyingEvent ? (
                              <div className={`h-full ${eventType.color} bg-opacity-70 hover:bg-opacity-90 transition-all flex items-center justify-center`}>
                                <span className="text-white text-[9px] font-bold transform -rotate-45 whitespace-nowrap">
                                  {occupyingEvent.title.substring(0, 10)}
                                </span>
                              </div>
                            ) : (
                              <div className="h-full bg-green-50 hover:bg-green-100 transition-colors flex items-center justify-center">
                                <span className="text-green-400 text-xs opacity-0 group-hover:opacity-100">✓</span>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-50 border border-green-200 rounded"></div>
              <span className="text-xs text-gray-600">Disponible</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-xs text-gray-600">Occupé</span>
            </div>
          </div>
        </div>
      )}

      {/* Month View - Availability Overview */}
      {viewMode === 'month' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Month navigation */}
          <div className="p-4 border-b-2 border-gray-200 flex items-center justify-between">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-xl font-bold text-gray-900">
              {new Date(selectedMonth + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </h2>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Compact availability matrix */}
          <div className="p-4">
            <div className="grid gap-4">
              {rooms.map(room => {
                const [year, month] = selectedMonth.split('-').map(Number);
                const firstDay = new Date(year, month - 1, 1);
                const lastDay = new Date(year, month, 0);
                const totalDays = lastDay.getDate();

                return (
                  <div key={room.id} className="border border-gray-200 rounded-xl p-3">
                    {/* Room header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                          {room.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{room.name}</p>
                          <p className="text-[10px] text-gray-500">{room.capacity} places</p>
                        </div>
                      </div>
                    </div>

                    {/* Days availability grid */}
                    <div className="flex flex-wrap gap-1">
                      {Array.from({ length: totalDays }, (_, i) => {
                        const day = i + 1;
                        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const dayEvents = (eventsByDate[dateStr] || []).filter(e => e.roomId === room.id);
                        const isToday = dateStr === new Date().toISOString().split('T')[0];

                        // Calculate occupancy percentage
                        let totalOccupiedHours = 0;
                        dayEvents.forEach(event => {
                          const startMinutes = timeToMinutes(event.startTime);
                          const endMinutes = timeToMinutes(event.endTime);
                          totalOccupiedHours += (endMinutes - startMinutes) / 60;
                        });
                        const occupancyPercent = (totalOccupiedHours / 14) * 100; // 14 hours workday (8-22)

                        let bgColor = 'bg-green-100';
                        let textColor = 'text-green-700';
                        if (occupancyPercent > 75) {
                          bgColor = 'bg-red-100';
                          textColor = 'text-red-700';
                        } else if (occupancyPercent > 50) {
                          bgColor = 'bg-orange-100';
                          textColor = 'text-orange-700';
                        } else if (occupancyPercent > 25) {
                          bgColor = 'bg-yellow-100';
                          textColor = 'text-yellow-700';
                        }

                        return (
                          <div
                            key={day}
                            className={`w-8 h-8 ${bgColor} ${isToday ? 'ring-2 ring-emerald-500' : ''} rounded flex items-center justify-center text-[10px] font-semibold ${textColor} cursor-pointer hover:opacity-80 transition-opacity`}
                            title={`${day} - ${dayEvents.length} événement(s)\n${Math.round(occupancyPercent)}% occupé`}
                            onClick={() => {
                              setSelectedDay(dateStr);
                              setViewMode('day');
                            }}
                          >
                            {day}
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick events list */}
                    {(() => {
                      const roomMonthEvents = allRoomEvents.filter(e => {
                        if (e.roomId !== room.id) return false;
                        const eventDate = new Date(e.date);
                        return eventDate >= firstDay && eventDate <= lastDay;
                      }).slice(0, 3);

                      return roomMonthEvents.length > 0 ? (
                        <div className="mt-2 pt-2 border-t border-gray-100 space-y-1">
                          {roomMonthEvents.map(event => (
                            <div
                              key={event.id}
                              className="flex items-center justify-between text-[10px] text-gray-600 hover:bg-gray-50 p-1 rounded cursor-pointer"
                              onClick={() => handleEventClick(event)}
                            >
                              <span className="truncate flex-1">{event.title}</span>
                              <span className="text-gray-400 ml-2">{new Date(event.date).getDate()}/{month}</span>
                            </div>
                          ))}
                        </div>
                      ) : null;
                    })()}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-700 mb-2">Taux d'occupation :</p>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-100 rounded border border-green-200"></div>
                <span className="text-xs text-gray-600">0-25%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-100 rounded border border-yellow-200"></div>
                <span className="text-xs text-gray-600">25-50%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-orange-100 rounded border border-orange-200"></div>
                <span className="text-xs text-gray-600">50-75%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-100 rounded border border-red-200"></div>
                <span className="text-xs text-gray-600">75-100%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Modal */}
      {showEventModal && (
        <EventModal
          event={editEvent}
          rooms={rooms}
          onClose={() => { setShowEventModal(false); setEditEvent(null); }}
          onSave={async (eventData) => {
            try {
              if (editEvent && editEvent._id) {
                await apiService.updatePlanningEvent(editEvent._id, eventData);
              } else {
                await apiService.createPlanningEvent({
                  ...eventData,
                  isCampusEvent: true,
                  promotionId: null,
                });
              }
              // Refresh reservations
              await fetchAllReservations();
              setShowEventModal(false);
              setEditEvent(null);
            } catch (error) {
              console.error('Error saving event:', error);
              // Handle room conflict errors
              if (error.response?.status === 409 || error.error?.includes('disponible')) {
                const conflicts = error.response?.data?.conflicts || error.conflicts || [];
                let message = 'La salle n\'est pas disponible pour ce créneau.';
                if (conflicts.length > 0) {
                  message += '\n\nCréneaux en conflit:\n' + conflicts.map(c => `- ${c.title}: ${c.startTime} - ${c.endTime}`).join('\n');
                }
                alert(message);
              } else {
                alert(error.message || error.error || 'Erreur lors de l\'enregistrement');
              }
            }
          }}
          onDelete={editEvent ? async () => {
            try {
              await apiService.deletePlanningEvent(editEvent._id);
              await fetchAllReservations();
              setShowEventModal(false);
              setEditEvent(null);
            } catch (error) {
              console.error('Error deleting event:', error);
              alert('Erreur lors de la suppression');
            }
          } : null}
        />
      )}

      {/* Event Detail Modal (Read-only for Events module events) */}
      {showEventDetailModal && editEvent && (
        <EventDetailReadOnlyModal
          event={editEvent}
          rooms={rooms}
          onClose={() => { setShowEventDetailModal(false); setEditEvent(null); }}
          onOpenInModule={() => handleOpenInEventsModule(editEvent._id)}
        />
      )}

      {/* Room Management Modal */}
      {showRoomModal && (
        <RoomModal
          room={editRoom}
          buildings={buildings}
          onClose={() => { setShowRoomModal(false); setEditRoom(null); }}
          onSave={(roomData) => {
            if (editRoom) {
              handleUpdateRoom(editRoom._id || editRoom.id, roomData);
            } else {
              handleCreateRoom(roomData);
            }
          }}
        />
      )}
    </div>
  );
}

// Event Modal Component
function EventModal({ event, rooms, onClose, onSave, onDelete }) {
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

  const selectedRoom = rooms.find(r => r.id === formData.roomId);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {event ? 'Modifier l\'événement' : 'Nouvel événement campus'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titre</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type d'événement</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
            >
              {Object.entries(EVENT_TYPES).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Salle</label>
              <select
                value={formData.roomId}
                onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                required
              >
                {rooms.map(room => (
                  <option key={room.id} value={room.id}>
                    {room.name} ({room.capacity} places)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Heure de début</label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Heure de fin</label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Organisateur</label>
            <input
              type="text"
              value={formData.organizer}
              onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
              placeholder="Nom de l'organisateur ou de l'association"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
              placeholder="Description de l'événement..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium"
            >
              {event ? 'Mettre à jour' : 'Créer l\'événement'}
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
                    onDelete();
                  }
                }}
                className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium flex items-center gap-2"
              >
                <Trash2 size={18} />
                Supprimer
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// Event Detail Read-Only Modal Component (for Events module events)
function EventDetailReadOnlyModal({ event, rooms, onClose, onOpenInModule }) {
  const room = rooms.find(r => r.id === event.roomId || r._id === event.roomId);
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${eventType.color} bg-opacity-20 flex items-center justify-center`}>
                <Calendar size={20} className="text-gray-700" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{event.title}</h2>
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${eventType.color} bg-opacity-20`}>
                  {eventType.label}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Info banner */}
          <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl">
            <Info size={20} className="text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-700">
              <p className="font-medium">Événement du module Événements</p>
              <p className="text-blue-600">Pour modifier cet événement, accédez au module Événements.</p>
            </div>
          </div>

          {/* Event details */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Calendar size={18} className="text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium text-gray-900">
                  {new Date(event.date).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Clock size={18} className="text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Horaires</p>
                <p className="font-medium text-gray-900">{event.startTime} - {event.endTime}</p>
              </div>
            </div>

            {room && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <MapPin size={18} className="text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Salle</p>
                  <p className="font-medium text-gray-900">{room.name || event.roomName}</p>
                  {room.building && <p className="text-sm text-gray-500">{room.building}</p>}
                </div>
              </div>
            )}
          </div>

          {/* Action button */}
          <button
            onClick={onOpenInModule}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
          >
            <ExternalLink size={18} />
            Ouvrir dans le module Événements
          </button>
        </div>
      </div>
    </div>
  );
}

// Room Management Modal Component
function RoomModal({ room, onClose, onSave, buildings = [] }) {
  const [formData, setFormData] = useState(() => {
    const defaultData = {
      code: '',
      name: '',
      buildingId: '',
      building: '',
      floorId: '',
      floor: 'RDC',
      capacity: 20,
      type: 'classroom',
      equipment: [],
      inventoryEquipment: [],
      status: 'available',
      color: '#10B981',
      defaultAvailability: {
        startTime: '08:00',
        endTime: '20:00',
        weekDays: [1, 2, 3, 4, 5],
      },
      restrictions: {
        minBookingDuration: 30,
        maxBookingDuration: 480,
        requiresApproval: false,
      },
      instructions: '',
    };

    if (!room) return defaultData;

    // Try to find the building/floor IDs from existing room data
    let buildingId = room.buildingId || '';
    let floorId = room.floorId || '';

    // If we have building name but no ID, try to find the matching building
    if (!buildingId && room.building && buildings.length > 0) {
      const matchingBuilding = buildings.find(b => b.name === room.building || b.code === room.building);
      if (matchingBuilding) {
        buildingId = matchingBuilding.id;
        // Also try to find matching floor
        if (!floorId && room.floor && matchingBuilding.floors) {
          const matchingFloor = matchingBuilding.floors.find(f => f.name === room.floor);
          if (matchingFloor) {
            floorId = matchingFloor.id;
          }
        }
      }
    }

    return {
      ...defaultData,
      ...room,
      buildingId,
      floorId,
      inventoryEquipment: room.inventoryEquipment || [],
      defaultAvailability: {
        ...defaultData.defaultAvailability,
        ...(room.defaultAvailability || {}),
      },
      restrictions: {
        ...defaultData.restrictions,
        ...(room.restrictions || {}),
      },
    };
  });

  const [submitting, setSubmitting] = useState(false);
  const [useManualInput, setUseManualInput] = useState(buildings.length === 0);

  // Inventory equipment state
  const [availableInventory, setAvailableInventory] = useState([]);
  const [loadingInventory, setLoadingInventory] = useState(true);
  const [inventorySearchTerm, setInventorySearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const inventorySyncedRef = useRef(false);

  // Fetch available inventory equipment
  useEffect(() => {
    const fetchInventory = async () => {
      setLoadingInventory(true);
      try {
        // Get all equipment that is either not assigned to a room, or assigned to this room
        const data = await apiService.getAvailableEquipmentForRoom(room?._id || room?.id);
        setAvailableInventory(data || []);
      } catch (error) {
        console.error('Error fetching inventory:', error);
        // Fallback: try to get all inventory
        try {
          const allInventory = await apiService.getInventory();
          // Filter to show only items that are not fixed to another room
          const available = allInventory.filter(item =>
            !item.roomId ||
            item.roomId === room?._id ||
            item.roomId === room?.id ||
            !item.isFixedEquipment
          );
          setAvailableInventory(available);
        } catch (fallbackError) {
          console.error('Fallback inventory fetch failed:', fallbackError);
          setAvailableInventory([]);
        }
      } finally {
        setLoadingInventory(false);
      }
    };
    fetchInventory();
  }, [room]);

  // Sync equipment assigned via Inventory module (roomId) into formData.inventoryEquipment
  useEffect(() => {
    // Only sync once when inventory is loaded
    if (inventorySyncedRef.current || !room || availableInventory.length === 0) return;

    const roomIdStr = (room._id || room.id)?.toString();
    if (!roomIdStr) return;

    // Find items in availableInventory that have roomId matching this room
    const itemsAssignedViaInventory = availableInventory.filter(item => {
      if (!item.roomId) return false;
      const itemRoomId = typeof item.roomId === 'object' ? (item.roomId._id || item.roomId.id) : item.roomId;
      return itemRoomId?.toString() === roomIdStr;
    });

    // Add items to formData if there are any assigned via Inventory
    if (itemsAssignedViaInventory.length > 0) {
      inventorySyncedRef.current = true;
      setFormData(prev => {
        // Check which items are NOT already in formData.inventoryEquipment
        const missingItems = itemsAssignedViaInventory.filter(item => {
          const itemId = (item._id || item.id)?.toString();
          return !prev.inventoryEquipment.some(eq =>
            eq.inventoryId?.toString() === itemId
          );
        });

        if (missingItems.length === 0) return prev;

        return {
          ...prev,
          inventoryEquipment: [
            ...prev.inventoryEquipment,
            ...missingItems.map(item => ({
              inventoryId: item._id || item.id,
              inventoryCode: item.code,
              name: item.name,
              category: item.category,
              brand: item.brand,
              model: item.model,
              status: item.status,
              condition: item.condition,
            })),
          ],
        };
      });
    }
  }, [availableInventory, room]);

  // Filter inventory based on search and category
  const filteredInventory = useMemo(() => {
    return availableInventory.filter(item => {
      const matchesSearch = !inventorySearchTerm ||
        item.name?.toLowerCase().includes(inventorySearchTerm.toLowerCase()) ||
        item.code?.toLowerCase().includes(inventorySearchTerm.toLowerCase()) ||
        item.brand?.toLowerCase().includes(inventorySearchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [availableInventory, inventorySearchTerm, selectedCategory]);

  // Check if an inventory item is selected (either in formData or already assigned to this room via roomId)
  const isInventoryItemSelected = (itemId) => {
    // Check if in formData.inventoryEquipment
    const inFormData = formData.inventoryEquipment.some(eq => eq.inventoryId === itemId || eq.inventoryId === itemId.toString());
    if (inFormData) return true;

    // Check if the item has roomId matching this room (assigned via Inventory module)
    if (room?._id || room?.id) {
      const roomIdStr = (room._id || room.id).toString();
      const item = availableInventory.find(inv => (inv._id || inv.id) === itemId || (inv._id || inv.id)?.toString() === itemId?.toString());
      if (item && item.roomId) {
        const itemRoomId = typeof item.roomId === 'object' ? (item.roomId._id || item.roomId.id) : item.roomId;
        return itemRoomId?.toString() === roomIdStr;
      }
    }

    return false;
  };

  // Toggle inventory equipment selection
  const toggleInventoryEquipment = (item) => {
    setFormData(prev => {
      const isSelected = isInventoryItemSelected(item._id);
      if (isSelected) {
        return {
          ...prev,
          inventoryEquipment: prev.inventoryEquipment.filter(
            eq => eq.inventoryId !== item._id && eq.inventoryId !== item._id.toString()
          ),
        };
      } else {
        return {
          ...prev,
          inventoryEquipment: [
            ...prev.inventoryEquipment,
            {
              inventoryId: item._id,
              inventoryCode: item.code,
              name: item.name,
              category: item.category,
              status: item.status || 'operational',
              condition: item.condition || 'good',
              quantity: 1,
              assignedAt: new Date().toISOString(),
            },
          ],
        };
      }
    });
  };

  // Get selected building and its floors
  const selectedBuilding = buildings.find(b => b.id === formData.buildingId);
  const availableFloors = selectedBuilding?.floors?.sort((a, b) => (a.order || 0) - (b.order || 0)) || [];

  const handleBuildingChange = (buildingId) => {
    const building = buildings.find(b => b.id === buildingId);
    setFormData({
      ...formData,
      buildingId,
      building: building?.name || '',
      floorId: '',
      floor: '',
    });
  };

  const handleFloorChange = (floorId) => {
    const floor = availableFloors.find(f => f.id === floorId);
    setFormData({
      ...formData,
      floorId,
      floor: floor?.name || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onSave(formData);
    setSubmitting(false);
  };

  const toggleEquipment = (equipmentId) => {
    setFormData(prev => ({
      ...prev,
      equipment: prev.equipment.includes(equipmentId)
        ? prev.equipment.filter(e => e !== equipmentId)
        : [...prev.equipment, equipmentId],
    }));
  };

  const toggleWeekDay = (day) => {
    setFormData(prev => ({
      ...prev,
      defaultAvailability: {
        ...prev.defaultAvailability,
        weekDays: prev.defaultAvailability.weekDays.includes(day)
          ? prev.defaultAvailability.weekDays.filter(d => d !== day)
          : [...prev.defaultAvailability.weekDays, day].sort(),
      },
    }));
  };

  const WEEK_DAYS = [
    { id: 1, label: 'Lun' },
    { id: 2, label: 'Mar' },
    { id: 3, label: 'Mer' },
    { id: 4, label: 'Jeu' },
    { id: 5, label: 'Ven' },
    { id: 6, label: 'Sam' },
    { id: 0, label: 'Dim' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {room ? 'Modifier la salle' : 'Nouvelle salle'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informations de base */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Building2 size={18} className="text-emerald-600" />
              Informations de base
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Code *</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: SALLE-A1"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Salle de conférence A"
                  required
                />
              </div>
            </div>

            {/* Localisation - Bâtiment et Étage */}
            <div className="space-y-3">
              {buildings.length > 0 && !useManualInput ? (
                <>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bâtiment *</label>
                      <select
                        value={formData.buildingId}
                        onChange={(e) => handleBuildingChange(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                        required
                      >
                        <option value="">Sélectionner un bâtiment</option>
                        {buildings.filter(b => b.active !== false).map(building => (
                          <option key={building.id} value={building.id}>
                            {building.name} {building.code ? `(${building.code})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Étage {availableFloors.length > 0 ? '*' : '(optionnel)'}
                      </label>
                      {availableFloors.length > 0 ? (
                        <select
                          value={formData.floorId}
                          onChange={(e) => handleFloorChange(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                          disabled={!formData.buildingId}
                          required
                        >
                          <option value="">
                            {formData.buildingId ? 'Sélectionner un étage' : 'Choisir d\'abord un bâtiment'}
                          </option>
                          {availableFloors.map(floor => (
                            <option key={floor.id} value={floor.id}>
                              {floor.name}
                            </option>
                          ))}
                        </select>
                      ) : formData.buildingId ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={formData.floor}
                            onChange={(e) => setFormData({ ...formData, floor: e.target.value, floorId: '' })}
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                            placeholder="Ex: RDC, 1er étage..."
                          />
                          <p className="text-xs text-amber-600">
                            Ce bâtiment n'a pas d'étages définis. Vous pouvez saisir manuellement ou ajouter des étages dans la gestion des bâtiments.
                          </p>
                        </div>
                      ) : (
                        <select
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-gray-50"
                          disabled
                        >
                          <option value="">Choisir d'abord un bâtiment</option>
                        </select>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Capacité *</label>
                      <input
                        type="number"
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                        min="1"
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUseManualInput(true)}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Saisir manuellement
                  </button>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bâtiment *</label>
                      <input
                        type="text"
                        value={formData.building}
                        onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                        placeholder="Ex: Bâtiment A"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Étage</label>
                      <input
                        type="text"
                        value={formData.floor}
                        onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                        placeholder="Ex: RDC, 1er, 2ème"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Capacité *</label>
                      <input
                        type="number"
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                        min="1"
                        required
                      />
                    </div>
                  </div>
                  {buildings.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setUseManualInput(false)}
                      className="text-xs text-emerald-600 hover:text-emerald-700"
                    >
                      Utiliser la liste des bâtiments
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type de salle</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                >
                  {Object.entries(ROOM_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="available">Disponible</option>
                  <option value="maintenance">En maintenance</option>
                  <option value="unavailable">Indisponible</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Couleur d'affichage</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-12 h-10 rounded-lg cursor-pointer"
                />
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  placeholder="#10B981"
                />
              </div>
            </div>
          </div>

          {/* Équipements depuis l'inventaire */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Monitor size={18} className="text-emerald-600" />
              Équipements (depuis l'inventaire)
            </h3>

            {/* Équipements sélectionnés */}
            {formData.inventoryEquipment.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">
                  {formData.inventoryEquipment.length} équipement(s) sélectionné(s)
                </p>
                <div className="flex flex-wrap gap-2">
                  {formData.inventoryEquipment.map(eq => {
                    const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                    const statusConfig = INVENTORY_STATUS_CONFIG[eq.status] || INVENTORY_STATUS_CONFIG.operational;
                    const CategoryIcon = categoryConfig.icon;
                    return (
                      <div
                        key={eq.inventoryId}
                        className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg"
                      >
                        <CategoryIcon size={16} className="text-emerald-600" />
                        <span className="text-sm font-medium text-emerald-800">{eq.name}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded bg-${statusConfig.color}-100 text-${statusConfig.color}-700`}>
                          {statusConfig.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleInventoryEquipment({ _id: eq.inventoryId })}
                          className="p-0.5 hover:bg-emerald-200 rounded"
                        >
                          <X size={14} className="text-emerald-600" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recherche et filtre */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={inventorySearchTerm}
                  onChange={(e) => setInventorySearchTerm(e.target.value)}
                  placeholder="Rechercher un équipement..."
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-sm"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="all">Toutes catégories</option>
                {Object.entries(INVENTORY_CATEGORY_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>

            {/* Liste des équipements disponibles */}
            <div className="border border-gray-200 rounded-xl max-h-64 overflow-y-auto">
              {loadingInventory ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 size={24} className="animate-spin text-emerald-600" />
                  <span className="ml-2 text-gray-600">Chargement de l'inventaire...</span>
                </div>
              ) : filteredInventory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Package size={32} className="mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">Aucun équipement disponible</p>
                  {inventorySearchTerm && (
                    <p className="text-xs mt-1">Essayez de modifier votre recherche</p>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredInventory.map(item => {
                    const isSelected = isInventoryItemSelected(item._id);
                    const categoryConfig = INVENTORY_CATEGORY_CONFIG[item.category] || INVENTORY_CATEGORY_CONFIG.other;
                    const statusConfig = INVENTORY_STATUS_CONFIG[item.status] || INVENTORY_STATUS_CONFIG.operational;
                    const conditionConfig = INVENTORY_CONDITION_CONFIG[item.condition] || INVENTORY_CONDITION_CONFIG.good;
                    const CategoryIcon = categoryConfig.icon;
                    const StatusIcon = statusConfig.icon;
                    const isAvailable = ['operational', 'in_use', 'storage'].includes(item.status);

                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => isAvailable && toggleInventoryEquipment(item)}
                        disabled={!isAvailable}
                        className={`w-full p-3 text-left transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'bg-emerald-50'
                            : isAvailable
                              ? 'hover:bg-gray-50'
                              : 'opacity-50 cursor-not-allowed bg-gray-50'
                        }`}
                      >
                        {/* Checkbox */}
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                          isSelected
                            ? 'bg-emerald-600 border-emerald-600'
                            : 'border-gray-300'
                        }`}>
                          {isSelected && <Check size={14} className="text-white" />}
                        </div>

                        {/* Icon */}
                        <div className={`p-2 rounded-lg bg-${categoryConfig.color}-50 flex-shrink-0`}>
                          <CategoryIcon size={18} className={`text-${categoryConfig.color}-600`} />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 truncate">{item.name}</span>
                            <span className="text-xs text-gray-400">{item.code}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-500">{categoryConfig.label}</span>
                            {item.brand && (
                              <span className="text-xs text-gray-400">• {item.brand}</span>
                            )}
                          </div>
                        </div>

                        {/* Status & Condition badges */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-${statusConfig.color}-50 text-${statusConfig.color}-700`}>
                            <StatusIcon size={12} />
                            {statusConfig.label}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full bg-${conditionConfig.color}-50 text-${conditionConfig.color}-700`}>
                            {conditionConfig.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Légende des statuts */}
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <CheckCircle2 size={12} className="text-emerald-600" />
                <span>Disponible</span>
              </div>
              <div className="flex items-center gap-1">
                <Wrench size={12} className="text-amber-600" />
                <span>Maintenance</span>
              </div>
              <div className="flex items-center gap-1">
                <XCircle size={12} className="text-red-600" />
                <span>Indisponible</span>
              </div>
            </div>
          </div>

          {/* Équipements legacy (pour compatibilité) */}
          {formData.equipment && formData.equipment.length > 0 && (
            <div className="space-y-4 opacity-60">
              <h3 className="font-semibold text-gray-700 flex items-center gap-2 text-sm">
                <AlertTriangle size={16} className="text-amber-600" />
                Équipements hérités (ancien système)
              </h3>
              <div className="flex flex-wrap gap-2">
                {formData.equipment.map(eqId => (
                  <span key={eqId} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                    {EQUIPMENT_LABELS[eqId] || eqId}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                Ces équipements proviennent de l'ancien système. Vous pouvez les migrer vers l'inventaire.
              </p>
            </div>
          )}

          {/* Disponibilité par défaut */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Clock size={18} className="text-emerald-600" />
              Disponibilité par défaut
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Heure d'ouverture</label>
                <input
                  type="time"
                  value={formData.defaultAvailability.startTime}
                  onChange={(e) => setFormData({
                    ...formData,
                    defaultAvailability: { ...formData.defaultAvailability, startTime: e.target.value }
                  })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Heure de fermeture</label>
                <input
                  type="time"
                  value={formData.defaultAvailability.endTime}
                  onChange={(e) => setFormData({
                    ...formData,
                    defaultAvailability: { ...formData.defaultAvailability, endTime: e.target.value }
                  })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jours de disponibilité</label>
              <div className="flex gap-2">
                {WEEK_DAYS.map(day => (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => toggleWeekDay(day.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      formData.defaultAvailability.weekDays.includes(day.id)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Contraintes */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Settings size={18} className="text-emerald-600" />
              Contraintes de réservation
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Durée min. (minutes)</label>
                <input
                  type="number"
                  value={formData.restrictions.minBookingDuration}
                  onChange={(e) => setFormData({
                    ...formData,
                    restrictions: { ...formData.restrictions, minBookingDuration: parseInt(e.target.value) || 30 }
                  })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  min="15"
                  step="15"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Durée max. (minutes)</label>
                <input
                  type="number"
                  value={formData.restrictions.maxBookingDuration}
                  onChange={(e) => setFormData({
                    ...formData,
                    restrictions: { ...formData.restrictions, maxBookingDuration: parseInt(e.target.value) || 480 }
                  })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  min="30"
                  step="30"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="requiresApproval"
                checked={formData.restrictions.requiresApproval}
                onChange={(e) => setFormData({
                  ...formData,
                  restrictions: { ...formData.restrictions, requiresApproval: e.target.checked }
                })}
                className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
              />
              <label htmlFor="requiresApproval" className="text-sm text-gray-700">
                Les réservations nécessitent une approbation
              </label>
            </div>
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Instructions d'utilisation</label>
            <textarea
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
              placeholder="Instructions pour les utilisateurs de la salle..."
            />
          </div>

          {/* Actions */}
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
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50"
            >
              {submitting ? 'Enregistrement...' : room ? 'Mettre à jour' : 'Créer la salle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
