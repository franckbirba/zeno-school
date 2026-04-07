import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, Video, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { ZenoLogo } from '../../components/ui';
import { apiUrl } from '../../config/api';

// ── Helpers ──

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const formatDateShort = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
};

const groupSlotsByDate = (slots) => {
  const groups = {};
  for (const slot of slots) {
    const dateKey = slot.date?.split('T')[0] || slot.date;
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(slot);
  }
  // Sort dates chronologically
  const sorted = Object.entries(groups).sort(([a], [b]) => new Date(a) - new Date(b));
  return sorted;
};

// ── Page States ──

function LoadingView() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
      <Loader2 size={32} className="animate-spin text-primary-500 mb-4" />
      <p className="text-sm">Chargement des creneaux...</p>
    </div>
  );
}

function ErrorView({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <AlertTriangle size={28} className="text-red-500" />
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Lien invalide</h2>
      <p className="text-sm text-gray-500 max-w-sm">{message}</p>
    </div>
  );
}

function NoSlotsView() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mb-4">
        <Calendar size={28} className="text-amber-500" />
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Tous les creneaux sont reserves</h2>
      <p className="text-sm text-gray-500 max-w-sm">
        Il n'y a plus de creneaux disponibles pour le moment. Veuillez contacter l'organisateur.
      </p>
    </div>
  );
}

