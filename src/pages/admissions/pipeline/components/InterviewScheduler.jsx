import { useState } from 'react';
import {
  Modal,
  Stack,
  Grid,
  ActionBar,
  Button,
  Text,
  Small,
} from '../../../../components/ui';
import {
  Phone,
  Video,
  MapPin,
} from 'lucide-react';

function InterviewScheduler({ candidate, onClose, onSchedule }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [interviewer, setInterviewer] = useState('');
  const [interviewType, setInterviewType] = useState('video');
  const [location, setLocation] = useState('');

  // Generer les creneaux disponibles (9h-18h, par tranches de 30min)
  const timeSlots = [];
  for (let hour = 9; hour <= 17; hour++) {
    for (let min = 0; min < 60; min += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      timeSlots.push(time);
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const dateTime = `${selectedDate}T${selectedTime}:00`;
    onSchedule({
      dateTime,
      interviewer,
      interviewType,
      location,
    });
  };

  // Generer les jours disponibles (prochains 30 jours, excluant weekends)
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.getDay();
      // Exclure samedi (6) et dimanche (0)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        dates.push(date);
      }
    }
    return dates;
  };

  const availableDates = getAvailableDates();

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Planifier un entretien"
      subtitle={`${candidate.firstName} ${candidate.lastName}`}
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <Stack gap={2}>
            <Small muted>Type d'entretien</Small>
            <Grid columns={3} gap={2}>
              {[
                { id: 'phone', label: 'Telephone', icon: Phone },
                { id: 'video', label: 'Visioconference', icon: Video },
                { id: 'in_person', label: 'En personne', icon: MapPin },
              ].map(type => {
                const Icon = type.icon;
                return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setInterviewType(type.id)}
                  className={`p-3 rounded-lg transition-all border ${
                    interviewType === type.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.5} className={interviewType === type.id ? 'text-primary-600 mx-auto mb-1.5' : 'text-gray-500 mx-auto mb-1.5'} />
                  <Text variant="small" className={interviewType === type.id ? 'text-primary-600' : 'text-gray-600'}>{type.label}</Text>
                </button>
              )})}
            </Grid>
          </Stack>

          <Grid columns={2} gap={4}>
            <Stack gap={1}>
              <Small muted>Date</Small>
              <select
                required
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                <option value="">Selectionner une date</option>
                {availableDates.map(date => (
                  <option key={date.toISOString()} value={date.toISOString().split('T')[0]}>
                    {date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </option>
                ))}
              </select>
            </Stack>

            <Stack gap={1}>
              <Small muted>Heure</Small>
              <select
                required
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                <option value="">Selectionner un creneau</option>
                {timeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </Stack>
          </Grid>

          <Stack gap={1}>
            <Small muted>Interviewer</Small>
            <input
              type="text"
              required
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Nom de l'interviewer"
            />
          </Stack>

          {interviewType === 'in_person' && (
            <Stack gap={1}>
              <Small muted>Lieu</Small>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="Salle, bureau, adresse..."
              />
            </Stack>
          )}

          <ActionBar className="pt-3">
            <Button type="submit" variant="primary-solid" className="flex-1">
              Planifier l'entretien
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

export default InterviewScheduler;
