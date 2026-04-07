/**
 * Partner Portal - Events Page
 *
 * Partners see events they're invited to, register, and get a QR code for attendance.
 * Registers with datasetUIStore so the Header renders search controls.
 */

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Calendar, MapPin, Users, CheckCircle, XCircle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import apiService from '../../../services/apiService';
import { useDatasetUIStore } from '../../../store/datasetUIStore';
import { useURLState } from '../../../hooks/useURLState';
import {
  Page,
  Card,
  CardContent,
  Badge,
  EmptyState,
  Stack,
  Flex,
  Text,
  Muted,
  LoadingSpinner,
  Button,
  Toast,
  useToast,
  QRCodeDisplay,
} from '../../../components/ui';

const EVENT_TYPE_LABELS = {
  workshop: 'Atelier',
  seminar: 'Seminaire',
  conference: 'Conference',
  hackathon: 'Hackathon',
  meetup: 'Meetup',
  social: 'Social',
  career_fair: 'Salon Emploi',
  career: 'Carriere',
  meeting: 'Reunion',
  other: 'Autre',
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

function formatTime(t) { return t || ''; }

function isPast(dateStr) {
  return dateStr && new Date(dateStr) < new Date();
}

// Header config for datasetUIStore
const EVENTS_HEADER_CONFIG = {
  label: 'Evenements',
  search: {
    placeholder: 'Rechercher un evenement...',
    fields: ['name', 'description', 'location', 'venue'],
  },
  filters: [
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      optionsFromData: true,
      labelMap: EVENT_TYPE_LABELS,
    },
  ],
  actions: { header: [] },
  views: [{ id: 'list', label: 'Liste', default: true }],
};