function SuccessView({ bookedSlot }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center px-4">
      <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-5">
        <CheckCircle size={32} className="text-emerald-500" />
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Creneau confirme !</h2>
      <p className="text-sm text-gray-500 mb-6 max-w-sm">
        Votre reservation a bien ete enregistree. Vous recevrez un email de confirmation.
      </p>

      <div className="w-full max-w-sm bg-gray-50 rounded-xl p-4 space-y-3 text-left">
        {bookedSlot.date && (
          <div className="flex items-center gap-3 text-sm">
            <Calendar size={16} className="text-gray-400 flex-shrink-0" />
            <span className="text-gray-900 font-medium">{formatDate(bookedSlot.date)}</span>
          </div>
        )}
        {(bookedSlot.startTime || bookedSlot.endTime) && (
          <div className="flex items-center gap-3 text-sm">
            <Clock size={16} className="text-gray-400 flex-shrink-0" />
            <span className="text-gray-900">
              {bookedSlot.startTime}
              {bookedSlot.endTime ? ` - ${bookedSlot.endTime}` : ''}
              {bookedSlot.duration ? ` (${bookedSlot.duration} min)` : ''}
            </span>
          </div>
        )}
        {bookedSlot.location && (
          <div className="flex items-center gap-3 text-sm">
            <MapPin size={16} className="text-gray-400 flex-shrink-0" />
            <span className="text-gray-900">{bookedSlot.location}</span>
          </div>
        )}
        {bookedSlot.meetingLink && (
          <div className="flex items-center gap-3 text-sm">
            <Video size={16} className="text-gray-400 flex-shrink-0" />
            <a
              href={bookedSlot.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 underline truncate"
            >
              Lien de visioconference
            </a>
          </div>
        )}
        {bookedSlot.sessionTitle && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-500">{bookedSlot.sessionTitle}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Slot Selection View ──

function SlotSelectionView({ invitation, slots, onBook }) {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState(null);

  const groupedSlots = useMemo(() => groupSlotsByDate(slots), [slots]);

  const handleConfirm = async () => {
    if (!selectedSlot) return;
    setBooking(true);
    setBookError(null);
    try {
      await onBook(selectedSlot._id);
    } catch (err) {
      setBookError(err.message);
      setBooking(false);
    }
  };

  return (
    <div className="pb-24 sm:pb-6">
      {/* Meeting info header */}
      {(invitation?.meetingType || invitation?.message) && (
        <div className="mb-6">
          {invitation.meetingType && (
            <h2 className="text-base font-semibold text-gray-900 mb-1">
              {invitation.meetingType}
            </h2>
          )}
          {invitation.message && (
            <p className="text-sm text-gray-500">{invitation.message}</p>
          )}
        </div>
      )}

      {/* Error message */}
      {bookError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {bookError}
        </div>
      )}

      {/* Slots grouped by date */}
      <div className="space-y-6">
        {groupedSlots.map(([dateKey, dateSlots]) => (
          <div key={dateKey}>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 capitalize">
              {formatDateShort(dateKey)}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {dateSlots.map((slot) => {
                const isSelected = selectedSlot?._id === slot._id;
                return (
                  <button
                    key={slot._id}
                    onClick={() => {
                      setSelectedSlot(slot);
                      setConfirming(true);
                      setBookError(null);
                    }}
                    className={`
                      w-full text-left p-3 rounded-xl border-2 transition-all
                      ${isSelected
                        ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500/20'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${
                        isSelected ? 'bg-primary-100' : 'bg-gray-100'
                      }`}>
                        <Clock size={16} className={isSelected ? 'text-primary-600' : 'text-gray-500'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>
                          {slot.startTime}{slot.endTime ? ` - ${slot.endTime}` : ''}
                        </p>
                        {(slot.location || slot.duration) && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate">
                            {[
                              slot.duration ? `${slot.duration} min` : null,
                              slot.location,
                            ].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                      {isSelected && (
                        <CheckCircle size={18} className="text-primary-500 flex-shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Confirmation step — fixed at bottom on mobile */}
      {confirming && selectedSlot && (
        <div className="fixed bottom-0 left-0 right-0 sm:static sm:mt-6">
          <div className="bg-white border-t sm:border sm:rounded-xl sm:border-gray-200 p-4 shadow-lg sm:shadow-none">
            <div className="max-w-lg mx-auto">
              <p className="text-sm font-medium text-gray-900 mb-1">
                Confirmer ce creneau ?
              </p>
              <p className="text-xs text-gray-500 mb-3">
                {formatDateShort(selectedSlot.date)} · {selectedSlot.startTime}
                {selectedSlot.endTime ? ` - ${selectedSlot.endTime}` : ''}
                {selectedSlot.location ? ` · ${selectedSlot.location}` : ''}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setConfirming(false);
                    setSelectedSlot(null);
                    setBookError(null);
                  }}
                  disabled={booking}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={booking}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {booking ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Reservation...
                    </>
                  ) : (
                    'Confirmer'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main BookingPage ──

export default function BookingPage() {
  const { token } = useParams();
  const [state, setState] = useState('loading'); // loading | slots | no-slots | success | error
  const [invitation, setInvitation] = useState(null);
  const [slots, setSlots] = useState([]);
  const [bookedSlot, setBookedSlot] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchSlots();
  }, [token]);

  const fetchSlots = async () => {
    try {
      setState('loading');
      const response = await fetch(apiUrl(`meeting-slots/book/${token}`));

      if (!response.ok) {
        if (response.status === 404 || response.status === 410) {
          setErrorMessage("Ce lien n'est plus valide ou a expire.");
          setState('error');
          return;
        }
        throw new Error('Erreur serveur');
      }

      const data = await response.json();

      setInvitation(data.invitation || null);

      const availableSlots = data.slots || [];
      setSlots(availableSlots);

      if (availableSlots.length === 0) {
        setState('no-slots');
      } else {
        setState('slots');
      }
    } catch (err) {
      console.error('Error fetching booking slots:', err);
      setErrorMessage("Ce lien n'est plus valide ou une erreur est survenue.");
      setState('error');
    }
  };

  const handleBook = async (slotId) => {
    const response = await fetch(apiUrl(`meeting-slots/book/${token}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));

      // Slot already taken
      if (response.status === 409) {
        // Refresh slots to remove the taken one
        await fetchSlots();
        throw new Error("Ce creneau vient d'etre reserve par quelqu'un d'autre. Veuillez en choisir un autre.");
      }

      throw new Error(data.error || data.message || 'Erreur lors de la reservation');
    }

    const data = await response.json();
    // Try to find the booked slot details
    const booked = slots.find(s => s._id === slotId) || data.slot || { _id: slotId };
    setBookedSlot(booked);
    setState('success');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-center">
          <ZenoLogo size={36} />
          <span className="font-semibold text-lg text-gray-800">Zeno</span>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 py-6">
        {/* Contact greeting */}
        {invitation?.contact && state !== 'error' && (
          <p className="text-sm text-gray-500 mb-4">
            Bonjour{invitation.contact.firstName ? ` ${invitation.contact.firstName}` : ''},
            choisissez un creneau qui vous convient.
          </p>
        )}

        {state === 'loading' && <LoadingView />}
        {state === 'error' && <ErrorView message={errorMessage} />}
        {state === 'no-slots' && <NoSlotsView />}
        {state === 'slots' && (
          <SlotSelectionView
            invitation={invitation}
            slots={slots}
            onBook={handleBook}
          />
        )}
        {state === 'success' && <SuccessView bookedSlot={bookedSlot} />}
      </main>

      {/* Footer */}
      <footer className="py-4 text-center">
        <p className="text-xs text-gray-400">
          Propulsé par Zeno
        </p>
      </footer>
    </div>
  );
}
