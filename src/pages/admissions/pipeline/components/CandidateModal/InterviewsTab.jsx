import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../../store/authStore';
import { useAdmissionsStore } from '../../../../../store/admissionsStore';
import { apiUrl } from '../../../../../config/api';
import SessionInvitationModal from '../../../interviews/components/SessionInvitationModal';
import {
  LoadingSpinner,
  Stack,
  Flex,
  Inline,
  ActionBar,
  Button,
  IconButton,
  Badge,
  Avatar,
  EmptyState,
  Text,
  Small,
  Strong,
  Label,
  Card,
} from '../../../../../components/ui';
import {
  Calendar,
  CheckCircle,
  XCircle,
  X,
  FileText,
} from 'lucide-react';

function InterviewsTab({ candidate, onSchedule, onRefresh }) {
  const { token } = useAuthStore();
  const { interviews } = useAdmissionsStore();
  const candidateInterviews = interviews.filter(i => i.candidateId === candidate.id);
  const [interviewSlots, setInterviewSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [editingNotes, setEditingNotes] = useState(null); // ID du slot en cours d'edition
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [sessionInfo, setSessionInfo] = useState(null); // Info de la session d'invitation
  const [notification, setNotification] = useState(null); // { type: 'success' | 'error', message: '' }
  const [notesForm, setNotesForm] = useState({
    motivation: { comments: '', score: '' },
    presentation: { comments: '', score: '' },
    softSkills: { comments: '', score: '' },
    decision: '',
    comments: ''
  });

  // Auto-hide notification after 3 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Fetch candidate's interview slots
  useEffect(() => {
    const fetchInterviewSlots = async () => {
      if (!candidate._id && !candidate.id) return;

      try {
        setLoadingSlots(true);
        const candidateIdParam = candidate._id || candidate.id;
        const response = await fetch(apiUrl(`api/interview-slots?candidateId=${candidateIdParam}`), {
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

    if (token) {
      fetchInterviewSlots();
    }
  }, [candidate, token]);

  // Fetch session info if candidate was invited
  useEffect(() => {
    const fetchSessionInfo = async () => {
      if (!candidate.interviewSessionId || !token) return;

      try {
        const response = await fetch(apiUrl(`api/interview-sessions/${candidate.interviewSessionId}`), {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.success) {
          setSessionInfo(data.session);
        }
      } catch (error) {
        console.error('Error fetching session info:', error);
      }
    };

    fetchSessionInfo();
  }, [candidate.interviewSessionId, token]);

  const handleSaveNotes = async (slotId) => {
    try {
      const response = await fetch(apiUrl(`api/interview-slots/${slotId}`), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interviewNotes: notesForm,
          status: 'completed'
        }),
      });

      const data = await response.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Notes enregistrees avec succes' });
        setEditingNotes(null);
        // Refresh slots
        const refreshResponse = await fetch(apiUrl(`api/interview-slots?candidateId=${candidate._id || candidate.id}`), {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const refreshData = await refreshResponse.json();
        console.log('Refreshed slots:', refreshData.slots);
        if (refreshData.success) {
          setInterviewSlots(refreshData.slots);
        }
        // Also trigger parent refresh if available
        if (onRefresh) {
          onRefresh();
        }
      } else {
        setNotification({ type: 'error', message: `Erreur: ${data.error}` });
      }
    } catch (error) {
      console.error('Error saving notes:', error);
      setNotification({ type: 'error', message: 'Erreur lors de l\'enregistrement des notes' });
    }
  };

  const startEditing = (slot) => {
    setEditingNotes(slot._id);
    const notes = slot.interviewNotes || {};
    setNotesForm({
      motivation: notes.motivation || { comments: '', score: '' },
      presentation: notes.presentation || { comments: '', score: '' },
      softSkills: notes.softSkills || { comments: '', score: '' },
      decision: notes.decision || '',
      comments: notes.comments || ''
    });
  };

  return (
    <Stack gap={6}>
      {/* Toast Notification */}
      {notification && (
        <Card className={`fixed top-20 right-6 z-50 animate-slide-in-right ${
          notification.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-red-50 border-red-200 text-red-800'
        } border rounded-md shadow-lg p-4 max-w-md`}>
          <Flex gap={3} align="start">
            <div className="flex-shrink-0 mt-0.5">
              {notification.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
            </div>
            <Text variant="value" className="flex-1">{notification.message}</Text>
            <IconButton
              icon={X}
              variant="ghost"
              size="sm"
              onClick={() => setNotification(null)}
            />
          </Flex>
        </Card>
      )}

      {/* Creneaux d'entretien reserves */}
      {loadingSlots ? (
        <Stack gap={2} className="text-center py-8">
          <LoadingSpinner className="mx-auto" />
          <Text variant="body" muted>Chargement...</Text>
        </Stack>
      ) : interviewSlots.length > 0 ? (
        <Stack gap={4}>
          {interviewSlots.map(slot => {
            console.log('Slot:', slot._id, 'has interviewNotes:', slot.interviewNotes);
            return (
            <Card key={slot._id} bordered className="bg-white rounded-lg p-4">
              <Flex justify="between" align="center" className="mb-3">
                <Stack gap={1}>
                  <Strong>{slot.title}</Strong>
                  <Text variant="body" muted as="p">
                    {new Date(slot.date).toLocaleDateString('fr-FR')} a {slot.startTime} - {slot.endTime}
                  </Text>
                  <Small muted>{slot.location}</Small>
                </Stack>
                <Badge variant={
                  slot.status === 'booked' ? 'info' :
                  slot.status === 'completed' ? 'success' :
                  'default'
                }>
                  {slot.status === 'booked' ? 'Planifie' :
                   slot.status === 'completed' ? 'Effectue' : slot.status}
                </Badge>
              </Flex>

              {/* Formulaire de saisie des notes */}
              {editingNotes === slot._id ? (
                <Card className="bg-gray-50 rounded-lg p-4">
                  <Stack gap={3}>
                    <Strong>Saisie des notes d'entretien</Strong>

                    {/* Motivation / 7 */}
                    <Stack gap={2} className="border-l-4 border-indigo-500 pl-3">
                      <Label>Motivation <Strong className="text-indigo-600">/7</Strong></Label>
                      <Inline gap={2}>
                        <input
                          type="number"
                          min="0"
                          max="7"
                          step="0.5"
                          value={notesForm.motivation.score}
                          onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, score: e.target.value}})}
                          className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          placeholder="0"
                        />
                        <Text variant="small" muted className="flex items-center">/ 7</Text>
                      </Inline>
                      <textarea
                        value={notesForm.motivation.comments}
                        onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, comments: e.target.value}})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        rows={2}
                        placeholder="Commentaires sur la motivation du candidat..."
                      />
                    </Stack>

                    {/* Presentation / 3 */}
                    <Stack gap={2} className="border-l-4 border-emerald-500 pl-3">
                      <Label>Presentation <Strong className="text-emerald-600">/3</Strong></Label>
                      <Inline gap={2}>
                        <input
                          type="number"
                          min="0"
                          max="3"
                          step="0.5"
                          value={notesForm.presentation.score}
                          onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, score: e.target.value}})}
                          className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                          placeholder="0"
                        />
                        <Text variant="small" muted className="flex items-center">/ 3</Text>
                      </Inline>
                      <textarea
                        value={notesForm.presentation.comments}
                        onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, comments: e.target.value}})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                        rows={2}
                        placeholder="Commentaires sur la presentation..."
                      />
                    </Stack>

                    {/* Soft Skills / 10 */}
                    <Stack gap={2} className="border-l-4 border-violet-500 pl-3">
                      <Label>Soft Skills <Strong className="text-violet-600">/10</Strong></Label>
                      <Inline gap={2}>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          step="0.5"
                          value={notesForm.softSkills.score}
                          onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, score: e.target.value}})}
                          className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                          placeholder="0"
                        />
                        <Text variant="small" muted className="flex items-center">/ 10</Text>
                      </Inline>
                      <textarea
                        value={notesForm.softSkills.comments}
                        onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, comments: e.target.value}})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                        rows={2}
                        placeholder="Communication, esprit d'equipe, adaptabilite..."
                      />
                    </Stack>

                    {/* Score total */}
                    <Card bordered className="bg-white rounded-lg p-3">
                      <Text variant="value" muted>Score total</Text>
                      <Text variant="stat">
                        {(parseFloat(notesForm.motivation.score || 0) + parseFloat(notesForm.presentation.score || 0) + parseFloat(notesForm.softSkills.score || 0)).toFixed(1)} <Text variant="body" muted as="span" className="text-lg">/ 20</Text>
                      </Text>
                    </Card>

                    <Stack gap={1}>
                      <Label>Decision</Label>
                    <select
                      value={notesForm.decision}
                      onChange={(e) => setNotesForm({...notesForm, decision: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Selectionner...</option>
                      <option value="accepted">Accepte</option>
                      <option value="rejected">Refuse</option>
                      <option value="pending">En attente</option>
                    </select>
                    </Stack>

                    <Stack gap={1}>
                      <Label>Commentaires</Label>
                      <textarea
                        value={notesForm.comments}
                        onChange={(e) => setNotesForm({...notesForm, comments: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                        placeholder="Remarques supplementaires..."
                      />
                    </Stack>

                    <ActionBar className="pt-2">
                      <Button
                        variant="primary-solid"
                        onClick={() => handleSaveNotes(slot._id)}
                        className="flex-1"
                      >
                        Enregistrer
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setEditingNotes(null)}
                      >
                        Annuler
                      </Button>
                    </ActionBar>
                  </Stack>
                </Card>
              ) : slot.interviewNotes ? (
                <Card className="bg-gray-50 rounded-lg p-4">
                  <Stack gap={3}>
                    <Flex justify="between" align="center">
                      <Strong>Notes d'entretien</Strong>
                      {/* Score total */}
                      {(slot.interviewNotes.motivation?.score || slot.interviewNotes.presentation?.score || slot.interviewNotes.softSkills?.score) && (
                        <Card bordered className="bg-white px-3 py-1 rounded-lg">
                          <Strong className="text-lg">
                            {(parseFloat(slot.interviewNotes.motivation?.score || 0) + parseFloat(slot.interviewNotes.presentation?.score || 0) + parseFloat(slot.interviewNotes.softSkills?.score || 0)).toFixed(1)}
                          </Strong>
                          <Small muted> /20</Small>
                        </Card>
                      )}
                    </Flex>

                    {slot.interviewNotes.motivation && (slot.interviewNotes.motivation.score || slot.interviewNotes.motivation.comments) && (
                      <Stack gap={1} className="border-l-4 border-indigo-500 pl-3">
                        <Small className="font-medium">Motivation {slot.interviewNotes.motivation.score && <Strong className="text-indigo-600">({slot.interviewNotes.motivation.score}/7)</Strong>}</Small>
                        {slot.interviewNotes.motivation.comments && <Text variant="body" as="p">{slot.interviewNotes.motivation.comments}</Text>}
                      </Stack>
                    )}

                    {slot.interviewNotes.presentation && (slot.interviewNotes.presentation.score || slot.interviewNotes.presentation.comments) && (
                      <Stack gap={1} className="border-l-4 border-emerald-500 pl-3">
                        <Small className="font-medium">Presentation {slot.interviewNotes.presentation.score && <Strong className="text-emerald-600">({slot.interviewNotes.presentation.score}/3)</Strong>}</Small>
                        {slot.interviewNotes.presentation.comments && <Text variant="body" as="p">{slot.interviewNotes.presentation.comments}</Text>}
                      </Stack>
                    )}

                    {slot.interviewNotes.softSkills && (slot.interviewNotes.softSkills.score || slot.interviewNotes.softSkills.comments) && (
                      <Stack gap={1} className="border-l-4 border-violet-500 pl-3">
                        <Small className="font-medium">Soft Skills {slot.interviewNotes.softSkills.score && <Strong className="text-violet-600">({slot.interviewNotes.softSkills.score}/10)</Strong>}</Small>
                        {slot.interviewNotes.softSkills.comments && <Text variant="body" as="p">{slot.interviewNotes.softSkills.comments}</Text>}
                      </Stack>
                    )}

                    {slot.interviewNotes.decision && (
                      <Stack gap={1}>
                        <Small className="font-medium">Decision</Small>
                        <Badge variant={
                          slot.interviewNotes.decision === 'accepted' ? 'success' :
                          slot.interviewNotes.decision === 'rejected' ? 'error' :
                          'warning'
                        }>
                          {slot.interviewNotes.decision === 'accepted' ? 'Accepte' :
                           slot.interviewNotes.decision === 'rejected' ? 'Refuse' : 'En attente'}
                        </Badge>
                      </Stack>
                    )}

                    {slot.interviewNotes.comments && (
                      <Stack gap={1}>
                        <Small className="font-medium">Commentaires generaux</Small>
                        <Text variant="body">{slot.interviewNotes.comments}</Text>
                      </Stack>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEditing(slot)}
                      className="mt-2"
                    >
                      Modifier les notes
                    </Button>
                  </Stack>
                </Card>
              ) : (
                <Button
                  variant="secondary"
                  icon={FileText}
                  onClick={() => startEditing(slot)}
                  className="w-full mt-2"
                >
                  Saisir les notes d'entretien
                </Button>
              )}
            </Card>
            );
          })}
        </Stack>
      ) : candidate.interviewInvitedAt ? (
        <Stack gap={4}>
          {/* Invitation envoyee */}
          <Card className="bg-emerald-50 border border-emerald-200 rounded-md p-4">
            <Flex gap={3} align="center">
              <Avatar icon={Calendar} className="bg-emerald-100 text-emerald-600" />
              <Stack gap={1} className="flex-1">
                <Strong>Invitation envoyee</Strong>
                <Text variant="body" muted as="p">
                  Invitation envoyee le {new Date(candidate.interviewInvitedAt).toLocaleDateString('fr-FR')}
                  {candidate.interviewInvitedBy && ` par ${candidate.interviewInvitedBy}`}
                </Text>
                {sessionInfo && (
                  <Text variant="value" className="text-indigo-700" as="p">
                    Session : {sessionInfo.title}
                  </Text>
                )}
                <Small muted>
                  Le candidat peut maintenant reserver un creneau d'entretien
                </Small>
              </Stack>
            </Flex>
          </Card>

          {/* Renvoyer invitation */}
          <Button
            variant="secondary"
            icon={Calendar}
            onClick={() => setShowInviteModal(true)}
            className="w-full"
          >
            Renvoyer l'invitation
          </Button>
        </Stack>
      ) : (
        <Stack gap={4}>
          <EmptyState
            icon={Calendar}
            title="Aucun entretien planifie"
            description=""
          />

          {/* Bouton invitation a entretien */}
          <Card className="bg-indigo-50 border border-indigo-200 rounded-md p-4">
            <Flex justify="between" align="center">
              <Stack gap={1}>
                <Strong>Inviter a un entretien</Strong>
                <Text variant="body" muted as="p">
                  Invitez le candidat a reserver un creneau d'entretien
                </Text>
              </Stack>
              <Button
                variant="primary-solid"
                icon={Calendar}
                onClick={() => setShowInviteModal(true)}
              >
                Inviter a un entretien
              </Button>
            </Flex>
          </Card>
        </Stack>
      )}

      {/* Modal d'invitation */}
      {showInviteModal && (
        <SessionInvitationModal
          candidates={[candidate]}
          onClose={() => setShowInviteModal(false)}
          onSuccess={async () => {
            setShowInviteModal(false);
            // Refresh the candidate data to get updated interviewInvitedAt
            if (onRefresh) {
              await onRefresh();
            }
          }}
        />
      )}
    </Stack>
  );
}

export default InterviewsTab;