export default function PartnerEvents() {
  const { toastProps, showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [expandedQR, setExpandedQR] = useState(null);
  const [showPast, setShowPast] = useURLState('history', false, {
    parse: v => v === 'true',
    serialize: v => v ? 'true' : '',
  });

  // datasetUIStore registration
  const { register, update, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await apiService.get('/partner-portal/events');
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching events:', error);
      showToast('Erreur lors du chargement des evenements', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  // URL-synced search and filters
  const searchTerm = searchParams.get('q') || '';
  const typeFilter = searchParams.get('type') || '';

  const upcoming = useMemo(() => events.filter(e => !isPast(e.endDate)), [events]);
  const past = useMemo(() => events.filter(e => isPast(e.endDate)), [events]);

  // Apply search/filter to upcoming events
  const filteredUpcoming = useMemo(() => {
    return upcoming.filter(evt => {
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matches =
          (evt.name || '').toLowerCase().includes(q) ||
          (evt.description || '').toLowerCase().includes(q) ||
          (evt.location || '').toLowerCase().includes(q) ||
          (evt.venue || '').toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (typeFilter && evt.type !== typeFilter) return false;
      return true;
    });
  }, [upcoming, searchTerm, typeFilter]);

  // Build filter configs with options from data
  const resolvedFilterConfigs = useMemo(() => {
    return EVENTS_HEADER_CONFIG.filters.map(fc => {
      if (fc.optionsFromData && events.length > 0) {
        const seen = new Set();
        const options = [{ value: '', label: 'Tous' }];
        for (const item of events) {
          const val = item[fc.field];
          if (val && !seen.has(val)) {
            seen.add(val);
            options.push({ value: val, label: fc.labelMap?.[val] || val });
          }
        }
        return { ...fc, resolvedOptions: options };
      }
      return { ...fc };
    });
  }, [events]);

  const handleAction = useCallback(() => {}, []);

  // Register with datasetUIStore on mount
  useEffect(() => {
    registeredRef.current = true;
    register({
      config: EVENTS_HEADER_CONFIG,
      filterConfigs: resolvedFilterConfigs,
      totalCount: upcoming.length,
      filteredCount: filteredUpcoming.length,
      onAction: handleAction,
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []);

  // Update counts when data changes
  useEffect(() => {
    if (!registeredRef.current) return;
    update({
      totalCount: upcoming.length,
      filteredCount: filteredUpcoming.length,
      filterConfigs: resolvedFilterConfigs,
    });
  }, [upcoming.length, filteredUpcoming.length, resolvedFilterConfigs]);

  const handleRegister = async (eventId) => {
    setActionLoading(eventId);
    try {
      const result = await apiService.post(`/partner-portal/events/${eventId}/register`);
      showToast('Inscription confirmee !', 'success');
      setEvents(prev => prev.map(e => e._id === eventId ? {
        ...e,
        myRegistration: { rsvpStatus: 'registered', qrCode: result.qrCode, attended: false, registeredAt: new Date().toISOString() },
        registeredCount: (e.registeredCount || 0) + 1,
      } : e));
      setExpandedQR(eventId);
    } catch (error) {
      showToast(error.response?.data?.error || 'Erreur lors de l\'inscription', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnregister = async (eventId) => {
    setActionLoading(eventId);
    try {
      await apiService.post(`/partner-portal/events/${eventId}/unregister`);
      showToast('Inscription annulee', 'success');
      setEvents(prev => prev.map(e => e._id === eventId ? {
        ...e,
        myRegistration: null,
        registeredCount: Math.max(0, (e.registeredCount || 1) - 1),
      } : e));
      setExpandedQR(null);
    } catch (error) {
      showToast(error.response?.data?.error || 'Erreur', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <Page fillHeight>
        <Flex justify="center" align="center" className="h-full">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  return (
    <Page>
      {/* No PageHeader — Header renders search and filters via datasetUIStore */}

      {events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Aucun evenement"
          description="Vous n'avez pas encore ete invite a des evenements."
        />
      ) : (
        <Stack gap={4}>
          {/* Upcoming */}
          {filteredUpcoming.length > 0 ? (
            <Stack gap={3}>
              {filteredUpcoming.map(evt => {
                const reg = evt.myRegistration;
                const isRegistered = reg && ['registered', 'confirmed'].includes(reg.rsvpStatus);
                const isActionLoading = actionLoading === evt._id;

                return (
                  <Card key={evt._id}>
                    <CardContent>
                      <Stack gap={3}>
                        <Flex justify="between" align="start" gap={4}>
                          <Stack gap={1} className="flex-1 min-w-0">
                            <Flex align="center" gap={2}>
                              <Text variant="value">{evt.name}</Text>
                              <Badge variant="info">{EVENT_TYPE_LABELS[evt.type] || evt.type}</Badge>
                              {isRegistered && <Badge variant="success">Inscrit</Badge>}
                              {reg?.attended && <Badge variant="primary">Present</Badge>}
                            </Flex>

                            <Flex gap={3} wrap>
                              <Flex align="center" gap={1}>
                                <Calendar size={14} className="text-[var(--text-tertiary)]" />
                                <Muted className="text-xs">
                                  {formatDate(evt.startDate)}
                                  {evt.startTime && ` a ${formatTime(evt.startTime)}`}
                                </Muted>
                              </Flex>
                              {(evt.location || evt.venue) && (
                                <Flex align="center" gap={1}>
                                  <MapPin size={14} className="text-[var(--text-tertiary)]" />
                                  <Muted className="text-xs">{evt.location || evt.venue}</Muted>
                                </Flex>
                              )}
                              {evt.capacity && (
                                <Flex align="center" gap={1}>
                                  <Users size={14} className="text-[var(--text-tertiary)]" />
                                  <Muted className="text-xs">{evt.registeredCount || 0}/{evt.capacity} inscrits</Muted>
                                </Flex>
                              )}
                            </Flex>

                            {evt.description && (
                              <Text className="text-sm line-clamp-2 mt-1">{evt.description}</Text>
                            )}
                          </Stack>

                          <Flex gap={2} className="shrink-0">
                            {isRegistered ? (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setExpandedQR(expandedQR === evt._id ? null : evt._id)}
                                >
                                  Mon QR Code
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  icon={XCircle}
                                  className="text-red-500 hover:text-red-700"
                                  onClick={() => handleUnregister(evt._id)}
                                  disabled={isActionLoading}
                                >
                                  Annuler
                                </Button>
                              </>
                            ) : (
                              <Button
                                variant="primary"
                                size="sm"
                                icon={CheckCircle}
                                onClick={() => handleRegister(evt._id)}
                                disabled={isActionLoading}
                              >
                                {isActionLoading ? 'Inscription...' : 'S\'inscrire'}
                              </Button>
                            )}
                          </Flex>
                        </Flex>

                        {/* QR Code expandable */}
                        {expandedQR === evt._id && reg?.qrCode && (
                          <Flex justify="center" className="p-4 bg-gray-50 rounded-xl">
                            <QRCodeDisplay
                              value={reg.qrCode}
                              size={200}
                              label="Presentez ce QR code a l'entree"
                              downloadName={`qr-event-${evt.name.replace(/\s+/g, '-')}.png`}
                            />
                          </Flex>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          ) : upcoming.length > 0 ? (
            <EmptyState
              icon={Calendar}
              title="Aucun resultat"
              description="Aucun evenement ne correspond a vos criteres de recherche."
            />
          ) : null}

          {/* Past events — collapsible, URL-synced */}
          {past.length > 0 && (
            <Stack gap={2}>
              <Button
                variant="ghost"
                onClick={() => setShowPast(!showPast)}
              >
                Evenements passes ({past.length})
              </Button>
              {showPast && (
                <Stack gap={2}>
                  {past.map(evt => (
                    <Card key={evt._id} className="opacity-70">
                      <CardContent>
                        <Flex justify="between" align="center">
                          <Stack gap={1}>
                            <Flex align="center" gap={2}>
                              <Text className="text-sm">{evt.name}</Text>
                              <Badge variant="default">{EVENT_TYPE_LABELS[evt.type] || evt.type}</Badge>
                              {evt.myRegistration?.attended && <Badge variant="success">Present</Badge>}
                            </Flex>
                            <Muted className="text-xs">{formatDate(evt.startDate)}</Muted>
                          </Stack>
                        </Flex>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Stack>
          )}
        </Stack>
      )}

      {toastProps && <Toast {...toastProps} />}
    </Page>
  );
}
