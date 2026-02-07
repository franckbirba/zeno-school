import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, MapPin, Video, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
import { Card, CardTitle, Button, Alert, EmptyState, LoadingSpinner } from '../../../../components/ui';
import { apiUrl } from '../../../../config/api';

export default function InterviewSlotBooking({ candidateEmail, token, onBooked, onBookingStatusChange }) {
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState([]);
  const [slotsByDate, setSlotsByDate] = useState({});
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [myBooking, setMyBooking] = useState(null);

  useEffect(() => {
    fetchAvailableSlots();
    fetchMyBooking();
  }, []);

  // Notify parent when booking status changes
  useEffect(() => {
    if (onBookingStatusChange) {
      onBookingStatusChange(myBooking);
    }
  }, [myBooking, onBookingStatusChange]);

  const fetchAvailableSlots = async () => {
    try {
      setLoading(true);
      const response = await fetch(apiUrl('api/interview-slots/available?type=motivation'), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setSlots(data.slots);
        setSlotsByDate(data.slotsByDate);
      } else {
        setError('Erreur lors du chargement des creneaux');
      }
    } catch (err) {
      console.error('Error fetching slots:', err);
      setError('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBooking = async () => {
    try {
      // Recuperer les creneaux booked OU completed pour ce candidat
      const response = await fetch(apiUrl(`api/interview-slots?candidateEmail=${candidateEmail}&type=motivation`), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success && data.slots.length > 0) {
        // Prendre le premier creneau booked ou completed
        const mySlot = data.slots.find(s => s.status === 'booked' || s.status === 'completed');
        if (mySlot) {
          setMyBooking(mySlot);
        }
      }
    } catch (err) {
      console.error('Error fetching my booking:', err);
    }
  };

  const handleBookSlot = async (slotId) => {
    try {
      setBooking(true);
      setError(null);

      const response = await fetch(apiUrl(`api/interview-slots/${slotId}/book`), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ candidateEmail }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setMyBooking(data.slot);
        setSelectedSlot(null);
        await fetchAvailableSlots(); // Rafraichir la liste

        if (onBooked) {
          onBooked(data.slot);
        }
      } else {
        setError(data.error || 'Erreur lors de la reservation');
      }
    } catch (err) {
      console.error('Error booking slot:', err);
      setError('Erreur de connexion');
    } finally {
      setBooking(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!myBooking || !window.confirm('Etes-vous sur de vouloir annuler ce creneau ?')) {
      return;
    }

    try {
      setBooking(true);
      setError(null);

      const response = await fetch(apiUrl(`api/interview-slots/${myBooking._id}/cancel`), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ candidateEmail }),
      });

      const data = await response.json();

      if (data.success) {
        setMyBooking(null);
        setSuccess(true);
        await fetchAvailableSlots();
      } else {
        setError(data.error || 'Erreur lors de l\'annulation');
      }
    } catch (err) {
      console.error('Error canceling booking:', err);
      setError('Erreur de connexion');
    } finally {
      setBooking(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timeString) => {
    return timeString;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  // Si le candidat a deja un creneau reserve
  if (myBooking) {
    // Verifier si l'entretien a ete effectue (status completed ou notes presentes)
    const interviewCompleted = myBooking.status === 'completed' || myBooking.interviewNotes;
    const interviewPassed = myBooking.date && new Date(myBooking.date) < new Date();

    // Si l'entretien est termine, afficher le statut de la decision
    if (interviewCompleted || interviewPassed) {
      const decision = myBooking.interviewNotes?.decision;

      return (
        <div className="space-y-6">
          <Card className={
            decision === 'accepted' ? 'bg-emerald-500/10' :
            decision === 'rejected' ? 'bg-red-500/10' :
            'bg-primary-500/10'
          }>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                {decision === 'accepted' ? (
                  <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600" />
                ) : decision === 'rejected' ? (
                  <XCircle size={20} strokeWidth={1.75} className="text-red-600" />
                ) : (
                  <Clock size={20} strokeWidth={1.75} className="text-primary-600" />
                )}
              </div>
              <div className="flex-1">
                <h3 className={`text-lg font-semibold mb-2 ${
                  decision === 'accepted' ? 'text-emerald-600' :
                  decision === 'rejected' ? 'text-red-600' :
                  'text-primary-600'
                }`}>
                  {decision === 'accepted' ? 'Felicitations ! Vous etes accepte(e)' :
                   decision === 'rejected' ? 'Decision defavorable' :
                   'Entretien effectue - En attente de decision'}
                </h3>
                <p className={`text-sm mb-4 ${
                  decision === 'accepted' ? 'text-emerald-600' :
                  decision === 'rejected' ? 'text-red-600' :
                  'text-primary-600'
                }`}>
                  {decision === 'accepted' ? 'Votre candidature a ete retenue. Vous recevrez prochainement un email avec les prochaines etapes.' :
                   decision === 'rejected' ? 'Malheureusement, votre candidature n\'a pas ete retenue pour cette session. Nous vous encourageons a retenter votre chance lors d\'une prochaine session.' :
                   'Votre entretien de motivation a bien eu lieu. Notre equipe etudie actuellement votre dossier et vous communiquera sa decision dans les meilleurs delais.'}
                </p>

                <div className="space-y-2 text-sm">
                  <div className={`flex items-center gap-2 ${
                    decision === 'accepted' ? 'text-emerald-600' :
                    decision === 'rejected' ? 'text-red-600' :
                    'text-primary-600'
                  }`}>
                    <Calendar size={16} strokeWidth={1.75} />
                    <span>Entretien du {formatDate(myBooking.date)}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${
                    decision === 'accepted' ? 'text-emerald-600' :
                    decision === 'rejected' ? 'text-red-600' :
                    'text-primary-600'
                  }`}>
                    <Clock size={16} strokeWidth={1.75} />
                    <span>{formatTime(myBooking.startTime)} - {formatTime(myBooking.endTime)}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      );
    }

    // Sinon, afficher le creneau reserve (entretien a venir)
    return (
      <div className="space-y-6">
        <Card className="bg-emerald-500/10">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Creneau d'entretien reserve
              </h3>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-900">
                  <Calendar size={18} strokeWidth={1.75} className="text-emerald-600" />
                  <span className="font-medium">{formatDate(myBooking.date)}</span>
                </div>

                <div className="flex items-center gap-3 text-gray-900">
                  <Clock size={18} strokeWidth={1.75} className="text-emerald-600" />
                  <span>{formatTime(myBooking.startTime)} - {formatTime(myBooking.endTime)}</span>
                </div>

                <div className="flex items-center gap-3 text-gray-900">
                  <User size={18} strokeWidth={1.75} className="text-emerald-600" />
                  <span>{myBooking.interviewer}</span>
                </div>

                {myBooking.location && (
                  <div className="flex items-center gap-3 text-gray-900">
                    <MapPin size={18} strokeWidth={1.75} className="text-emerald-600" />
                    <span>{myBooking.location}</span>
                  </div>
                )}

                {myBooking.meetingLink && (
                  <div className="flex items-center gap-3 text-gray-900">
                    <Video size={18} strokeWidth={1.75} className="text-emerald-600" />
                    <a
                      href={myBooking.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700 underline"
                    >
                      Lien de visioconference
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-emerald-500/20">
                <Button
                  variant="danger-ghost"
                  size="sm"
                  onClick={handleCancelBooking}
                  disabled={booking}
                  loading={booking}
                >
                  Annuler ce creneau
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Afficher les creneaux disponibles
  return (
    <div className="space-y-6">
      <Card>
        <CardTitle className="mb-4">
          Choisissez un creneau pour votre entretien de motivation
        </CardTitle>

        {error && (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" className="mb-4">
            Creneau reserve avec succes !
          </Alert>
        )}

        {Object.keys(slotsByDate).length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Aucun creneau disponible"
            description="Les creneaux seront bientot publies. Revenez plus tard."
          />
        ) : (
          <div className="space-y-6">
            {Object.entries(slotsByDate).map(([date, dateSlots]) => (
              <div key={date}>
                <h4 className="font-medium text-gray-900 mb-3">
                  {formatDate(date)}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dateSlots.map((slot) => (
                    <button
                      key={slot._id}
                      onClick={() => setSelectedSlot(slot)}
                      className="text-left p-4 bg-white rounded-xl hover:bg-gray-100 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Clock size={18} strokeWidth={1.75} className="text-gray-500" />
                          <div>
                            <p className="font-medium text-gray-900">
                              {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                              {slot.interviewer}
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={18} strokeWidth={1.75} className="text-primary-600" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal de confirmation */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full bg-white">
            <CardTitle className="mb-4">
              Confirmer la reservation
            </CardTitle>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-gray-900">
                <Calendar size={18} strokeWidth={1.75} className="text-gray-500" />
                <span>{formatDate(selectedSlot.date)}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-900">
                <Clock size={18} strokeWidth={1.75} className="text-gray-500" />
                <span>{formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-900">
                <User size={18} strokeWidth={1.75} className="text-gray-500" />
                <span>{selectedSlot.interviewer}</span>
              </div>

              {selectedSlot.location && (
                <div className="flex items-center gap-3 text-gray-900">
                  <MapPin size={18} strokeWidth={1.75} className="text-gray-500" />
                  <span>{selectedSlot.location}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => setSelectedSlot(null)}
                disabled={booking}
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                variant="primary"
                onClick={() => handleBookSlot(selectedSlot._id)}
                disabled={booking}
                loading={booking}
                className="flex-1"
              >
                Confirmer
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
