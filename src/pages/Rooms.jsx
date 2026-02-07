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
  ExternalLink,
  Info,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  Stack,
  Grid,
  Flex,
  Inline,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Modal,
  Button,
  IconButton,
  Badge,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  SearchInput,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  LoadingSpinner,
  EmptyState,
  LabelValue,
  ContentGrid,
  InfoRow,
  Title,
  Muted,
  Divider,
  TabList,
  TabItem,
  Center,
  Text,
  Heading,
  Label,
  Caption,
  Small,
  Strong,
} from '../components/ui';
import apiService from '../services/apiService';
import useNavigationStore from '../store/navigationStore';

const ROOM_TYPE_LABELS = {
  classroom: 'Salle de classe',
  amphitheater: 'Amphitheatre',
  meeting_room: 'Salle de reunion',
  computer_lab: 'Salle informatique',
  workshop: 'Atelier',
  conference_room: 'Salle de conference',
  other: 'Autre',
};

const EQUIPMENT_OPTIONS = [
  { id: 'projector', label: 'Videoprojecteur', icon: Monitor },
  { id: 'whiteboard', label: 'Tableau blanc', icon: Monitor },
  { id: 'smartboard', label: 'Tableau interactif', icon: Monitor },
  { id: 'video_conference', label: 'Visioconference', icon: Wifi },
  { id: 'computers', label: 'Ordinateurs', icon: Monitor },
  { id: 'air_conditioning', label: 'Climatisation', icon: Wind },
  { id: 'sound_system', label: 'Sonorisation', icon: Monitor },
  { id: 'microphone', label: 'Micro', icon: Monitor },
  { id: 'webcam', label: 'Webcam', icon: Monitor },
  { id: 'screen', label: 'Ecran', icon: Monitor },
];

const EQUIPMENT_LABELS = EQUIPMENT_OPTIONS.reduce((acc, eq) => {
  acc[eq.id] = eq.label;
  return acc;
}, {});

const INVENTORY_CATEGORY_CONFIG = {
  computer: { label: 'Ordinateur', icon: Monitor, color: 'blue' },
  laptop: { label: 'Portable', icon: Laptop, color: 'indigo' },
  printer: { label: 'Imprimante', icon: Printer, color: 'gray' },
  projector: { label: 'Videoprojecteur', icon: Monitor, color: 'purple' },
  screen: { label: 'Ecran', icon: Tv, color: 'cyan' },
  network: { label: 'Reseau', icon: Wifi, color: 'green' },
  server: { label: 'Serveur', icon: Server, color: 'slate' },
  audiovisual: { label: 'Audiovisuel', icon: Speaker, color: 'pink' },
  climate: { label: 'Climatisation', icon: Thermometer, color: 'sky' },
  furniture: { label: 'Mobilier', icon: Armchair, color: 'amber' },
  whiteboard: { label: 'Tableau', icon: Monitor, color: 'emerald' },
  security: { label: 'Securite', icon: Camera, color: 'red' },
  other: { label: 'Autre', icon: Package, color: 'gray' },
};

const INVENTORY_STATUS_CONFIG = {
  operational: { label: 'Operationnel', color: 'emerald', icon: CheckCircle2 },
  in_use: { label: 'En utilisation', color: 'blue', icon: Check },
  maintenance: { label: 'Maintenance', color: 'amber', icon: Wrench },
  repair: { label: 'En reparation', color: 'orange', icon: Wrench },
  broken: { label: 'Hors service', color: 'red', icon: XCircle },
  retired: { label: 'Retire', color: 'gray', icon: XCircle },
  storage: { label: 'Stockage', color: 'slate', icon: Package },
};

const INVENTORY_CONDITION_CONFIG = {
  new: { label: 'Neuf', color: 'emerald' },
  excellent: { label: 'Excellent', color: 'green' },
  good: { label: 'Bon', color: 'blue' },
  fair: { label: 'Correct', color: 'amber' },
  poor: { label: 'Mauvais', color: 'orange' },
  damaged: { label: 'Endommage', color: 'red' },
};

