import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, MapPin, Video, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { apiUrl } from '../config/api';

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
        setError('Erreur lors du chargement des créneaux');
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
      // Récupérer les créneaux booked OU completed pour ce candidat
      const response = await fetch(apiUrl(`api/interview-slots?candidateEmail=${candidateEmail}&type=motivation`), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success && data.slots.length > 0) {
        // Prendre le premier créneau booked ou completed
        const mySlot = data.slots.find(s => s.status === 'booked' || s.status === 'completed');
        if (mySlot) {
          console.log('📅 My booking found:', mySlot);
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
        await fetchAvailableSlots(); // Rafraîchir la liste

        if (onBooked) {
          onBooked(data.slot);
        }
      } else {
        setError(data.error || 'Erreur lors de la réservation');
      }
    } catch (err) {
      console.error('Error booking slot:', err);
      setError('Erreur de connexion');
    } finally {
      setBooking(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!myBooking || !window.confirm('Êtes-vous sûr de vouloir annuler ce créneau ?')) {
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Si le candidat a déjà un créneau réservé
  if (myBooking) {
    // Vérifier si l'entretien a été effectué (status completed ou notes présentes)
    const interviewCompleted = myBooking.status === 'completed' || myBooking.interviewNotes;
    const interviewPassed = myBooking.date && new Date(myBooking.date) < new Date();

    // Si l'entretien est terminé, afficher le statut de la décision
    if (interviewCompleted || interviewPassed) {
      const decision = myBooking.interviewNotes?.decision;

      return (
        <div className="space-y-6">
          <div className={`border rounded-2xl p-6 ${
            decision === 'accepted' ? 'bg-emerald-50 border-emerald-200' :
            decision === 'rejected' ? 'bg-red-50 border-red-200' :
            'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                {decision === 'accepted' ? (
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                ) : decision === 'rejected' ? (
                  <XCircle className="w-6 h-6 text-red-600" />
                ) : (
                  <Clock className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <div className="flex-1">
                <h3 className={`text-lg font-semibold mb-2 ${
                  decision === 'accepted' ? 'text-emerald-900' :
                  decision === 'rejected' ? 'text-red-900' :
                  'text-blue-900'
                }`}>
                  {decision === 'accepted' ? 'Félicitations ! Vous êtes accepté(e)' :
                   decision === 'rejected' ? 'Décision défavorable' :
                   'Entretien effectué - En attente de décision'}
                </h3>
                <p className={`text-sm mb-4 ${
                  decision === 'accepted' ? 'text-emerald-800' :
                  decision === 'rejected' ? 'text-red-800' :
                  'text-blue-800'
                }`}>
                  {decision === 'accepted' ? 'Votre candidature a été retenue. Vous recevrez prochainement un email avec les prochaines étapes.' :
                   decision === 'rejected' ? 'Malheureusement, votre candidature n\'a pas été retenue pour cette session. Nous vous encourageons à retenter votre chance lors d\'une prochaine session.' :
                   'Votre entretien de motivation a bien eu lieu. Notre équipe étudie actuellement votre dossier et vous communiquera sa décision dans les meilleurs délais.'}
                </p>

                <div className="space-y-2 text-sm">
                  <div className={`flex items-center gap-2 ${
                    decision === 'accepted' ? 'text-emerald-700' :
                    decision === 'rejected' ? 'text-red-700' :
                    'text-blue-700'
                  }`}>
                    <Calendar className="w-4 h-4" />
                    <span>Entretien du {formatDate(myBooking.date)}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${
                    decision === 'accepted' ? 'text-emerald-700' :
                    decision === 'rejected' ? 'text-red-700' :
                    'text-blue-700'
                  }`}>
                    <Clock className="w-4 h-4" />
                    <span>{formatTime(myBooking.startTime)} - {formatTime(myBooking.endTime)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Sinon, afficher le créneau réservé (entretien à venir)
    return (
      <div className="space-y-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-emerald-900 mb-4">
                Créneau d'entretien réservé
              </h3>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-emerald-800">
                  <Calendar className="w-5 h-5" />
                  <span className="font-medium">{formatDate(myBooking.date)}</span>
                </div>

                <div className="flex items-center gap-3 text-emerald-800">
                  <Clock className="w-5 h-5" />
                  <span>{formatTime(myBooking.startTime)} - {formatTime(myBooking.endTime)}</span>
                </div>

                <div className="flex items-center gap-3 text-emerald-800">
                  <User className="w-5 h-5" />
                  <span>{myBooking.interviewer}</span>
                </div>

                {myBooking.location && (
                  <div className="flex items-center gap-3 text-emerald-800">
                    <MapPin className="w-5 h-5" />
                    <span>{myBooking.location}</span>
                  </div>
                )}

                {myBooking.meetingLink && (
                  <div className="flex items-center gap-3 text-emerald-800">
                    <Video className="w-5 h-5" />
                    <a
                      href={myBooking.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700 underline"
                    >
                      Lien de visioconférence
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-emerald-200">
                <button
                  onClick={handleCancelBooking}
                  disabled={booking}
                  className="text-sm text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                >
                  {booking ? 'Annulation...' : 'Annuler ce créneau'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Afficher les créneaux disponibles
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Choisissez un créneau pour votre entretien de motivation
        </h3>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-emerald-800">Créneau réservé avec succès !</p>
          </div>
        )}

        {Object.keys(slotsByDate).length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Aucun créneau disponible pour le moment</p>
            <p className="text-sm text-gray-500 mt-2">
              Les créneaux seront bientôt publiés. Revenez plus tard.
            </p>
          </div>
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
                      className="text-left p-4 border-2 border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Clock className="w-5 h-5 text-gray-600" />
                          <div>
                            <p className="font-medium text-gray-900">
                              {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {slot.interviewer}
                            </p>
                          </div>
                        </div>
                        <div className="text-primary-600">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de confirmation */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Confirmer la réservation
            </h3>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-gray-700">
                <Calendar className="w-5 h-5" />
                <span>{formatDate(selectedSlot.date)}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-700">
                <Clock className="w-5 h-5" />
                <span>{formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-700">
                <User className="w-5 h-5" />
                <span>{selectedSlot.interviewer}</span>
              </div>

              {selectedSlot.location && (
                <div className="flex items-center gap-3 text-gray-700">
                  <MapPin className="w-5 h-5" />
                  <span>{selectedSlot.location}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedSlot(null)}
                disabled={booking}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={() => handleBookSlot(selectedSlot._id)}
                disabled={booking}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50"
              >
                {booking ? 'Réservation...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
