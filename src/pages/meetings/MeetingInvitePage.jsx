import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Users,
  Send,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  Copy,
  Loader2,
  Filter,
  MapPin,
} from 'lucide-react';
import apiService from '../../services/apiService';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Button,
  Stepper,
  Textarea,
  Badge,
  Strong,
  Muted,
  Text,
  Label,
  SearchInput,
  Checkbox,
  Toast,
  useToast,
  LoadingState,
  EmptyState,
  Select,
  Inline,
  Stack,
} from '../../components/ui';
import AudienceSelector from '../shared/AudienceSelector/AudienceSelector';

const STEPS = [
  { label: 'Creneaux' },
  { label: 'Audience' },
  { label: 'Message' },
  { label: 'Confirmation' },
];

// Group slots by date
function groupSlotsByDate(slots) {
  const groups = {};
  for (const slot of slots) {
    const date = new Date(slot.startTime || slot.date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (!groups[date]) groups[date] = [];
    groups[date].push(slot);
  }
  return groups;
}

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MeetingInvitePage() {
  const navigate = useNavigate();
  const { showToast, toastProps } = useToast();

  // Step state
  const [currentStep, setCurrentStep] = useState(0);

  // Step 1: Slots
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [selectedSlotIds, setSelectedSlotIds] = useState([]);
  const [slotSearch, setSlotSearch] = useState('');
  const [meetingTypeFilter, setMeetingTypeFilter] = useState('');
  const [meetingTypes, setMeetingTypes] = useState([]);

  // Step 2: Audience
  const [audience, setAudience] = useState({ type: 'everyone', validated: false, selectedContacts: [] });
  const [promotions, setPromotions] = useState([]);

  // Step 3: Message
  const [message, setMessage] = useState('');

  // Step 4: Results
  const [sendResult, setSendResult] = useState(null);
  const [sending, setSending] = useState(false);

  // Fetch available slots
  useEffect(() => {
    const fetchSlots = async () => {
      setSlotsLoading(true);
      try {
        const data = await apiService.get('/meeting-slots', {
          status: 'available,invited',
        });
        const slotList = data.meetingSlots || data.slots || data.data || [];
        setSlots(slotList);

        // Extract unique meeting types
        const types = [...new Set(slotList.map(s => s.meetingType).filter(Boolean))];
        setMeetingTypes(types);
      } catch (error) {
        console.error('Error fetching meeting slots:', error);
        showToast('Erreur lors du chargement des creneaux', 'error');
      } finally {
        setSlotsLoading(false);
      }
    };
    fetchSlots();
  }, []);

  // Fetch promotions for audience selector
  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const data = await apiService.get('/promotions');
        setPromotions(data.promotions || data.data || []);
      } catch (error) {
        console.error('Error fetching promotions:', error);
      }
    };
    fetchPromotions();
  }, []);

  // Filter slots
  const filteredSlots = slots.filter(slot => {
    if (meetingTypeFilter && slot.meetingType !== meetingTypeFilter) return false;
    if (slotSearch) {
      const search = slotSearch.toLowerCase();
      const title = (slot.title || '').toLowerCase();
      const location = (slot.location || '').toLowerCase();
      const organizer = (slot.organizerName || '').toLowerCase();
      if (!title.includes(search) && !location.includes(search) && !organizer.includes(search)) {
        return false;
      }
    }
    return true;
  });

  const groupedSlots = groupSlotsByDate(filteredSlots);

  // Slot selection
  const toggleSlot = useCallback((slotId) => {
    setSelectedSlotIds(prev =>
      prev.includes(slotId) ? prev.filter(id => id !== slotId) : [...prev, slotId]
    );
  }, []);

  const toggleAllSlots = useCallback(() => {
    const filteredIds = filteredSlots.map(s => s._id || s.id);
    const allSelected = filteredIds.every(id => selectedSlotIds.includes(id));
    if (allSelected) {
      setSelectedSlotIds(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedSlotIds(prev => [...new Set([...prev, ...filteredIds])]);
    }
  }, [filteredSlots, selectedSlotIds]);

  // Audience info
  const selectedContacts = audience.selectedContacts || [];
  const contactCount = audience.type === 'everyone'
    ? '(tous)'
    : selectedContacts.length;

  // Send invitations
  const handleSend = async () => {
    setSending(true);
    try {
      const audiencePayload = audience.type === 'everyone'
        ? [] // backend handles "everyone"
        : selectedContacts.map(c => ({
            contactType: c.type || c.contactType,
            contactId: c._id || c.id || c.contactId,
            name: `${c.firstName || ''} ${c.lastName || ''}`.trim() || c.name,
            email: c.email,
          }));

      const data = await apiService.post('/meeting-slots/invite', {
        slotIds: selectedSlotIds,
        audience: audiencePayload,
        message: message || undefined,
      });

      setSendResult(data);
      setCurrentStep(3);
      showToast('Invitations envoyees avec succes', 'success');
    } catch (error) {
      console.error('Error sending invitations:', error);
      showToast(error.message || 'Erreur lors de l\'envoi des invitations', 'error');
    } finally {
      setSending(false);
    }
  };

  // Copy URL to clipboard
  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    showToast('Lien copie dans le presse-papiers', 'success');
  };

  // Navigation
  const canGoNext = () => {
    switch (currentStep) {
      case 0: return selectedSlotIds.length > 0;
      case 1: return audience.type === 'everyone' || (audience.validated && selectedContacts.length > 0);
      case 2: return true; // message is optional
      default: return false;
    }
  };

  const goNext = () => {
    if (currentStep === 2) {
      handleSend();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const goBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  // Selected slots for summary
  const selectedSlots = slots.filter(s => selectedSlotIds.includes(s._id || s.id));

  return (
    <Page>
      <PageHeader
        title="Envoyer des invitations"
        subtitle="Selectionnez des creneaux et des contacts pour envoyer des liens de reservation"
        backTo="/meeting-slots"
      />

      {/* Stepper */}
      <div className="max-w-2xl mx-auto mb-8">
        <Stepper
          steps={STEPS}
          currentStep={currentStep}
          onStepClick={(index) => {
            if (index < currentStep) setCurrentStep(index);
          }}
        />
      </div>

      {/* Step 1: Select slots */}
      {currentStep === 0 && (
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Strong>Selectionner les creneaux</Strong>
                <Muted className="block text-sm">
                  Choisissez les creneaux a proposer aux contacts
                </Muted>
              </div>
              {selectedSlotIds.length > 0 && (
                <Badge variant="primary">
                  {selectedSlotIds.length} selectionne(s)
                </Badge>
              )}
            </div>

            {/* Filters */}
            <div className="flex gap-3 items-center">
              <div className="flex-1">
                <SearchInput
                  value={slotSearch}
                  onChange={(e) => setSlotSearch(e.target.value)}
                  placeholder="Rechercher un creneau..."
                />
              </div>
              {meetingTypes.length > 1 && (
                <Select
                  value={meetingTypeFilter}
                  onChange={(e) => setMeetingTypeFilter(e.target.value)}
                  options={[
                    { value: '', label: 'Tous les types' },
                    ...meetingTypes.map(t => ({ value: t, label: t })),
                  ]}
                />
              )}
            </div>

            {/* Select all */}
            {filteredSlots.length > 0 && (
              <div className="border-b border-[var(--border-subtle)] pb-3">
                <Checkbox
                  label={`Tout selectionner (${filteredSlots.length})`}
                  checked={filteredSlots.length > 0 && filteredSlots.every(s => selectedSlotIds.includes(s._id || s.id))}
                  onChange={toggleAllSlots}
                />
              </div>
            )}

            {/* Slots list */}
            {slotsLoading ? (
              <LoadingState message="Chargement des creneaux..." />
            ) : filteredSlots.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="Aucun creneau disponible"
                description="Il n'y a pas de creneaux disponibles pour le moment."
              />
            ) : (
              <div className="space-y-6 max-h-[500px] overflow-y-auto">
                {Object.entries(groupedSlots).map(([date, dateSlots]) => (
                  <div key={date}>
                    <Label className="mb-2 capitalize">{date}</Label>
                    <div className="space-y-2">
                      {dateSlots.map(slot => {
                        const slotId = slot._id || slot.id;
                        const isSelected = selectedSlotIds.includes(slotId);
                        return (
                          <div
                            key={slotId}
                            onClick={() => toggleSlot(slotId)}
                            className={`
                              flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors
                              ${isSelected
                                ? 'bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/30'
                                : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] border border-transparent'
                              }
                            `}
                          >
                            <Checkbox
                              checked={isSelected}
                              onChange={() => toggleSlot(slotId)}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <Strong className="text-sm truncate">
                                  {slot.title || 'Rendez-vous'}
                                </Strong>
                                {slot.meetingType && (
                                  <Badge variant="default" size="sm">{slot.meetingType}</Badge>
                                )}
                                {slot.status && (
                                  <Badge
                                    variant={slot.status === 'available' ? 'success' : 'warning'}
                                    size="sm"
                                  >
                                    {slot.status === 'available' ? 'Disponible' : slot.status}
                                  </Badge>
                                )}
                              </div>
                              <Inline gap={3} className="text-xs text-[var(--text-muted)] mt-1">
                                <span className="flex items-center gap-1">
                                  <Clock size={16} strokeWidth={1.75} />
                                  {formatTime(slot.startTime || slot.date)}
                                  {slot.endTime && ` - ${formatTime(slot.endTime)}`}
                                </span>
                                {slot.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin size={16} strokeWidth={1.75} />
                                    {slot.location}
                                  </span>
                                )}
                                {slot.duration && (
                                  <span>{slot.duration} min</span>
                                )}
                              </Inline>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Select audience */}
      {currentStep === 1 && (
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Strong>Selectionner l'audience</Strong>
                <Muted className="block text-sm">
                  Choisissez les contacts qui recevront les liens de reservation
                </Muted>
              </div>
              {audience.validated && selectedContacts.length > 0 && (
                <Badge variant="success">
                  {selectedContacts.length} contact(s)
                </Badge>
              )}
            </div>

            <AudienceSelector
              audience={audience}
              onChange={setAudience}
              promotions={promotions}
              showPreviewButton={true}
            />
          </CardContent>
        </Card>
      )}

      {/* Step 3: Compose & send */}
      {currentStep === 2 && (
        <Card>
          <CardContent className="space-y-6">
            <div>
              <Strong>Composer et envoyer</Strong>
              <Muted className="block text-sm">
                Ajoutez un message optionnel et verifiez le resume avant l'envoi
              </Muted>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[var(--bg-secondary)]">
                <Inline gap={2} className="mb-2">
                  <Calendar size={16} strokeWidth={1.75} className="text-[var(--accent-primary)]" />
                  <Strong className="text-sm">Creneaux</Strong>
                </Inline>
                <Text className="text-2xl font-bold text-[var(--text-primary)]">
                  {selectedSlotIds.length}
                </Text>
                <Muted className="text-xs">creneau(x) selectionne(s)</Muted>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-secondary)]">
                <Inline gap={2} className="mb-2">
                  <Users size={16} strokeWidth={1.75} className="text-[var(--accent-primary)]" />
                  <Strong className="text-sm">Contacts</Strong>
                </Inline>
                <Text className="text-2xl font-bold text-[var(--text-primary)]">
                  {contactCount}
                </Text>
                <Muted className="text-xs">contact(s) cible(s)</Muted>
              </div>
            </div>

            {/* Slot preview */}
            <div>
              <Label className="mb-2">Creneaux proposes</Label>
              <div className="space-y-1 max-h-40 overflow-y-auto bg-[var(--bg-secondary)] rounded-xl p-3">
                {selectedSlots.map(slot => (
                  <div key={slot._id || slot.id} className="flex items-center gap-2 text-sm">
                    <Check size={18} strokeWidth={2} className="text-emerald-500 flex-shrink-0" />
                    <span className="text-[var(--text-primary)]">
                      {slot.title || 'Rendez-vous'}
                    </span>
                    <Muted className="text-xs">
                      {new Date(slot.startTime || slot.date).toLocaleDateString('fr-FR')} {formatTime(slot.startTime || slot.date)}
                    </Muted>
                  </div>
                ))}
              </div>
            </div>

            {/* Message */}
            <div>
              <Label className="mb-2">Message personnalise (optionnel)</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Bonjour, nous vous invitons a reserver un creneau de rendez-vous..."
                rows={4}
              />
              <Muted className="text-xs mt-1">
                Ce message sera inclus dans l'email d'invitation
              </Muted>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Confirmation */}
      {currentStep === 3 && (
        <Card>
          <CardContent className="space-y-6">
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} strokeWidth={1.75} className="text-emerald-600" />
              </div>
              <Strong className="text-lg block">Invitations envoyees</Strong>
              <Muted className="block mt-1">
                {sendResult?.invitationsSent || sendResult?.sent || selectedSlotIds.length * (typeof contactCount === 'number' ? contactCount : 1)} invitation(s) envoyee(s) avec succes
              </Muted>
            </div>

            {/* Booking URLs */}
            {sendResult?.bookingUrls && sendResult.bookingUrls.length > 0 && (
              <div>
                <Label className="mb-2">Liens de reservation generes</Label>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {sendResult.bookingUrls.map((item, index) => {
                    const url = typeof item === 'string' ? item : item.url || item.bookingUrl;
                    const label = typeof item === 'string' ? null : item.name || item.contactName;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-2 p-3 bg-[var(--bg-secondary)] rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          {label && (
                            <Strong className="text-sm block truncate">{label}</Strong>
                          )}
                          <Text className="text-xs text-[var(--text-muted)] truncate block">
                            {url}
                          </Text>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Copy}
                          onClick={() => copyUrl(url)}
                        >
                          Copier
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tokens / invitations list */}
            {sendResult?.invitations && sendResult.invitations.length > 0 && (
              <div>
                <Label className="mb-2">Invitations generees</Label>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {sendResult.invitations.map((inv, index) => {
                    const url = inv.bookingUrl || inv.url || inv.token;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-2 p-3 bg-[var(--bg-secondary)] rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          <Strong className="text-sm block truncate">
                            {inv.name || inv.contactName || inv.email || `Invitation ${index + 1}`}
                          </Strong>
                          {inv.email && (
                            <Muted className="text-xs truncate block">{inv.email}</Muted>
                          )}
                          {url && (
                            <Text className="text-xs text-[var(--text-muted)] truncate block mt-1">
                              {url}
                            </Text>
                          )}
                        </div>
                        {url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={Copy}
                            onClick={() => copyUrl(url)}
                          >
                            Copier
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Navigation footer */}
      <div className="flex items-center justify-between mt-6">
        <div>
          {currentStep > 0 && currentStep < 3 && (
            <Button
              variant="ghost"
              icon={ArrowLeft}
              onClick={goBack}
            >
              Precedent
            </Button>
          )}
          {currentStep === 3 && (
            <Button
              variant="ghost"
              icon={ArrowLeft}
              onClick={() => navigate('/meeting-slots')}
            >
              Retour aux rendez-vous
            </Button>
          )}
        </div>
        <div>
          {currentStep < 3 && (
            <Button
              variant="primary"
              icon={currentStep === 2 ? (sending ? Loader2 : Send) : ArrowRight}
              iconPosition={currentStep === 2 ? 'left' : 'right'}
              onClick={goNext}
              disabled={!canGoNext() || sending}
              loading={sending}
              className={sending ? '[&>svg]:animate-spin' : ''}
            >
              {currentStep === 2 ? 'Envoyer les invitations' : 'Suivant'}
            </Button>
          )}
        </div>
      </div>

      <Toast {...toastProps} />
    </Page>
  );
}