const EVENT_TYPES = {
  course: { label: 'Cours', color: 'bg-blue-500', icon: BookOpen },
  kickoff: { label: 'Kickoff', color: 'bg-green-500', icon: Users },
  tp: { label: 'TP', color: 'bg-purple-500', icon: Code },
  defense: { label: 'Soutenance', color: 'bg-orange-500', icon: GraduationCap },
  exam: { label: 'Examen', color: 'bg-red-500', icon: Shield },
  period: { label: 'Periode', color: 'bg-yellow-500', icon: Calendar },
  masterclass: { label: 'Masterclass', color: 'bg-violet-600', icon: Users },
  intervention: { label: 'Intervention', color: 'bg-fuchsia-500', icon: Users },
  meeting: { label: 'Reunion', color: 'bg-indigo-500', icon: Users },
  meetup: { label: 'Meetup', color: 'bg-cyan-500', icon: Users },
  hackathon: { label: 'Hackathon', color: 'bg-indigo-500', icon: Code },
  demo_day: { label: 'Demo Day', color: 'bg-teal-500', icon: Users },
  student_association: { label: 'Association Etudiante', color: 'bg-pink-500', icon: Users },
  workshop: { label: 'Workshop', color: 'bg-amber-500', icon: BookOpen },
  conference: { label: 'Conference', color: 'bg-violet-500', icon: Users },
  other: { label: 'Autre', color: 'bg-gray-500', icon: Calendar },
};

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [showRoomManagement, setShowRoomManagement] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [showRoomModal, setShowRoomModal] = useState(false);

  const [allRoomReservations, setAllRoomReservations] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(true);

  const [buildings, setBuildings] = useState([]);
  const [selectedBuildingFilter, setSelectedBuildingFilter] = useState('all');

  useEffect(() => {
    fetchRooms();
    fetchBuildings();
    fetchAllReservations();
  }, []);

  const fetchAllReservations = async () => {
    setLoadingReservations(true);
    try {
      const [planningResponse, eventsResponse] = await Promise.all([
        apiService.getPlanningEvents(),
        apiService.getEvents(),
      ]);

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
      alert('Erreur lors de la creation de la salle');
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
      alert('Erreur lors de la mise a jour de la salle');
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Etes-vous sur de vouloir supprimer cette salle ?')) return;
    try {
      await apiService.deleteRoom(roomId);
      await fetchRooms();
    } catch (error) {
      console.error('Error deleting room:', error);
      alert(error.message || 'Erreur lors de la suppression de la salle');
    }
  };

  const [viewMode, setViewMode] = useState('week');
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
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { navigateTo } = useNavigationStore();

  const handleEventClick = (event) => {
    if (event.source === 'events') {
      setEditEvent(event);
      setShowEventDetailModal(true);
    } else {
      setEditEvent(event);
      setShowEventModal(true);
    }
  };

  const handleOpenInEventsModule = (eventId) => {
    setShowEventDetailModal(false);
    setEditEvent(null);
    navigateTo('events', { selectedEventId: eventId });
  };

  const allRoomEvents = useMemo(() => {
    return allRoomReservations;
  }, [allRoomReservations]);

  const weekDates = useMemo(() => {
    const start = new Date(selectedWeek);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return date;
    });
  }, [selectedWeek]);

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

  const getEventsByRoomAndDate = (dateStr) => {
    const result = {};
    rooms.forEach(room => {
      result[room.id] = allRoomEvents.filter(e =>
        e.roomId === room.id && e.date === dateStr
      ).sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return result;
  };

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

  // Stats
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter(r => r.status === 'available').length;
  const totalCapacity = rooms.reduce((sum, r) => sum + (r.capacity || 0), 0);
  const todayEvents = allRoomEvents.filter(e => e.date === new Date().toISOString().split('T')[0]).length;

  return (
    <Page>
      <PageHeader
        title="Gestion des Salles"
        subtitle="Visualisez la disponibilite des salles et organisez des evenements campus"
        actions={
          <Inline gap={3}>
            <Button
              variant="secondary"
              icon={Settings}
              onClick={() => setShowRoomManagement(!showRoomManagement)}
            >
              Gerer les salles
            </Button>
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => { setEditEvent(null); setShowEventModal(true); }}
            >
              Nouvel evenement
            </Button>
          </Inline>
        }
      />

      {/* Stats */}
      <StatsGrid columns={4}>
        <StatCard
          icon={Building2}
          label="Total salles"
          value={totalRooms}
          color="primary"
        />
        <StatCard
          icon={Check}
          label="Disponibles"
          value={availableRooms}
          color="green"
        />
        <StatCard
          icon={Users}
          label="Capacite totale"
          value={totalCapacity}
          color="purple"
        />
        <StatCard
          icon={Calendar}
          label="Evenements aujourd'hui"
          value={todayEvents}
          color="amber"
        />
      </StatsGrid>

      {/* Room Management Panel */}
      {showRoomManagement && (
        <Card bordered className="bg-gray-50">
          <CardHeader>
            <Flex justify="between" align="start">
              <Stack gap={1}>
                <Title>Configuration des salles</Title>
                <Muted>Gerez les salles du campus</Muted>
              </Stack>
              <Inline gap={3}>
                <Button
                  variant="secondary"
                  icon={RefreshCw}
                  onClick={fetchRooms}
                  loading={loadingRooms}
                >
                  Actualiser
                </Button>
                <Button
                  variant="primary"
                  icon={Plus}
                  onClick={() => { setEditRoom(null); setShowRoomModal(true); }}
                >
                  Nouvelle salle
                </Button>
              </Inline>
            </Flex>
          </CardHeader>

          <CardContent>
            {buildings.length > 0 && rooms.length > 0 && (
              <FilterBar className="mb-4">
                <Muted>Filtrer par batiment :</Muted>
                <FilterSelect
                  value={selectedBuildingFilter}
                  onChange={setSelectedBuildingFilter}
                  options={[
                    { value: 'all', label: 'Tous les batiments' },
                    ...buildings.filter(b => b.active !== false).map(building => ({
                      value: building.name,
                      label: `${building.name}${building.code ? ` (${building.code})` : ''}`
                    })),
                    { value: 'other', label: 'Autres / Non assigne' }
                  ]}
                />
              </FilterBar>
            )}

            {loadingRooms ? (
              <Center className="py-8">
                <Stack gap={2} className="items-center">
                  <LoadingSpinner size="md" />
                  <Muted>Chargement des salles...</Muted>
                </Stack>
              </Center>
            ) : rooms.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="Aucune salle configuree"
                description="Commencez par creer votre premiere salle"
                action={() => { setEditRoom(null); setShowRoomModal(true); }}
                actionLabel="Creer la premiere salle"
                actionIcon={Plus}
                className="bg-white rounded-lg border border-gray-100"
              />
            ) : (
              <Stack gap={6}>
                {(() => {
                  const roomsByBuilding = {};
                  const filteredRooms = selectedBuildingFilter === 'all'
                    ? rooms
                    : selectedBuildingFilter === 'other'
                      ? rooms.filter(r => !buildings.some(b => b.name === r.building))
                      : rooms.filter(r => r.building === selectedBuildingFilter);

                  filteredRooms.forEach(room => {
                    const buildingName = room.building || 'Non assigne';
                    if (!roomsByBuilding[buildingName]) {
                      roomsByBuilding[buildingName] = [];
                    }
                    roomsByBuilding[buildingName].push(room);
                  });

                  const sortedBuildings = Object.keys(roomsByBuilding).sort((a, b) => {
                    if (a === 'Non assigne') return 1;
                    if (b === 'Non assigne') return -1;
                    return a.localeCompare(b);
                  });

                  if (sortedBuildings.length === 0) {
                    return (
                      <EmptyState
                        icon={Building2}
                        title="Aucune salle dans ce batiment"
                        description="Selectionnez un autre batiment ou creez une nouvelle salle"
                      />
                    );
                  }

                  return sortedBuildings.map(buildingName => {
                    const buildingRooms = roomsByBuilding[buildingName];
                    const buildingInfo = buildings.find(b => b.name === buildingName);

                    const roomsByFloor = {};
                    buildingRooms.forEach(room => {
                      const floorName = room.floor || 'Non specifie';
                      if (!roomsByFloor[floorName]) {
                        roomsByFloor[floorName] = [];
                      }
                      roomsByFloor[floorName].push(room);
                    });

                    const sortedFloors = Object.keys(roomsByFloor).sort((a, b) => {
                      if (!buildingInfo?.floors) return a.localeCompare(b);
                      const floorA = buildingInfo.floors.find(f => f.name === a);
                      const floorB = buildingInfo.floors.find(f => f.name === b);
                      const levelA = floorA?.level ?? 999;
                      const levelB = floorB?.level ?? 999;
                      return levelA - levelB;
                    });

                    return (
                      <Card key={buildingName} bordered className="bg-white overflow-hidden">
                        <CardHeader className="border-b border-gray-100">
                          <Flex justify="between" align="center">
                            <Inline gap={3}>
                              <Center className="w-10 h-10 bg-primary-500/10 rounded-xl">
                                <Building2 size={14} strokeWidth={1.5} className="text-primary-500" />
                              </Center>
                              <Stack gap={0}>
                                <Title>{buildingName}</Title>
                                {buildingInfo?.address && (
                                  <Muted>{buildingInfo.address}</Muted>
                                )}
                              </Stack>
                            </Inline>
                            <Muted>
                              {buildingRooms.length} salle{buildingRooms.length > 1 ? 's' : ''}
                            </Muted>
                          </Flex>
                        </CardHeader>

                        <CardContent>
                          <Stack gap={4}>
                            {sortedFloors.map(floorName => (
                              <Stack key={floorName} gap={2}>
                                <Inline gap={2}>
                                  <Layers size={14} strokeWidth={1.5} className="text-gray-400" />
                                  <Muted className="font-medium">{floorName}</Muted>
                                  <Muted>({roomsByFloor[floorName].length})</Muted>
                                </Inline>
                                <Grid columns={3} gap={3} className="ml-5">
                                  {roomsByFloor[floorName].map(room => (
                                    <RoomCard
                                      key={room.id}
                                      room={room}
                                      onEdit={() => { setEditRoom(room); setShowRoomModal(true); }}
                                      onDelete={() => handleDeleteRoom(room._id || room.id)}
                                    />
                                  ))}
                                </Grid>
                              </Stack>
                            ))}
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  });
                })()}
              </Stack>
            )}
          </CardContent>
        </Card>
      )}

      {/* Filters & Navigation */}
      <Card bordered className="bg-gray-50">
        <CardContent>
          <Flex justify="between" align="center" wrap className="gap-4">
            <TabList value={viewMode} onChange={setViewMode}>
              <TabItem value="week">Semaine</TabItem>
              <TabItem value="day">Jour</TabItem>
              <TabItem value="month">Mois</TabItem>
            </TabList>

            <Inline gap={3}>
              <IconButton
                icon={ChevronLeft}
                onClick={() => viewMode === 'month' ? navigateMonth('prev') : navigateWeek('prev')}
              />
              <Button variant="ghost" onClick={goToToday}>
                Aujourd'hui
              </Button>
              <IconButton
                icon={ChevronRight}
                onClick={() => viewMode === 'month' ? navigateMonth('next') : navigateWeek('next')}
              />
            </Inline>
          </Flex>
        </CardContent>
      </Card>

      {/* Week View */}
      {viewMode === 'week' && (
        <WeekCalendarView
          weekDates={weekDates}
          allRoomEvents={allRoomEvents}
          rooms={rooms}
          timeSlots={TIME_SLOTS}
          timeToMinutes={timeToMinutes}
          onEventClick={handleEventClick}
        />
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <DayCalendarView
          selectedDay={selectedDay}
          setSelectedDay={setSelectedDay}
          rooms={rooms}
          timeSlots={TIME_SLOTS}
          getEventsByRoomAndDate={getEventsByRoomAndDate}
          onEventClick={handleEventClick}
        />
      )}

      {/* Month View */}
      {viewMode === 'month' && (
        <MonthCalendarView
          selectedMonth={selectedMonth}
          navigateMonth={navigateMonth}
          rooms={rooms}
          allRoomEvents={allRoomEvents}
          eventsByDate={eventsByDate}
          timeToMinutes={timeToMinutes}
          setSelectedDay={setSelectedDay}
          setViewMode={setViewMode}
          onEventClick={handleEventClick}
        />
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
              await fetchAllReservations();
              setShowEventModal(false);
              setEditEvent(null);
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

      {/* Event Detail Modal */}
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
    </Page>
  );
}

// Room Card Component
function RoomCard({ room, onEdit, onDelete }) {
  const statusVariant = room.status === 'available' ? 'success' :
    room.status === 'maintenance' ? 'warning' : 'default';
  const statusLabel = room.status === 'available' ? 'Disponible' :
    room.status === 'maintenance' ? 'Maintenance' : 'Indisponible';

  return (
    <Card bordered className="bg-white">
      <CardContent>
        <Stack gap={3}>
          <Flex justify="between" align="start">
            <Inline gap={3}>
              <Center
                className="w-10 h-10 rounded-xl text-white font-bold"
                style={{ backgroundColor: room.color || '#013AFB' }}
              >
                {room.name?.charAt(0) || 'S'}
              </Center>
              <Stack gap={0}>
                <Title>{room.name}</Title>
                <Muted>{room.code}</Muted>
              </Stack>
            </Inline>
            <Badge variant={statusVariant} dot>{statusLabel}</Badge>
          </Flex>

          <Stack gap={2}>
            <InfoRow icon={Users}>{room.capacity} places</InfoRow>
            <InfoRow icon={Building2}>{ROOM_TYPE_LABELS[room.type] || room.type}</InfoRow>
          </Stack>

          {room.inventoryEquipment && room.inventoryEquipment.length > 0 && (
            <Inline gap={1} wrap>
              {room.inventoryEquipment.slice(0, 3).map(eq => {
                const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                const CategoryIcon = categoryConfig.icon;
                return (
                  <Badge key={eq.inventoryId} variant="default">
                    <CategoryIcon size={12} strokeWidth={1.5} />
                    {eq.name}
                  </Badge>
                );
              })}
              {room.inventoryEquipment.length > 3 && (
                <Badge variant="default">+{room.inventoryEquipment.length - 3} equip.</Badge>
              )}
            </Inline>
          )}

          {room.equipment && room.equipment.length > 0 && (!room.inventoryEquipment || room.inventoryEquipment.length === 0) && (
            <Inline gap={1} wrap>
              {room.equipment.slice(0, 3).map(eq => (
                <Badge key={eq} variant="default">{EQUIPMENT_LABELS[eq] || eq}</Badge>
              ))}
              {room.equipment.length > 3 && (
                <Badge variant="default">+{room.equipment.length - 3}</Badge>
              )}
            </Inline>
          )}
        </Stack>
      </CardContent>

      <CardFooter>
        <Button variant="primary" icon={Edit2} onClick={onEdit} className="flex-1">
          Modifier
        </Button>
        <IconButton icon={Trash2} variant="danger" onClick={onDelete} />
      </CardFooter>
    </Card>
  );
}

// Week Calendar View Component
function WeekCalendarView({ weekDates, allRoomEvents, rooms, timeSlots, timeToMinutes, onEventClick }) {
  return (
    <Card bordered className="bg-gray-50 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with days */}
        <Grid columns={1} className="sticky top-0 z-20 bg-white">
          <Flex className="border-b border-gray-100">
            <Center className="w-[60px] p-2" />
            {weekDates.map((date, idx) => {
              const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
              const dayName = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][idx];

              return (
                <Center
                  key={idx}
                  className={`flex-1 p-2 ${isToday ? 'bg-primary-500/5' : ''}`}
                >
                  <Stack gap={0} className="items-center">
                    <Muted className={`font-semibold ${isToday ? 'text-primary-500' : ''}`}>
                      {dayName}
                    </Muted>
                    <Text variant="stat" className={isToday ? 'text-primary-500' : ''}>
                      {date.getDate()}
                    </Text>
                    <Muted>{date.toLocaleDateString('fr-FR', { month: 'short' })}</Muted>
                  </Stack>
                </Center>
              );
            })}
          </Flex>
        </Grid>

        {/* Timeline */}
        <Flex className="bg-white">
          {/* Time labels column */}
          <Stack gap={0} className="w-[60px] bg-gray-50">
            {timeSlots.map(time => (
              <Center key={time} className="h-14 pr-2">
                <Muted>{time}</Muted>
              </Center>
            ))}
          </Stack>

          {/* Day columns */}
          {weekDates.map((date, dayIdx) => {
            const dateStr = date.toISOString().split('T')[0];
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            let dayEvents = allRoomEvents.filter(e => e.date === dateStr);

            const eventsWithLayout = [];
            dayEvents.forEach(event => {
              const startMinutes = timeToMinutes(event.startTime);
              const endMinutes = timeToMinutes(event.endTime);

              let column = 0;
              let maxColumn = 0;

              eventsWithLayout.forEach(existing => {
                const existingStart = timeToMinutes(existing.startTime);
                const existingEnd = timeToMinutes(existing.endTime);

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
              <Stack
                key={dayIdx}
                gap={0}
                className={`flex-1 relative ${isToday ? 'bg-primary-500/5' : ''}`}
              >
                {timeSlots.map((time) => (
                  <Center key={time} className="h-14 border-b border-gray-50" />
                ))}

                {eventsWithLayout.map(event => {
                  const startMinutes = timeToMinutes(event.startTime);
                  const endMinutes = timeToMinutes(event.endTime);
                  const topOffset = ((startMinutes - 480) / 60) * 56;
                  const height = ((endMinutes - startMinutes) / 60) * 56;

                  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                  const room = rooms.find(r => r.id === event.roomId);

                  const width = 100 / event.totalColumns;
                  const left = (event.column * width);

                  return (
                    <Center
                      key={event.id}
                      className={`absolute ${eventType.color} rounded-xl p-1.5 cursor-pointer hover:opacity-90 transition-all overflow-hidden z-10`}
                      style={{
                        top: `${topOffset}px`,
                        height: `${Math.max(height, 28)}px`,
                        left: `${left}%`,
                        width: `${width - 1}%`,
                      }}
                      onClick={() => onEventClick(event)}
                      title={`${room?.name}\n${event.title}\n${event.startTime} - ${event.endTime}`}
                    >
                      <Stack gap={0} className="text-white w-full">
                        <Strong className="text-[10px] leading-tight truncate">{room?.name}</Strong>
                        <Strong className="text-[11px] leading-tight truncate">{event.title}</Strong>
                        <Muted className="text-white/90 text-[9px]">{event.startTime}</Muted>
                      </Stack>
                    </Center>
                  );
                })}
              </Stack>
            );
          })}
        </Flex>
      </CardContent>
    </Card>
  );
}

// Day Calendar View Component
function DayCalendarView({ selectedDay, setSelectedDay, rooms, timeSlots, getEventsByRoomAndDate, onEventClick }) {
  return (
    <Card bordered className="bg-gray-50 overflow-hidden">
      <CardHeader className="border-b border-gray-100">
        <Flex justify="between" align="center">
          <IconButton
            icon={ChevronLeft}
            onClick={() => {
              const date = new Date(selectedDay);
              date.setDate(date.getDate() - 1);
              setSelectedDay(date.toISOString().split('T')[0]);
            }}
          />
          <Title>
            {new Date(selectedDay).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Title>
          <IconButton
            icon={ChevronRight}
            onClick={() => {
              const date = new Date(selectedDay);
              date.setDate(date.getDate() + 1);
              setSelectedDay(date.toISOString().split('T')[0]);
            }}
          />
        </Flex>
      </CardHeader>

      <CardContent className="p-0 overflow-x-auto bg-white">
        <Stack gap={0}>
          {/* Header */}
          <Flex className="sticky top-0 bg-gray-50 z-10 border-b border-gray-100">
            <Center className="min-w-[140px] p-2">
              <Title>Salle</Title>
            </Center>
            {timeSlots.map(time => (
              <Center key={time} className="min-w-[45px] p-1">
                <Muted className="font-semibold">{time.split(':')[0]}h</Muted>
              </Center>
            ))}
          </Flex>

          {/* Rows */}
          {rooms.map(room => {
            const events = getEventsByRoomAndDate(selectedDay)[room.id] || [];

            return (
              <Flex key={room.id} className="hover:bg-gray-50 border-b border-gray-50">
                <Center className="min-w-[140px] p-2 bg-gray-50">
                  <Inline gap={2}>
                    <Center className="w-8 h-8 bg-primary-500 rounded-xl text-white font-bold text-xs flex-shrink-0">
                      {room.name.charAt(0)}
                    </Center>
                    <Stack gap={0} className="min-w-0">
                      <Title className="truncate">{room.name}</Title>
                      <Muted>{room.capacity}p</Muted>
                    </Stack>
                  </Inline>
                </Center>
                {timeSlots.map((time) => {
                  const hour = parseInt(time.split(':')[0]);

                  const occupyingEvent = events.find(event => {
                    const startHour = parseInt(event.startTime.split(':')[0]);
                    const endHour = parseInt(event.endTime.split(':')[0]);
                    const endMinutes = parseInt(event.endTime.split(':')[1]);
                    return hour >= startHour && (hour < endHour || (hour === endHour && endMinutes > 0));
                  });

                  const eventType = occupyingEvent ? EVENT_TYPES[occupyingEvent.type] || EVENT_TYPES.other : null;

                  return (
                    <Center
                      key={time}
                      className={`min-w-[45px] h-14 relative group ${occupyingEvent ? 'cursor-pointer' : ''}`}
                      onClick={() => {
                        if (occupyingEvent) {
                          onEventClick(occupyingEvent);
                        }
                      }}
                      title={occupyingEvent ? `${occupyingEvent.title}\n${occupyingEvent.startTime} - ${occupyingEvent.endTime}` : ''}
                    >
                      {occupyingEvent ? (
                        <Center className={`h-full w-full ${eventType.color} hover:opacity-90 transition-all rounded-lg m-0.5`}>
                          <Strong className="text-white text-[9px] transform -rotate-45 whitespace-nowrap">
                            {occupyingEvent.title.substring(0, 10)}
                          </Strong>
                        </Center>
                      ) : (
                        <Center className="h-full w-full bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors rounded-lg m-0.5">
                          <Check size={14} strokeWidth={1.5} className="text-emerald-400 opacity-0 group-hover:opacity-100" />
                        </Center>
                      )}
                    </Center>
                  );
                })}
              </Flex>
            );
          })}
        </Stack>
      </CardContent>

      <CardFooter className="bg-gray-50 border-t border-gray-200">
        <Inline gap={4}>
          <Inline gap={2}>
            <Center className="w-4 h-4 bg-green-50 border border-green-200 rounded" />
            <Muted>Disponible</Muted>
          </Inline>
          <Inline gap={2}>
            <Center className="w-4 h-4 bg-blue-500 rounded" />
            <Muted>Occupe</Muted>
          </Inline>
        </Inline>
      </CardFooter>
    </Card>
  );
}

// Month Calendar View Component
function MonthCalendarView({ selectedMonth, navigateMonth, rooms, allRoomEvents, eventsByDate, timeToMinutes, setSelectedDay, setViewMode, onEventClick }) {
  const [year, month] = selectedMonth.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const totalDays = lastDay.getDate();

  return (
    <Card bordered className="bg-white overflow-hidden">
      <CardHeader className="border-b border-gray-100">
        <Flex justify="between" align="center">
          <IconButton icon={ChevronLeft} onClick={() => navigateMonth('prev')} />
          <Title className="text-xl">
            {new Date(selectedMonth + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
          </Title>
          <IconButton icon={ChevronRight} onClick={() => navigateMonth('next')} />
        </Flex>
      </CardHeader>

      <CardContent>
        <Stack gap={4}>
          {rooms.map(room => {
            const roomMonthEvents = allRoomEvents.filter(e => {
              if (e.roomId !== room.id) return false;
              const eventDate = new Date(e.date);
              return eventDate >= firstDay && eventDate <= lastDay;
            });

            return (
              <Card key={room.id} bordered className="border-b border-gray-100">
                <CardHeader>
                  <Flex justify="between" align="center">
                    <Inline gap={2}>
                      <Center className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg text-white font-bold text-xs">
                        {room.name.charAt(0)}
                      </Center>
                      <Stack gap={0}>
                        <Title>{room.name}</Title>
                        <Muted>{room.capacity} places</Muted>
                      </Stack>
                    </Inline>
                  </Flex>
                </CardHeader>

                <CardContent>
                  {/* Days availability grid */}
                  <Inline gap={1} wrap>
                    {Array.from({ length: totalDays }, (_, i) => {
                      const day = i + 1;
                      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                      const dayEvents = (eventsByDate[dateStr] || []).filter(e => e.roomId === room.id);
                      const isToday = dateStr === new Date().toISOString().split('T')[0];

                      let totalOccupiedHours = 0;
                      dayEvents.forEach(event => {
                        const startMinutes = timeToMinutes(event.startTime);
                        const endMinutes = timeToMinutes(event.endTime);
                        totalOccupiedHours += (endMinutes - startMinutes) / 60;
                      });
                      const occupancyPercent = (totalOccupiedHours / 14) * 100;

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
                        <Center
                          key={day}
                          className={`w-8 h-8 ${bgColor} ${isToday ? 'ring-2 ring-emerald-500' : ''} rounded text-[10px] font-semibold ${textColor} cursor-pointer hover:opacity-80 transition-opacity`}
                          title={`${day} - ${dayEvents.length} evenement(s)\n${Math.round(occupancyPercent)}% occupe`}
                          onClick={() => {
                            setSelectedDay(dateStr);
                            setViewMode('day');
                          }}
                        >
                          {day}
                        </Center>
                      );
                    })}
                  </Inline>

                  {/* Quick events list */}
                  {roomMonthEvents.slice(0, 3).length > 0 && (
                    <Stack gap={1} className="mt-2 pt-2 border-t border-gray-100">
                      {roomMonthEvents.slice(0, 3).map(event => (
                        <Flex
                          key={event.id}
                          justify="between"
                          className="text-[10px] text-gray-600 hover:bg-gray-50 p-1 rounded cursor-pointer"
                          onClick={() => onEventClick(event)}
                        >
                          <Text variant="body" className="truncate flex-1">{event.title}</Text>
                          <Muted className="ml-2">{new Date(event.date).getDate()}/{month}</Muted>
                        </Flex>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      </CardContent>

      <CardFooter className="border-t border-gray-100">
        <Stack gap={2}>
          <Muted className="font-semibold">Taux d'occupation :</Muted>
          <Inline gap={4} wrap>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-green-100 rounded border border-green-200" />
              <Muted>0-25%</Muted>
            </Inline>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-yellow-100 rounded border border-yellow-200" />
              <Muted>25-50%</Muted>
            </Inline>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-orange-100 rounded border border-orange-200" />
              <Muted>50-75%</Muted>
            </Inline>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-red-100 rounded border border-red-200" />
              <Muted>75-100%</Muted>
            </Inline>
          </Inline>
        </Stack>
      </CardFooter>
    </Card>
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

// Event Detail Read-Only Modal Component
function EventDetailReadOnlyModal({ event, rooms, onClose, onOpenInModule }) {
  const room = rooms.find(r => r.id === event.roomId || r._id === event.roomId);
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={event.title}
      subtitle={eventType.label}
      size="md"
      footer={
        <Button variant="primary" icon={ExternalLink} onClick={onOpenInModule}>
          Ouvrir dans le module Evenements
        </Button>
      }
    >
      <Stack gap={4}>
        {/* Info banner */}
        <Card bordered className="bg-blue-50">
          <CardContent>
            <Inline gap={3}>
              <Info size={14} strokeWidth={1.5} className="text-blue-600 flex-shrink-0" />
              <Stack gap={1}>
                <Title className="text-blue-700">Evenement du module Evenements</Title>
                <Muted className="text-blue-600">Pour modifier cet evenement, accedez au module Evenements.</Muted>
              </Stack>
            </Inline>
          </CardContent>
        </Card>

        {/* Event details */}
        <Stack gap={0}>
          <LabelValue
            label="Date"
            value={new Date(event.date).toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
            horizontal
          />
          <LabelValue
            label="Horaires"
            value={`${event.startTime} - ${event.endTime}`}
            horizontal
          />
          {room && (
            <LabelValue
              label="Salle"
              value={
                <Stack gap={0}>
                  <Text variant="value">{room.name || event.roomName}</Text>
                  {room.building && <Muted>{room.building}</Muted>}
                </Stack>
              }
              horizontal
            />
          )}
        </Stack>
      </Stack>
    </Modal>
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

    let buildingId = room.buildingId || '';
    let floorId = room.floorId || '';

    if (!buildingId && room.building && buildings.length > 0) {
      const matchingBuilding = buildings.find(b => b.name === room.building || b.code === room.building);
      if (matchingBuilding) {
        buildingId = matchingBuilding.id;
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

  const [availableInventory, setAvailableInventory] = useState([]);
  const [loadingInventory, setLoadingInventory] = useState(true);
  const [inventorySearchTerm, setInventorySearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const inventorySyncedRef = useRef(false);

  useEffect(() => {
    const fetchInventory = async () => {
      setLoadingInventory(true);
      try {
        const data = await apiService.getAvailableEquipmentForRoom(room?._id || room?.id);
        setAvailableInventory(data || []);
      } catch (error) {
        console.error('Error fetching inventory:', error);
        try {
          const allInventory = await apiService.getInventory();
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

  useEffect(() => {
    if (inventorySyncedRef.current || !room || availableInventory.length === 0) return;

    const roomIdStr = (room._id || room.id)?.toString();
    if (!roomIdStr) return;

    const itemsAssignedViaInventory = availableInventory.filter(item => {
      if (!item.roomId) return false;
      const itemRoomId = typeof item.roomId === 'object' ? (item.roomId._id || item.roomId.id) : item.roomId;
      return itemRoomId?.toString() === roomIdStr;
    });

    if (itemsAssignedViaInventory.length > 0) {
      inventorySyncedRef.current = true;
      setFormData(prev => {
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

  const isInventoryItemSelected = (itemId) => {
    const inFormData = formData.inventoryEquipment.some(eq => eq.inventoryId === itemId || eq.inventoryId === itemId.toString());
    if (inFormData) return true;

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
    <Modal
      isOpen={true}
      onClose={onClose}
      title={room ? 'Modifier la salle' : 'Nouvelle salle'}
      size="xl"
      footer={
        <Inline gap={3}>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary-solid" onClick={handleSubmit} loading={submitting}>
            {room ? 'Mettre a jour' : 'Creer la salle'}
          </Button>
        </Inline>
      }
    >
      <Stack gap={6}>
        {/* Basic Info Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Building2 size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Informations de base</Title>
          </Inline>

          <ContentGrid columns={2}>
            <FormField label="Code" required>
              <Input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Ex: SALLE-A1"
                required
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Salle de conference A"
                required
              />
            </FormField>
          </ContentGrid>

          {buildings.length > 0 && !useManualInput ? (
            <Stack gap={2}>
              <ContentGrid columns={3}>
                <FormField label="Batiment" required>
                  <Select
                    value={formData.buildingId}
                    onChange={(e) => handleBuildingChange(e.target.value)}
                    fullWidth
                    required
                  >
                    <option value="">Selectionner un batiment</option>
                    {buildings.filter(b => b.active !== false).map(building => (
                      <option key={building.id} value={building.id}>
                        {building.name} {building.code ? `(${building.code})` : ''}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label={`Etage ${availableFloors.length > 0 ? '*' : '(optionnel)'}`}>
                  {availableFloors.length > 0 ? (
                    <Select
                      value={formData.floorId}
                      onChange={(e) => handleFloorChange(e.target.value)}
                      fullWidth
                      disabled={!formData.buildingId}
                      required
                    >
                      <option value="">
                        {formData.buildingId ? 'Selectionner un etage' : 'Choisir d\'abord un batiment'}
                      </option>
                      {availableFloors.map(floor => (
                        <option key={floor.id} value={floor.id}>
                          {floor.name}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      type="text"
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: e.target.value, floorId: '' })}
                      placeholder="Ex: RDC, 1er etage..."
                    />
                  )}
                </FormField>
                <FormField label="Capacite" required>
                  <Input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                    min="1"
                    required
                  />
                </FormField>
              </ContentGrid>
              <Button variant="ghost" size="sm" onClick={() => setUseManualInput(true)}>
                Saisir manuellement
              </Button>
            </Stack>
          ) : (
            <Stack gap={2}>
              <ContentGrid columns={3}>
                <FormField label="Batiment" required>
                  <Input
                    type="text"
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    placeholder="Ex: Batiment A"
                    required
                  />
                </FormField>
                <FormField label="Etage">
                  <Input
                    type="text"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    placeholder="Ex: RDC, 1er, 2eme"
                  />
                </FormField>
                <FormField label="Capacite" required>
                  <Input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                    min="1"
                    required
                  />
                </FormField>
              </ContentGrid>
              {buildings.length > 0 && (
                <Button variant="primary" size="sm" onClick={() => setUseManualInput(false)}>
                  Utiliser la liste des batiments
                </Button>
              )}
            </Stack>
          )}

          <ContentGrid columns={2}>
            <FormField label="Type de salle">
              <Select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                fullWidth
              >
                {Object.entries(ROOM_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Statut">
              <Select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                fullWidth
              >
                <option value="available">Disponible</option>
                <option value="maintenance">En maintenance</option>
                <option value="unavailable">Indisponible</option>
              </Select>
            </FormField>
          </ContentGrid>

          <FormField label="Couleur d'affichage">
            <Inline gap={3}>
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-12 h-10 rounded-lg cursor-pointer"
              />
              <Input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="#10B981"
              />
            </Inline>
          </FormField>
        </Stack>

        <Divider />

        {/* Equipment Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Monitor size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Equipements (depuis l'inventaire)</Title>
          </Inline>

          {formData.inventoryEquipment.length > 0 && (
            <Stack gap={2}>
              <Muted className="font-medium">
                {formData.inventoryEquipment.length} equipement(s) selectionne(s)
              </Muted>
              <Inline gap={2} wrap>
                {formData.inventoryEquipment.map(eq => {
                  const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                  const CategoryIcon = categoryConfig.icon;
                  return (
                    <Card key={eq.inventoryId} bordered className="bg-emerald-50 border-emerald-200">
                      <CardContent className="py-2 px-3">
                        <Inline gap={2}>
                          <CategoryIcon size={14} strokeWidth={1.5} className="text-emerald-600" />
                          <Text variant="value" className="text-emerald-800">{eq.name}</Text>
                          <IconButton
                            icon={X}
                            size="sm"
                            onClick={() => toggleInventoryEquipment({ _id: eq.inventoryId })}
                            className="text-emerald-600 hover:bg-emerald-200"
                          />
                        </Inline>
                      </CardContent>
                    </Card>
                  );
                })}
              </Inline>
            </Stack>
          )}

          <Inline gap={3}>
            <SearchInput
              value={inventorySearchTerm}
              onChange={(e) => setInventorySearchTerm(e.target.value)}
              placeholder="Rechercher un equipement..."
              className="flex-1"
            />
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Toutes categories</option>
              {Object.entries(INVENTORY_CATEGORY_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </Select>
          </Inline>

          <Card bordered className="max-h-64 overflow-y-auto">
            <CardContent className="p-0">
              {loadingInventory ? (
                <Center className="py-8">
                  <Inline gap={2}>
                    <LoadingSpinner size="md" className="text-emerald-600" />
                    <Muted>Chargement de l'inventaire...</Muted>
                  </Inline>
                </Center>
              ) : filteredInventory.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="Aucun equipement disponible"
                  description={inventorySearchTerm ? "Essayez de modifier votre recherche" : undefined}
                />
              ) : (
                <Stack gap={0}>
                  {filteredInventory.map(item => {
                    const isSelected = isInventoryItemSelected(item._id);
                    const categoryConfig = INVENTORY_CATEGORY_CONFIG[item.category] || INVENTORY_CATEGORY_CONFIG.other;
                    const statusConfig = INVENTORY_STATUS_CONFIG[item.status] || INVENTORY_STATUS_CONFIG.operational;
                    const CategoryIcon = categoryConfig.icon;
                    const isAvailable = ['operational', 'in_use', 'storage'].includes(item.status);

                    return (
                      <Flex
                        key={item._id}
                        align="center"
                        gap={3}
                        className={`p-3 border-b border-gray-100 last:border-0 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-emerald-50'
                            : isAvailable
                              ? 'hover:bg-gray-50'
                              : 'opacity-50 cursor-not-allowed bg-gray-50'
                        }`}
                        onClick={() => isAvailable && toggleInventoryEquipment(item)}
                      >
                        <Center className={`w-5 h-5 rounded border-2 flex-shrink-0 ${
                          isSelected
                            ? 'bg-emerald-600 border-emerald-600'
                            : 'border-gray-300'
                        }`}>
                          {isSelected && <Check size={14} strokeWidth={1.5} className="text-white" />}
                        </Center>

                        <Center className={`p-2 rounded-lg bg-${categoryConfig.color}-50 flex-shrink-0`}>
                          <CategoryIcon size={14} strokeWidth={1.5} className={`text-${categoryConfig.color}-600`} />
                        </Center>

                        <Stack gap={0} className="flex-1 min-w-0">
                          <Inline gap={2}>
                            <Text variant="value" className="truncate">{item.name}</Text>
                            <Muted>{item.code}</Muted>
                          </Inline>
                          <Inline gap={2}>
                            <Muted>{categoryConfig.label}</Muted>
                            {item.brand && <Muted>- {item.brand}</Muted>}
                          </Inline>
                        </Stack>

                        <Badge variant={statusConfig.color === 'emerald' ? 'success' : statusConfig.color === 'amber' ? 'warning' : 'default'}>
                          {statusConfig.label}
                        </Badge>
                      </Flex>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Stack>

        <Divider />

        {/* Availability Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Clock size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Disponibilite par defaut</Title>
          </Inline>

          <ContentGrid columns={2}>
            <FormField label="Heure d'ouverture">
              <Input
                type="time"
                value={formData.defaultAvailability.startTime}
                onChange={(e) => setFormData({
                  ...formData,
                  defaultAvailability: { ...formData.defaultAvailability, startTime: e.target.value }
                })}
              />
            </FormField>
            <FormField label="Heure de fermeture">
              <Input
                type="time"
                value={formData.defaultAvailability.endTime}
                onChange={(e) => setFormData({
                  ...formData,
                  defaultAvailability: { ...formData.defaultAvailability, endTime: e.target.value }
                })}
              />
            </FormField>
          </ContentGrid>

          <FormField label="Jours de disponibilite">
            <Inline gap={2}>
              {WEEK_DAYS.map(day => (
                <Button
                  key={day.id}
                  variant={formData.defaultAvailability.weekDays.includes(day.id) ? 'primary-solid' : 'secondary'}
                  size="sm"
                  onClick={() => toggleWeekDay(day.id)}
                >
                  {day.label}
                </Button>
              ))}
            </Inline>
          </FormField>
        </Stack>

        <Divider />

        {/* Restrictions Section */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Settings size={14} strokeWidth={1.5} className="text-emerald-600" />
            <Title>Contraintes de reservation</Title>
          </Inline>

          <ContentGrid columns={2}>
            <FormField label="Duree min. (minutes)">
              <Input
                type="number"
                value={formData.restrictions.minBookingDuration}
                onChange={(e) => setFormData({
                  ...formData,
                  restrictions: { ...formData.restrictions, minBookingDuration: parseInt(e.target.value) || 30 }
                })}
                min="15"
                step="15"
              />
            </FormField>
            <FormField label="Duree max. (minutes)">
              <Input
                type="number"
                value={formData.restrictions.maxBookingDuration}
                onChange={(e) => setFormData({
                  ...formData,
                  restrictions: { ...formData.restrictions, maxBookingDuration: parseInt(e.target.value) || 480 }
                })}
                min="30"
                step="30"
              />
            </FormField>
          </ContentGrid>

          <Checkbox
            label="Les reservations necessitent une approbation"
            checked={formData.restrictions.requiresApproval}
            onChange={(e) => setFormData({
              ...formData,
              restrictions: { ...formData.restrictions, requiresApproval: e.target.checked }
            })}
          />
        </Stack>

        <Divider />

        {/* Instructions Section */}
        <FormField label="Instructions d'utilisation">
          <Textarea
            value={formData.instructions}
            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
            placeholder="Instructions pour les utilisateurs de la salle..."
            rows={3}
          />
        </FormField>
      </Stack>
    </Modal>
  );
}
