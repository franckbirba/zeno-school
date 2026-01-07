import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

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
  const { rooms, planningEvents, addPlanningEvent, updatePlanningEvent, deletePlanningEvent } = useAppStore();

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
  const [editEvent, setEditEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Show ALL events that use rooms (both campus events and promotion events)
  const allRoomEvents = useMemo(() => {
    return planningEvents.filter(e => e.roomId);
  }, [planningEvents]);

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
          <button
            onClick={() => { setEditEvent(null); setShowEventModal(true); }}
            className="px-6 py-3 bg-white text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-medium flex items-center gap-2 shadow-lg"
          >
            <Plus size={20} />
            Nouvel événement campus
          </button>
        </div>
      </div>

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
                          onClick={() => { setEditEvent(event); setShowEventModal(true); }}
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
                              onClick={() => { setEditEvent(event); setShowEventModal(true); }}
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
          onSave={(eventData) => {
            if (editEvent) {
              updatePlanningEvent(editEvent.id, eventData);
            } else {
              addPlanningEvent({
                ...eventData,
                id: `CAMPUS-${Date.now()}`,
                isCampusEvent: true,
                promotionId: null,
                createdAt: new Date().toISOString(),
              });
            }
            setShowEventModal(false);
            setEditEvent(null);
          }}
          onDelete={editEvent ? () => {
            deletePlanningEvent(editEvent.id);
            setShowEventModal(false);
            setEditEvent(null);
          } : null}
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
