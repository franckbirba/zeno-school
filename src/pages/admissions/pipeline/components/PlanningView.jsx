import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../store/authStore';
import { apiUrl } from '../../../../config/api';
import InterviewSlotModal from '../../interviews/components/InterviewSlotModal';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  Stack,
  Grid,
  Flex,
  Inline,
  Center,
  Card,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Button,
  IconButton,
} from '../../../../components/ui';

// Vue Planning des rendez-vous
function PlanningView({ candidates, onEditSlot }) {
  const { token } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [interviewSlots, setInterviewSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showSlotModal, setShowSlotModal] = useState(false);

  // Fetch interview slots from API
  const fetchInterviewSlots = async () => {
    try {
      setLoadingSlots(true);
      const response = await fetch(apiUrl('api/interview-slots'), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setInterviewSlots(data.slots);
      }
    } catch (error) {
      console.error('Error fetching interview slots:', error);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchInterviewSlots();
    }
  }, [token]);

  // Get slots for selected week
  const getWeekSlots = () => {
    const currentDate = new Date(selectedDate);
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    return interviewSlots.filter(slot => {
      const slotDate = new Date(slot.date);
      return slotDate >= startOfWeek && slotDate <= endOfWeek;
    }).sort((a, b) => {
      const dateCompare = new Date(a.date) - new Date(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.startTime.localeCompare(b.startTime);
    });
  };

  const weekSlots = getWeekSlots();

  // Get dates for current week
  const getWeekDates = () => {
    const currentDate = new Date(selectedDate);
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-700 border-blue-300',
      confirmed: 'bg-green-100 text-green-700 border-green-300',
      attended: 'bg-emerald-100 text-emerald-700 border-emerald-300',
      no_show: 'bg-red-100 text-red-700 border-red-300',
      cancelled: 'bg-gray-100 text-gray-700 border-gray-300',
      rescheduled: 'bg-amber-100 text-amber-700 border-amber-300',
      available: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
  };

  const getStatusLabel = (status) => {
    const labels = {
      scheduled: 'Programme',
      confirmed: 'Confirme',
      attended: 'Effectue',
      no_show: 'Absent',
      cancelled: 'Annule',
      rescheduled: 'Reporte',
      available: 'Disponible',
    };
    return labels[status] || status;
  };

  const previousWeek = () => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() - 7);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const nextWeek = () => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + 7);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const today = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <Card bordered className="bg-white rounded-lg p-6 h-full flex flex-col">
      {/* Header avec navigation */}
      <Flex justify="between" align="center" className="mb-6">
        <Stack gap={1}>
          <Heading level={2}>Planning des creneaux d'entretien</Heading>
          <Text variant="body" muted>
            {weekSlots.length} creneaux cette semaine
          </Text>
        </Stack>
        <Inline gap={3}>
          <Button variant="secondary" size="sm" onClick={today}>
            Aujourd'hui
          </Button>
          <Inline gap={0} className="border border-gray-200 rounded-lg overflow-hidden">
            <IconButton
              icon={ChevronLeft}
              variant="ghost"
              onClick={previousWeek}
              title="Semaine precedente"
            />
            <Text variant="value" className="px-4 py-2 border-x border-gray-200 min-w-[200px] text-center">
              {weekDates[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} - {weekDates[6].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>
            <IconButton
              icon={ChevronRight}
              variant="ghost"
              onClick={nextWeek}
              title="Semaine suivante"
            />
          </Inline>
        </Inline>
      </Flex>

      {/* Grille de la semaine */}
      <div className="flex-1 overflow-auto">
        <Grid columns={7} gap={3}>
          {weekDates.map((date, index) => {
            const dateStr = date.toISOString().split('T')[0];
            const daySlots = weekSlots.filter(slot => new Date(slot.date).toISOString().split('T')[0] === dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            return (
              <Card
                key={index}
                className={`p-3 min-h-[200px] ${
                  isToday ? 'border-indigo-500 bg-indigo-50/30' : ''
                }`}
              >
                <Center className="mb-3 pb-2 border-b border-gray-200">
                  <Stack gap={0}>
                    <Caption className="uppercase">
                      {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                    </Caption>
                    <Strong className={isToday ? 'text-indigo-600 text-lg' : 'text-lg'}>
                      {date.getDate()}
                    </Strong>
                  </Stack>
                </Center>

                <Stack gap={2}>
                  {daySlots.map((slot) => {
                    const candidate = candidates.find(c => (c._id || c.id) === slot.candidateId);
                    const slotStatus = slot.status === 'booked' ? 'confirmed' : slot.status === 'completed' ? 'attended' : 'available';
                    return (
                      <Card
                        key={slot._id}
                        hover
                        onClick={() => {
                          setSelectedSlot(slot);
                          setShowSlotModal(true);
                        }}
                        className={`p-2 text-xs cursor-pointer ${getStatusColor(slotStatus)}`}
                      >
                        <Strong className="mb-1">{slot.startTime} - {slot.endTime}</Strong>
                        <Text variant="small" className="font-medium truncate">{slot.candidateName || 'Disponible'}</Text>
                        <Caption className="truncate">{slot.location}</Caption>
                        {slot.interviewNotes?.decision && (
                          <Caption className="mt-1">
                            {slot.interviewNotes.decision === 'accepted' && 'Accepte'}
                            {slot.interviewNotes.decision === 'rejected' && 'Refuse'}
                            {slot.interviewNotes.decision === 'pending' && 'En attente'}
                          </Caption>
                        )}
                      </Card>
                    );
                  })}
                </Stack>
              </Card>
            );
          })}
        </Grid>
      </div>

      {/* Liste des creneaux a venir */}
      <Stack gap={3} className="mt-6 pt-6 border-t">
        <Strong>Creneaux reserves a venir (prochains 7 jours)</Strong>
        <Grid columns={3} gap={3}>
          {weekSlots
            .filter(slot => new Date(slot.date) >= new Date() && slot.status === 'booked')
            .slice(0, 6)
            .map((slot) => {
              const candidate = candidates.find(c => (c._id || c.id) === slot.candidateId);
              return (
                <Card
                  key={slot._id}
                  hover
                  onClick={() => {
                    setSelectedSlot(slot);
                    setShowSlotModal(true);
                  }}
                  className="p-3 rounded-lg border border-green-200 bg-green-50 cursor-pointer"
                >
                  <Flex justify="between" align="center" className="mb-2">
                    <Small className="font-semibold text-green-700">
                      {new Date(slot.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </Small>
                    <Caption className="text-green-600">{slot.startTime}</Caption>
                  </Flex>
                  <Text variant="value" className="text-green-900 truncate">{slot.candidateName || 'Sans nom'}</Text>
                  <Caption className="text-green-600 mt-1 truncate">{slot.location}</Caption>
                </Card>
              );
            })}
        </Grid>
        {weekSlots.filter(slot => new Date(slot.date) >= new Date() && slot.status === 'booked').length === 0 && (
          <Text variant="body" muted className="text-center py-4">Aucun creneau reserve</Text>
        )}
      </Stack>

      {/* Modal Details du creneau */}
      {showSlotModal && selectedSlot && (
        <InterviewSlotModal
          slot={selectedSlot}
          onClose={() => {
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          onUpdate={() => {
            fetchInterviewSlots();
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          token={token}
        />
      )}
    </Card>
  );
}

export default PlanningView;
