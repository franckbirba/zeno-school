import React, { useState, useMemo, useEffect } from 'react';
import {
  Building2,
  Plus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Users,
  Check,
  Layers,
  RefreshCw,
  Settings,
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
  Button,
  IconButton,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  LoadingSpinner,
  EmptyState,
  Title,
  Muted,
  TabList,
  TabItem,
  Center,
} from '../../../components/ui';
import apiService from '../../../services/apiService';
import useNavigationStore from '../../../store/navigationStore';

// Import extracted components
import {
  RoomCard,
  WeekCalendarView,
  DayCalendarView,
  MonthCalendarView,
  EventModal,
  EventDetailReadOnlyModal,
  RoomModal,
} from './components';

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
