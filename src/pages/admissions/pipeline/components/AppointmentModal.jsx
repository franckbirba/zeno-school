import { useState } from 'react';
import {
  Mail,
  Calendar,
} from 'lucide-react';
import {
  Modal,
  Stack,
  Grid,
  Flex,
  Card,
  Label,
  Text,
  Strong,
  ActionBar,
  Button,
} from '../../../../components/ui';

// Modal de gestion des rendez-vous
function AppointmentModal({ appointment, candidate, onClose, onSave }) {
  const [formData, setFormData] = useState({
    date: appointment?.date || '',
    time: appointment?.time || '',
    type: appointment?.type || 'interview', // interview, test, visit, other
    location: appointment?.location || 'Campus Epitech Africa',
    notes: appointment?.notes || '',
    status: appointment?.status || 'scheduled', // scheduled, confirmed, attended, no_show, cancelled
    attendanceNotes: appointment?.attendanceNotes || '',
    outcome: appointment?.outcome || '', // positive, neutral, negative
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...appointment,
      ...formData,
      candidateId: candidate?.id,
      candidateName: `${candidate?.firstName || ''} ${candidate?.lastName || ''}`.trim(),
      candidateEmail: candidate?.email,
    });
    onClose();
  };

  const sendEmailConfirmation = () => {
    const subject = `Confirmation RDV - Admission Epitech Africa`;
    const body = `Bonjour ${candidate?.firstName || 'Candidat'},

Votre rendez-vous d'admission est confirme :

Date : ${formData.date ? new Date(formData.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '[Date]'}
Heure : ${formData.time || '[Heure]'}
Lieu : ${formData.location}
Type : ${formData.type === 'interview' ? 'Entretien' : formData.type === 'test' ? 'Test' : formData.type === 'visit' ? 'Visite' : 'Autre'}

Merci de confirmer votre presence en repondant a cet email.

A bientot !
L'equipe Epitech Africa`;

    window.location.href = `mailto:${candidate?.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const generateCalendarInvite = () => {
    // Generer un fichier .ics pour Google Calendar / Outlook
    const startDateTime = `${formData.date}T${formData.time}:00`;
    const endDateTime = new Date(new Date(startDateTime).getTime() + 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const startFormatted = new Date(startDateTime).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Epitech Africa//Admissions//FR
BEGIN:VEVENT
UID:${Date.now()}@epitech.ci
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${startFormatted}
DTEND:${endDateTime}
SUMMARY:RDV Admission Epitech - ${candidate?.firstName} ${candidate?.lastName}
DESCRIPTION:Type: ${formData.type}\\nNotes: ${formData.notes}
LOCATION:${formData.location}
STATUS:CONFIRMED
SEQUENCE:0
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `rdv-${candidate?.lastName}-${formData.date}.ics`;
    link.click();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      title={appointment ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'}
      subtitle={candidate ? `${candidate.firstName} ${candidate.lastName} - ${candidate.email}` : undefined}
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6} className="overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Date et Heure */}
          <Grid columns={2} gap={4}>
            <Stack gap={2}>
              <Label>Date <span className="text-red-500">*</span></Label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </Stack>
            <Stack gap={2}>
              <Label>Heure <span className="text-red-500">*</span></Label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </Stack>
          </Grid>

          {/* Type et Lieu */}
          <Grid columns={2} gap={4}>
            <Stack gap={2}>
              <Label>Type de RDV <span className="text-red-500">*</span></Label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="interview">Entretien</option>
                <option value="test">Test technique</option>
                <option value="visit">Visite campus</option>
                <option value="other">Autre</option>
              </select>
            </Stack>
            <Stack gap={2}>
              <Label>Lieu</Label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Campus Epitech Africa"
              />
            </Stack>
          </Grid>

          {/* Statut */}
          <Stack gap={2}>
            <Label>Statut</Label>
            <Grid columns={3} gap={2}>
              {[
                { value: 'scheduled', label: 'Programme', color: 'bg-blue-100 text-blue-700' },
                { value: 'confirmed', label: 'Confirme', color: 'bg-green-100 text-green-700' },
                { value: 'attended', label: 'Effectue', color: 'bg-emerald-100 text-emerald-700' },
                { value: 'no_show', label: 'Absent', color: 'bg-red-100 text-red-700' },
                { value: 'cancelled', label: 'Annule', color: 'bg-gray-100 text-gray-700' },
                { value: 'rescheduled', label: 'Reporte', color: 'bg-amber-100 text-amber-700' },
              ].map((status) => (
                <button
                  key={status.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, status: status.value })}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.status === status.value
                      ? status.color + ' ring-2 ring-offset-2 ring-indigo-500'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </Grid>
          </Stack>

          {/* Notes RDV */}
          <Stack gap={2}>
            <Label>Notes / Instructions</Label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              rows="3"
              placeholder="Documents a apporter, preparation, etc."
            />
          </Stack>

          {/* Section post-RDV (si statut = attended ou no_show) */}
          {(formData.status === 'attended' || formData.status === 'no_show') && (
            <Stack gap={4} className="border-t pt-4">
              <Strong>Compte-rendu du RDV</Strong>

              {formData.status === 'attended' && (
                <Stack gap={2}>
                  <Label>Resultat</Label>
                  <Grid columns={3} gap={2}>
                    {[
                      { value: 'positive', label: 'Positif', color: 'bg-green-100 text-green-700' },
                      { value: 'neutral', label: 'Neutre', color: 'bg-gray-100 text-gray-700' },
                      { value: 'negative', label: 'Negatif', color: 'bg-red-100 text-red-700' },
                    ].map((outcome) => (
                      <button
                        key={outcome.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, outcome: outcome.value })}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          formData.outcome === outcome.value
                            ? outcome.color + ' ring-2 ring-offset-2 ring-indigo-500'
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {outcome.label}
                      </button>
                    ))}
                  </Grid>
                </Stack>
              )}

              <Stack gap={2}>
                <Label>Notes du RDV</Label>
                <textarea
                  value={formData.attendanceNotes}
                  onChange={(e) => setFormData({ ...formData, attendanceNotes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  rows="4"
                  placeholder="Comment s'est passe le rendez-vous ? Points discutes, prochaines etapes..."
                />
              </Stack>
            </Stack>
          )}

          {/* Actions email/calendrier */}
          {formData.date && formData.time && candidate?.email && (
            <Card className="bg-indigo-50 p-4">
              <Stack gap={2}>
                <Text variant="value" className="text-indigo-900">Actions rapides</Text>
                <Flex gap={2}>
                  <Button
                    type="button"
                    variant="secondary"
                    icon={Mail}
                    onClick={sendEmailConfirmation}
                    className="flex-1"
                  >
                    Envoyer confirmation email
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    icon={Calendar}
                    onClick={generateCalendarInvite}
                    className="flex-1"
                  >
                    Telecharger invitation (.ics)
                  </Button>
                </Flex>
              </Stack>
            </Card>
          )}
        </Stack>

        {/* Footer avec boutons */}
        <ActionBar className="border-t border-gray-100 pt-4 mt-4" align="right">
          <Button type="button" variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="primary-solid">
            {appointment ? 'Mettre a jour' : 'Creer le rendez-vous'}
          </Button>
        </ActionBar>
      </form>
    </Modal>
  );
}

export default AppointmentModal;
