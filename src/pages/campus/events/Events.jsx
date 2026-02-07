/**
 * Events Module - Campus Events Management
 *
 * TODO: API Migration Status
 * - Uses useApiStore for state management (apiStore.js)
 * - fetchEvents() called on mount to load data from backend
 * - addEvent and deleteEvent operations use API store methods
 * - Empty state handling implemented for when no events exist
 * - All mock data has been removed from this module
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useApiStore } from '../../../store/apiStore';
import useNavigationStore from '../../../store/navigationStore';
import apiService from '../../../services/apiService';
import {
  Calendar as CalendarIcon,
  Plus,
  MapPin,
  Clock,
  Users,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Eye,
  CalendarDays,
  Grid3X3,
  List,
  Building2,
  Monitor,
  Laptop,
  Printer,
  Wifi,
  Server,
  Tv,
  Speaker,
  Armchair,
  Package,
  XCircle,
  Wrench,
  Info,
  Home,
  Mail,
  Send,
  History,
  UserPlus,
  UserCheck,
  UserX,
  RefreshCw,
  Target,
  ChevronDown,
  Clock4,
} from 'lucide-react';
import { AudienceSelector, InvitationManager, CONTACT_TYPES } from '../../shared/AudienceSelector';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  DataTable,
  DataList,
  Calendar,
  Grid,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Modal,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  LabelValue,
  ActionBar,
  InfoRow,
  Description,
  Title,
  Button,
  IconButton,
  Badge,
  EmptyState,
  LoadingState,
  LoadingSpinner,
  Tabs,
  Tab,
  TabPanel,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Divider,
  Center,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
} from '../../../components/ui';

// RSVP status config
const RSVP_STATUS_CONFIG = {
  invited: { label: 'Invite', color: 'warning', icon: Mail },
  registered: { label: 'Inscrit', color: 'info', icon: UserPlus },
  confirmed: { label: 'Confirme', color: 'success', icon: UserCheck },
  declined: { label: 'Decline', color: 'error', icon: UserX },
  waitlist: { label: 'Liste d\'attente', color: 'purple', icon: Clock4 },
  cancelled: { label: 'Annule', color: 'default', icon: XCircle },
};

// Action types for history
const ACTION_LABELS = {
  event_created: 'Evenement cree',
  event_updated: 'Evenement modifie',
  event_published: 'Evenement publie',
  event_cancelled: 'Evenement annule',
  invitation_sent: 'Invitation envoyee',
  invitation_batch_sent: 'Invitations envoyees',
  reminder_sent: 'Rappels envoyes',
  communication_sent: 'Communication envoyee',
  registration_added: 'Inscription ajoutee',
  registration_confirmed: 'Inscription confirmee',
  registration_cancelled: 'Inscription annulee',
  attendance_marked: 'Presence marquee',
};

// Communication types labels
const COMMUNICATION_TYPES = {
  info: { label: 'Information', icon: Info, color: 'info' },
  update: { label: 'Mise a jour', icon: RefreshCw, color: 'warning' },
  postpone: { label: 'Report', icon: Clock, color: 'warning' },
  cancel: { label: 'Annulation', icon: XCircle, color: 'error' },
  custom: { label: 'Communication', icon: Mail, color: 'default' },
};

// Inventory category config for equipment display
const INVENTORY_CATEGORY_CONFIG = {
  computer: { label: 'Ordinateur', icon: Monitor, color: 'blue' },
  laptop: { label: 'Portable', icon: Laptop, color: 'indigo' },
  printer: { label: 'Imprimante', icon: Printer, color: 'gray' },
  projector: { label: 'Videoprojecteur', icon: Monitor, color: 'purple' },
  screen: { label: 'Ecran', icon: Tv, color: 'cyan' },
  network: { label: 'Reseau', icon: Wifi, color: 'green' },
  server: { label: 'Serveur', icon: Server, color: 'slate' },
  audiovisual: { label: 'Audiovisuel', icon: Speaker, color: 'pink' },
  climate: { label: 'Climatisation', icon: Monitor, color: 'sky' },
  furniture: { label: 'Mobilier', icon: Armchair, color: 'amber' },
  whiteboard: { label: 'Tableau', icon: Monitor, color: 'emerald' },
  security: { label: 'Securite', icon: Monitor, color: 'red' },
  other: { label: 'Autre', icon: Package, color: 'gray' },
};

const INVENTORY_STATUS_CONFIG = {
  operational: { label: 'Operationnel', color: 'success', icon: CheckCircle },
  in_use: { label: 'En utilisation', color: 'info', icon: CheckCircle },
  maintenance: { label: 'Maintenance', color: 'warning', icon: Wrench },
  repair: { label: 'En reparation', color: 'warning', icon: Wrench },
  broken: { label: 'Hors service', color: 'error', icon: XCircle },
};

const EVENT_TYPES = [
  { id: 'conference', label: 'Conference', color: 'blue' },
  { id: 'workshop', label: 'Workshop', color: 'purple' },
  { id: 'hackathon', label: 'Hackathon', color: 'orange' },
  { id: 'career', label: 'Career Fair', color: 'green' },
  { id: 'social', label: 'Social', color: 'pink' },
  { id: 'meeting', label: 'Reunion', color: 'gray' },
];

const MONTHS = ['Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre'];
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function getEventTypeConfig(typeId) {
  return EVENT_TYPES.find(t => t.id === typeId) || EVENT_TYPES[0];
}

function EventCard({ event, onClick }) {
  const eventType = getEventTypeConfig(event.type);
  const eventDate = new Date(event.startDate || event.date);
  const isUpcoming = eventDate >= new Date();
  const isPast = eventDate < new Date();

  return (
    <Card bordered hover onClick={() => onClick(event)} className={isPast ? 'opacity-75' : ''}>
      <CardHeader>
        <Flex justify="between" align="start">
          <Inline gap={3}>
            <Center className={`w-10 h-10 bg-${eventType.color}-500/10 rounded-lg`}>
              <CalendarIcon size={14} strokeWidth={1.5} className={`text-${eventType.color}-600`} />
            </Center>
            <Stack gap={1}>
              <Badge variant={eventType.color === 'green' ? 'success' : eventType.color === 'orange' ? 'warning' : 'info'}>
                {eventType.label}
              </Badge>
              <Title>{event.name || event.title}</Title>
            </Stack>
          </Inline>
        </Flex>
      </CardHeader>

      <CardContent>
        <Description className="line-clamp-2 mb-4">{event.description}</Description>

        <Stack gap={2}>
          <InfoRow icon={CalendarIcon}>
            {eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </InfoRow>
          <InfoRow icon={Clock}>
            {event.startTime} - {event.endTime}
          </InfoRow>
          {event.roomId ? (
            <InfoRow icon={Building2}>
              <Text variant="body" color="primary" className="font-medium">
                {event.roomName || event.location}
                {event.roomBuilding && <Caption className="font-normal"> - {event.roomBuilding}</Caption>}
              </Text>
            </InfoRow>
          ) : (
            <InfoRow icon={MapPin}>
              {event.location || event.venue}
            </InfoRow>
          )}
        </Stack>
      </CardContent>

      <CardFooter>
        <Flex justify="between" className="w-full">
          <Inline gap={2}>
            <Users size={14} strokeWidth={1.5} className="text-gray-400" />
            <Text variant="body" muted>
              {event.attendees || 0} participants
            </Text>
          </Inline>
          {isUpcoming && (
            <Badge variant="success">A venir</Badge>
          )}
          {isPast && (
            <Badge variant="default">Termine</Badge>
          )}
        </Flex>
      </CardFooter>
    </Card>
  );
}

function CalendarView({ events, currentDate, onDateChange, onEventClick }) {
  // Transform events to calendar format
  const calendarEvents = useMemo(() => {
    return events.map(event => {
      const eventType = getEventTypeConfig(event.type);
      return {
        ...event,
        date: new Date(event.startDate || event.date),
        title: event.name || event.title,
        color: eventType.color,
      };
    });
  }, [events]);

  const handlePrevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    onDateChange(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    onDateChange(newDate);
  };

  return (
    <Calendar
      date={currentDate}
      events={calendarEvents}
      onEventClick={onEventClick}
      onPrevMonth={handlePrevMonth}
      onNextMonth={handleNextMonth}
    />
  );
}

function EventDetailModal({ event, onClose, onEdit, onDelete, onRefresh }) {
  const eventType = getEventTypeConfig(event.type);
  const eventDate = new Date(event.startDate || event.date);
  const [activeTab, setActiveTab] = useState('details');
  const [showInvitationManager, setShowInvitationManager] = useState(false);
  const [invitationMode, setInvitationMode] = useState('invitation');

  const handleSend = async (formData) => {
    let endpoint = '';
    switch (invitationMode) {
      case 'reminder':
        endpoint = `/events/${event._id}/reminders/send`;
        break;
      case 'communication':
        endpoint = `/events/${event._id}/communications/send`;
        break;
      case 'invitation':
      default:
        endpoint = `/events/${event._id}/invitations/send`;
    }
    await apiService.post(endpoint, formData);
    onRefresh && onRefresh();
  };

  const openSendModal = (mode) => {
    setInvitationMode(mode);
    setShowInvitationManager(true);
  };

  const registrationStats = {
    total: event?.registrations?.length || 0,
    invited: event?.registrations?.filter(r => r.rsvpStatus === 'invited').length || 0,
    registered: event?.registrations?.filter(r => ['registered', 'confirmed'].includes(r.rsvpStatus)).length || 0,
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={event.name || event.title}
      subtitle={eventType.label}
      size="lg"
      footer={
        !showInvitationManager && (
          <ActionBar>
            <Button variant="secondary" onClick={onClose}>Fermer</Button>
          </ActionBar>
        )
      }
    >
      <Stack gap={4}>
        {/* Action buttons */}
        <Flex justify="end" gap={2}>
          <IconButton icon={Edit} onClick={() => onEdit(event)} variant="primary" />
          <IconButton icon={Trash2} onClick={() => { onDelete(event._id || event.id); onClose(); }} variant="danger" />
        </Flex>

        {/* Tabs */}
        <Tabs value={activeTab} onChange={(v) => { setShowInvitationManager(false); setActiveTab(v); }}>
          <Tab value="details" icon={Info}>Details</Tab>
          <Tab value="registrations" icon={Users} count={event?.registrations?.length || 0}>Inscriptions</Tab>
          <Tab value="history" icon={History}>Historique</Tab>
        </Tabs>

        {/* Content */}
        {showInvitationManager ? (
          <InvitationManager
            event={event}
            mode={invitationMode}
            onClose={() => setShowInvitationManager(false)}
            onSend={handleSend}
          />
        ) : (
          <>
            <TabPanel value="details" activeValue={activeTab}>
              <Stack gap={4}>
                <Description>{event.description}</Description>

                <Stack gap={0}>
                  <LabelValue
                    horizontal
                    label="Date"
                    value={eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  />
                  <LabelValue
                    horizontal
                    label="Horaires"
                    value={`${event.startTime} - ${event.endTime}`}
                  />
                  {event.roomId ? (
                    <LabelValue
                      horizontal
                      label="Salle reservee"
                      value={
                        <Inline gap={2}>
                          <Text variant="body" color="primary" className="font-medium">
                            {event.roomName || event.location}
                          </Text>
                          {event.roomBuilding && (
                            <Caption>{event.roomBuilding}</Caption>
                          )}
                          <CheckCircle size={14} strokeWidth={1.5} className="text-primary-500" />
                        </Inline>
                      }
                    />
                  ) : (
                    <LabelValue
                      horizontal
                      label="Lieu"
                      value={event.location || event.venue}
                    />
                  )}
                  {event.audience && event.audience.type !== 'everyone' && (
                    <LabelValue
                      horizontal
                      label="Audience ciblee"
                      value={
                        <>
                          {event.audience.type === 'specific_types' && event.audience.contactTypes?.join(', ')}
                          {event.audience.type === 'specific_promotions' && event.audience.promotionNames?.join(', ')}
                          {event.audience.type === 'custom' && 'Personnalisee'}
                        </>
                      }
                    />
                  )}
                </Stack>

                {/* CRM Actions */}
                <Divider />
                <Stack gap={3}>
                  <Inline gap={2}>
                    <Mail size={14} strokeWidth={1.5} className="text-primary-600" />
                    <Title>Actions CRM</Title>
                  </Inline>

                  <ContentGrid columns={2}>
                    <Button
                      variant="secondary"
                      icon={Send}
                      onClick={() => openSendModal('invitation')}
                      className="w-full justify-center"
                    >
                      Envoyer invitations
                    </Button>
                    <Button
                      variant="secondary"
                      icon={Users}
                      onClick={() => setActiveTab('registrations')}
                      className="w-full justify-center"
                    >
                      Voir inscriptions ({registrationStats.total})
                    </Button>
                  </ContentGrid>

                  <ContentGrid columns={2}>
                    {registrationStats.total > 0 ? (
                      <Button
                        variant="secondary"
                        icon={RefreshCw}
                        onClick={() => openSendModal('reminder')}
                        className="w-full justify-center"
                      >
                        Envoyer rappels
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        icon={RefreshCw}
                        disabled
                        className="w-full justify-center"
                      >
                        Envoyer rappels
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      icon={Mail}
                      onClick={() => openSendModal('communication')}
                      className="w-full justify-center"
                    >
                      Communication
                    </Button>
                  </ContentGrid>

                  {registrationStats.total === 0 && (
                    <Caption>
                      Les rappels seront disponibles une fois les premieres invitations envoyees.
                    </Caption>
                  )}
                </Stack>
              </Stack>
            </TabPanel>

            <TabPanel value="registrations" activeValue={activeTab}>
              <RegistrationList event={event} onRefresh={onRefresh} />
            </TabPanel>

            <TabPanel value="history" activeValue={activeTab}>
              <EventActionHistory event={event} />
            </TabPanel>
          </>
        )}
      </Stack>
    </Modal>
  );
}

function RegistrationList({ event, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [marking, setMarking] = useState(false);

  const registrations = event?.registrations || [];

  const filteredRegistrations = registrations.filter(reg => {
    const matchesStatus = statusFilter === 'all' || reg.rsvpStatus === statusFilter;
    const matchesSearch = searchQuery === '' ||
      reg.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reg.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reg.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleMarkAttendance = async () => {
    if (selectedIds.length === 0) return;
    setMarking(true);
    try {
      const attendees = selectedIds.map(email => ({ email, attended: true }));
      await apiService.post(`/events/${event._id}/attendance`, { attendees });
      onRefresh();
      setSelectedIds([]);
    } catch (error) {
      console.error('Error marking attendance:', error);
    } finally {
      setMarking(false);
    }
  };

  const toggleSelect = (email) => {
    setSelectedIds(prev =>
      prev.includes(email)
        ? prev.filter(e => e !== email)
        : [...prev, email]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredRegistrations.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRegistrations.map(r => r.email));
    }
  };

  const stats = {
    invited: registrations.filter(r => r.rsvpStatus === 'invited').length,
    registered: registrations.filter(r => r.rsvpStatus === 'registered').length,
    confirmed: registrations.filter(r => r.rsvpStatus === 'confirmed').length,
    attended: registrations.filter(r => r.attended).length,
  };

  const columns = [
    {
      key: 'select',
      label: (
        <Checkbox
          checked={selectedIds.length === filteredRegistrations.length && filteredRegistrations.length > 0}
          onChange={toggleSelectAll}
        />
      ),
      render: (_, row) => (
        <Checkbox
          checked={selectedIds.includes(row.email)}
          onChange={() => toggleSelect(row.email)}
        />
      ),
    },
    {
      key: 'name',
      label: 'Nom',
      render: (_, row) => `${row.firstName} ${row.lastName}`,
    },
    {
      key: 'email',
      label: 'Email',
      muted: true,
    },
    {
      key: 'rsvpStatus',
      label: 'Statut',
      render: (status) => {
        const config = RSVP_STATUS_CONFIG[status] || RSVP_STATUS_CONFIG.registered;
        return <Badge variant={config.color}>{config.label}</Badge>;
      },
    },
    {
      key: 'attended',
      label: 'Present',
      align: 'center',
      render: (attended) => attended ? (
        <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-500 mx-auto" />
      ) : (
        <Caption>-</Caption>
      ),
    },
  ];

  return (
    <Stack gap={4}>
      {/* Stats */}
      <ContentGrid columns={4}>
        <LabelValue label="Invites" value={<Strong className="text-lg text-amber-600">{stats.invited}</Strong>} />
        <LabelValue label="Inscrits" value={<Strong className="text-lg text-blue-600">{stats.registered}</Strong>} />
        <LabelValue label="Confirmes" value={<Strong className="text-lg text-emerald-600">{stats.confirmed}</Strong>} />
        <LabelValue label="Presents" value={<Strong className="text-lg text-purple-600">{stats.attended}</Strong>} />
      </ContentGrid>

      {/* Filters */}
      <Flex gap={3}>
        <Input
          placeholder="Rechercher..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Tous les statuts</option>
          {Object.entries(RSVP_STATUS_CONFIG).map(([key, config]) => (
            <option key={key} value={key}>{config.label}</option>
          ))}
        </Select>
        {selectedIds.length > 0 && (
          <Button
            variant="primary"
            icon={UserCheck}
            onClick={handleMarkAttendance}
            loading={marking}
          >
            Marquer present ({selectedIds.length})
          </Button>
        )}
      </Flex>

      {/* List */}
      <DataTable
        columns={columns}
        data={filteredRegistrations}
        emptyMessage="Aucune inscription trouvee"
        emptyIcon={Users}
        pageSize={10}
      />
    </Stack>
  );
}

function EventActionHistory({ event }) {
  const history = event?.actionHistory || [];
  const [expandedIdx, setExpandedIdx] = useState(null);

  const sortedHistory = [...history].sort((a, b) =>
    new Date(b.performedAt) - new Date(a.performedAt)
  );

  const getActionIcon = (action) => {
    switch (action.action) {
      case 'invitation_batch_sent':
      case 'invitation_sent':
        return { icon: Send, color: 'info' };
      case 'reminder_sent':
        return { icon: RefreshCw, color: 'warning' };
      case 'communication_sent': {
        const commType = COMMUNICATION_TYPES[action.details?.communicationType] || COMMUNICATION_TYPES.custom;
        return { icon: commType.icon, color: commType.color };
      }
      case 'registration_added':
        return { icon: UserPlus, color: 'info' };
      case 'registration_confirmed':
        return { icon: UserCheck, color: 'success' };
      case 'registration_cancelled':
        return { icon: UserX, color: 'error' };
      case 'attendance_marked':
        return { icon: CheckCircle, color: 'success' };
      default:
        return { icon: History, color: 'default' };
    }
  };

  const getActionLabel = (action) => {
    if (action.action === 'communication_sent') {
      const commType = COMMUNICATION_TYPES[action.details?.communicationType] || COMMUNICATION_TYPES.custom;
      return `${commType.label} envoyee`;
    }
    return ACTION_LABELS[action.action] || action.action;
  };

  if (sortedHistory.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="Aucune action enregistree"
        description="Les envois d'emails et autres actions apparaitront ici"
      />
    );
  }

  return (
    <DataList
      data={sortedHistory}
      pageSize={10}
      emptyMessage="Aucune action enregistree"
      emptyIcon={History}
      renderItem={(action, idx) => {
        const { icon: ActionIcon, color } = getActionIcon(action);
        const isExpanded = expandedIdx === idx;
        const isEmailAction = ['invitation_batch_sent', 'invitation_sent', 'reminder_sent', 'communication_sent'].includes(action.action);

        return (
          <Card
            key={idx}
            hover
            onClick={() => setExpandedIdx(isExpanded ? null : idx)}
            className={`px-4 py-3 ${isExpanded ? 'bg-gray-50' : ''}`}
          >
            <Flex justify="between" align="start">
              <Inline gap={3}>
                <Center className={`w-7 h-7 rounded-full bg-${color === 'info' ? 'primary' : color === 'success' ? 'emerald' : color === 'warning' ? 'amber' : color === 'error' ? 'red' : 'gray'}-500/10`}>
                  <ActionIcon size={14} strokeWidth={1.5} className={`text-${color === 'info' ? 'primary' : color === 'success' ? 'emerald' : color === 'warning' ? 'amber' : color === 'error' ? 'red' : 'gray'}-600`} />
                </Center>
                <Stack gap={1}>
                  <Inline gap={2}>
                    <Title>{getActionLabel(action)}</Title>
                    {isEmailAction && action.details?.templateName && (
                      <Badge variant="default" size="sm">{action.details.templateName}</Badge>
                    )}
                  </Inline>
                  {action.performedBy?.name && (
                    <Caption>par {action.performedBy.name}</Caption>
                  )}
                  {action.recipientCount !== undefined && (
                    <Inline gap={2} className="mt-1">
                      <Badge variant={action.failedCount > 0 ? 'warning' : 'success'} size="sm">
                        {action.successCount || 0}/{action.recipientCount} envoye(s)
                      </Badge>
                      {action.failedCount > 0 && (
                        <Badge variant="error" size="sm">{action.failedCount} echec(s)</Badge>
                      )}
                    </Inline>
                  )}
                </Stack>
              </Inline>
              <Inline gap={2}>
                <Caption>
                  {new Date(action.performedAt).toLocaleString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Caption>
                {isEmailAction && (
                  <ChevronDown size={14} strokeWidth={1.5} className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                )}
              </Inline>
            </Flex>

            {isExpanded && isEmailAction && action.details && (
              <Stack gap={2} className="mt-3 pt-3 border-t border-gray-100 pl-10">
                {action.details.subject && (
                  <LabelValue horizontal label="Sujet" value={action.details.subject} />
                )}
                {action.details.fromEmail && (
                  <LabelValue
                    horizontal
                    label="De"
                    value={`${action.details.fromName || ''} <${action.details.fromEmail}>`}
                  />
                )}
                {action.details.targetGroup && (
                  <LabelValue
                    horizontal
                    label="Destinataires"
                    value={
                      action.details.targetGroup === 'all' ? 'Tous' :
                      action.details.targetGroup === 'registered' ? 'Inscrits' :
                      action.details.targetGroup === 'confirmed' ? 'Confirmes' :
                      action.details.targetGroup === 'invited' ? 'Invites' : action.details.targetGroup
                    }
                  />
                )}
                {action.details.recipientEmails?.length > 0 && (
                  <LabelValue
                    horizontal
                    label="Emails"
                    value={
                      <>
                        {action.details.recipientEmails.slice(0, 5).join(', ')}
                        {action.details.recipientEmails.length > 5 && ` +${action.details.recipientEmails.length - 5} autres`}
                      </>
                    }
                  />
                )}
              </Stack>
            )}
          </Card>
        );
      }}
    />
  );
}

function AddEventModal({ onClose, onAdd, event }) {
  const isEditing = !!event;

  const formatDateForInput = (dateValue) => {
    if (!dateValue) return '';
    const d = new Date(dateValue);
    return d.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    title: event?.name || event?.title || '',
    description: event?.description || '',
    type: event?.type || 'conference',
    date: formatDateForInput(event?.startDate || event?.date) || '',
    endDate: formatDateForInput(event?.endDate) || '',
    startTime: event?.startTime || '09:00',
    endTime: event?.endTime || '17:00',
    roomId: event?.roomId || '',
    location: event?.location || event?.venue || '',
    attendees: event?.registered || event?.attendees || 0,
    capacity: event?.capacity || 0,
    audience: event?.audience || { type: 'everyone' },
    registrationSettings: event?.registrationSettings || {
      registrationRequired: true,
      requiresApproval: false,
      maxRegistrations: 0,
      registrationDeadline: '',
      allowWaitlist: true,
      confirmationRequired: false,
    },
  });

  const [rooms, setRooms] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [useManualLocation, setUseManualLocation] = useState(!!(event?.location || event?.venue));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomsData, promotionsData] = await Promise.all([
          apiService.getRooms(),
          apiService.getPromotions(),
        ]);
        setRooms(roomsData?.filter(r => r.status === 'available') || []);
        setPromotions(promotionsData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoadingRooms(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!formData.roomId || !formData.date || !formData.startTime || !formData.endTime) {
      setAvailabilityStatus(null);
      return;
    }

    const checkAvailability = async () => {
      setCheckingAvailability(true);
      try {
        const result = await apiService.checkRoomAvailability({
          roomId: formData.roomId,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
        });
        setAvailabilityStatus(result);
      } catch (error) {
        console.error('Error checking availability:', error);
        setAvailabilityStatus({ available: false, reason: 'Erreur de verification' });
      } finally {
        setCheckingAvailability(false);
      }
    };

    const debounce = setTimeout(checkAvailability, 500);
    return () => clearTimeout(debounce);
  }, [formData.roomId, formData.date, formData.startTime, formData.endTime]);

  useEffect(() => {
    if (formData.roomId) {
      const room = rooms.find(r => r._id === formData.roomId || r.id === formData.roomId);
      setSelectedRoom(room || null);
      if (room) {
        setFormData(prev => ({ ...prev, capacity: room.capacity || 0 }));
      }
    } else {
      setSelectedRoom(null);
    }
  }, [formData.roomId, rooms]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.roomId && (!availabilityStatus || !availabilityStatus.available)) {
      alert('La salle selectionnee n\'est pas disponible pour ce creneau');
      return;
    }

    setSubmitting(true);
    try {
      const eventData = {
        name: formData.title,
        description: formData.description,
        type: formData.type,
        startDate: formData.date,
        endDate: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        capacity: formData.capacity,
        status: 'published',
        audience: formData.audience,
        registrationSettings: formData.registrationSettings,
      };

      if (formData.roomId && selectedRoom) {
        eventData.roomId = formData.roomId;
        eventData.location = `${selectedRoom.name} - ${selectedRoom.building}`;
      } else if (formData.location) {
        eventData.location = formData.location;
      }

      await onAdd(eventData);
      onClose();
    } catch (error) {
      console.error('Error creating event:', error);
      alert(error.message || 'Erreur lors de la creation de l\'evenement');
    } finally {
      setSubmitting(false);
    }
  };

  const roomsByBuilding = useMemo(() => {
    const grouped = {};
    rooms.forEach(room => {
      const building = room.building || 'Autres';
      if (!grouped[building]) grouped[building] = [];
      grouped[building].push(room);
    });
    return grouped;
  }, [rooms]);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={isEditing ? 'Modifier l\'evenement' : 'Nouvel evenement'}
      size="lg"
      footer={
        <ActionBar align="between">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary-solid"
            onClick={handleSubmit}
            loading={submitting}
            disabled={formData.roomId && !availabilityStatus?.available}
          >
            {isEditing ? 'Enregistrer les modifications' : 'Creer l\'evenement'}
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Informations de base */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Info size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Informations generales</Title>
            </Inline>

            <FormField label="Titre" required>
              <Input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Nom de l'evenement"
              />
            </FormField>

            <ContentGrid columns={2}>
              <FormField label="Type" required>
                <Select
                  fullWidth
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  {EVENT_TYPES.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Capacite attendue">
                <Input
                  type="number"
                  min="0"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  placeholder="Nombre de participants"
                />
              </FormField>
            </ContentGrid>

            <FormField label="Description">
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                placeholder="Description de l'evenement..."
              />
            </FormField>
          </Stack>

          <Divider />

          {/* Date et horaires */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Clock size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Date et horaires</Title>
            </Inline>

            <ContentGrid columns={3}>
              <FormField label="Date" required>
                <Input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </FormField>
              <FormField label="Debut" required>
                <Input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                />
              </FormField>
              <FormField label="Fin" required>
                <Input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
              </FormField>
            </ContentGrid>
          </Stack>

          <Divider />

          {/* Reservation de salle */}
          <Stack gap={4}>
            <Flex justify="between" align="center">
              <Inline gap={2}>
                <Building2 size={14} strokeWidth={1.5} className="text-primary-600" />
                <Title>Lieu de l'evenement</Title>
              </Inline>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setUseManualLocation(!useManualLocation);
                  if (!useManualLocation) {
                    setFormData({ ...formData, roomId: '' });
                    setSelectedRoom(null);
                  }
                }}
              >
                {useManualLocation ? 'Selectionner une salle' : 'Saisir manuellement'}
              </Button>
            </Flex>

            {!useManualLocation ? (
              <Stack gap={4}>
                <FormField label={`Salle ${!formData.roomId ? '*' : ''}`}>
                  {loadingRooms ? (
                    <Inline gap={2} className="py-3">
                      <LoadingSpinner size="sm" />
                      <Description>Chargement des salles...</Description>
                    </Inline>
                  ) : rooms.length === 0 ? (
                    <Card bordered className="p-4">
                      <Inline gap={3} align="start">
                        <AlertCircle size={14} strokeWidth={1.5} className="text-amber-600 flex-shrink-0 mt-0.5" />
                        <Stack gap={2}>
                          <Title className="text-amber-800">Aucune salle disponible</Title>
                          <Description className="text-amber-700">
                            Creez des salles dans le module "Reservation Salles" ou utilisez la saisie manuelle ci-dessus.
                          </Description>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setUseManualLocation(true);
                              setFormData({ ...formData, roomId: '' });
                            }}
                          >
                            Saisir un lieu manuellement
                          </Button>
                        </Stack>
                      </Inline>
                    </Card>
                  ) : (
                    <Select
                      fullWidth
                      value={formData.roomId}
                      onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                      required={!useManualLocation}
                    >
                      <option value="">Selectionner une salle</option>
                      {Object.entries(roomsByBuilding).map(([building, buildingRooms]) => (
                        <optgroup key={building} label={building}>
                          {buildingRooms.map(room => (
                            <option key={room._id || room.id} value={room._id || room.id}>
                              {room.name} ({room.code}) - {room.capacity} places
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </Select>
                  )}
                </FormField>

                {formData.roomId && formData.date && formData.startTime && formData.endTime && (
                  <Card bordered className="p-3">
                    {checkingAvailability ? (
                      <Inline gap={2}>
                        <LoadingSpinner size="sm" />
                        <Description>Verification de la disponibilite...</Description>
                      </Inline>
                    ) : availabilityStatus?.available ? (
                      <Inline gap={2}>
                        <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                        <Text variant="value" color="success">Salle disponible pour ce creneau</Text>
                      </Inline>
                    ) : (
                      <Stack gap={2}>
                        <Inline gap={2}>
                          <XCircle size={14} strokeWidth={1.5} className="text-red-600" />
                          <Text variant="value" color="error">Salle non disponible</Text>
                        </Inline>
                        {availabilityStatus?.reason && (
                          <Text variant="body" color="error">{availabilityStatus.reason}</Text>
                        )}
                        {availabilityStatus?.conflicts?.length > 0 && (
                          <Stack gap={1}>
                            <Text variant="body" color="error" className="font-medium">Conflits :</Text>
                            {availabilityStatus.conflicts.map((c, idx) => (
                              <Text key={idx} variant="body" color="error">
                                - {c.title} ({c.startTime} - {c.endTime})
                              </Text>
                            ))}
                          </Stack>
                        )}
                      </Stack>
                    )}
                  </Card>
                )}

                {selectedRoom && (
                  <Card bordered className="p-4">
                    <Stack gap={3}>
                      <Inline gap={3}>
                        <Center className="w-8 h-8 bg-primary-500/10 rounded-lg">
                          <Home size={14} strokeWidth={1.5} className="text-primary-600" />
                        </Center>
                        <Stack gap={0}>
                          <Title>{selectedRoom.name}</Title>
                          <Description>
                            {selectedRoom.building} - {selectedRoom.floor || 'RDC'} - {selectedRoom.capacity} places
                          </Description>
                        </Stack>
                      </Inline>

                      {selectedRoom.inventoryEquipment && selectedRoom.inventoryEquipment.length > 0 && (
                        <Stack gap={2}>
                          <Text variant="body" className="font-medium">Equipements disponibles :</Text>
                          <Flex wrap gap={2}>
                            {selectedRoom.inventoryEquipment.map((eq, idx) => {
                              const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                              const statusConfig = INVENTORY_STATUS_CONFIG[eq.status] || INVENTORY_STATUS_CONFIG.operational;
                              const CategoryIcon = categoryConfig.icon;
                              const isOperational = ['operational', 'in_use'].includes(eq.status);

                              return (
                                <Badge
                                  key={eq.inventoryId || idx}
                                  variant={isOperational ? 'info' : 'warning'}
                                  size="sm"
                                >
                                  <Inline gap={1}>
                                    <CategoryIcon size={12} strokeWidth={1.5} />
                                    <span>{eq.name}</span>
                                    {!isOperational && (
                                      <Small className="text-[10px]">({statusConfig.label})</Small>
                                    )}
                                  </Inline>
                                </Badge>
                              );
                            })}
                          </Flex>
                        </Stack>
                      )}

                      {(!selectedRoom.inventoryEquipment || selectedRoom.inventoryEquipment.length === 0) &&
                        selectedRoom.equipment && selectedRoom.equipment.length > 0 && (
                        <Stack gap={2}>
                          <Text variant="body" className="font-medium">Equipements :</Text>
                          <Flex wrap gap={1}>
                            {selectedRoom.equipment.map((eq, idx) => (
                              <Badge key={idx} variant="default" size="sm">{eq}</Badge>
                            ))}
                          </Flex>
                        </Stack>
                      )}
                    </Stack>
                  </Card>
                )}
              </Stack>
            ) : (
              <FormField label="Lieu" required>
                <Input
                  type="text"
                  required={useManualLocation}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ex: Auditorium externe, Salle partenaire..."
                />
                <Caption className="mt-1">
                  Pour un lieu externe au campus, aucune reservation de salle ne sera creee.
                </Caption>
              </FormField>
            )}
          </Stack>

          <Divider />

          {/* Audience ciblee */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Target size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Audience ciblee</Title>
            </Inline>
            <AudienceSelector
              audience={formData.audience}
              promotions={promotions}
              onChange={(audience) => setFormData({ ...formData, audience })}
            />
          </Stack>

          <Divider />

          {/* Parametres d'inscription */}
          <Stack gap={4}>
            <Inline gap={2}>
              <UserPlus size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Parametres d'inscription</Title>
            </Inline>

            <Flex justify="between" align="center" className="py-2">
              <Stack gap={0}>
                <Title>Inscription requise</Title>
                <Description>Les participants doivent s'inscrire pour participer</Description>
              </Stack>
              <button
                type="button"
                onClick={() => setFormData({
                  ...formData,
                  registrationSettings: {
                    ...formData.registrationSettings,
                    registrationRequired: !formData.registrationSettings.registrationRequired,
                  },
                })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  formData.registrationSettings.registrationRequired ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    formData.registrationSettings.registrationRequired ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </Flex>

            {formData.registrationSettings.registrationRequired && (
              <Stack gap={3} className="pl-4 border-l-2 border-gray-200">
                <ContentGrid columns={2}>
                  <FormField label="Limite d'inscriptions">
                    <Input
                      type="number"
                      min="0"
                      value={formData.registrationSettings.maxRegistrations || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          maxRegistrations: parseInt(e.target.value) || 0,
                        },
                      })}
                      placeholder="0 = illimite"
                    />
                  </FormField>
                  <FormField label="Date limite d'inscription">
                    <Input
                      type="date"
                      value={formData.registrationSettings.registrationDeadline || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          registrationDeadline: e.target.value,
                        },
                      })}
                    />
                  </FormField>
                </ContentGrid>

                <Stack gap={2}>
                  <Checkbox
                    label={
                      <Stack gap={0}>
                        <Strong>Approbation requise</Strong>
                        <Description>Les inscriptions doivent etre validees par un admin</Description>
                      </Stack>
                    }
                    checked={formData.registrationSettings.requiresApproval}
                    onChange={(e) => setFormData({
                      ...formData,
                      registrationSettings: {
                        ...formData.registrationSettings,
                        requiresApproval: e.target.checked,
                      },
                    })}
                  />

                  <Checkbox
                    label={
                      <Stack gap={0}>
                        <Strong>Confirmation requise</Strong>
                        <Description>Les inscrits doivent confirmer leur presence</Description>
                      </Stack>
                    }
                    checked={formData.registrationSettings.confirmationRequired}
                    onChange={(e) => setFormData({
                      ...formData,
                      registrationSettings: {
                        ...formData.registrationSettings,
                        confirmationRequired: e.target.checked,
                      },
                    })}
                  />

                  <Checkbox
                    label={
                      <Stack gap={0}>
                        <Strong>Liste d'attente</Strong>
                        <Description>Permettre les inscriptions en liste d'attente si complet</Description>
                      </Stack>
                    }
                    checked={formData.registrationSettings.allowWaitlist}
                    onChange={(e) => setFormData({
                      ...formData,
                      registrationSettings: {
                        ...formData.registrationSettings,
                        allowWaitlist: e.target.checked,
                      },
                    })}
                  />
                </Stack>
              </Stack>
            )}
          </Stack>
        </Stack>
      </form>
    </Modal>
  );
}

export default function Events() {
  const {
    events,
    loading,
    errors,
    fetchEvents,
    addEvent: apiAddEvent,
    updateEvent: apiUpdateEvent,
    deleteEvent: apiDeleteEvent,
  } = useApiStore();

  const { consumeParams, hasPendingParams } = useNavigationStore();

  const [view, setView] = useState('grid');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle navigation from other modules (e.g., Rooms module)
  const pendingEventId = useMemo(() => {
    if (hasPendingParams('events') && events.length > 0) {
      const params = consumeParams();
      return params.selectedEventId || null;
    }
    return null;
  }, [events, hasPendingParams, consumeParams]);

  useEffect(() => {
    if (pendingEventId) {
      const event = events.find(e => e._id === pendingEventId || e.id === pendingEventId);
      if (event) {
        setSelectedEvent(event);
      }
    }
  }, [pendingEventId, events]);

  const filteredEvents = events.filter(e => {
    const matchesSearch = searchQuery === '' ||
      e.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || e.type === filterType;
    return matchesSearch && matchesType;
  });

  const upcomingEvents = filteredEvents
    .filter(e => new Date(e.startDate || e.date) >= new Date())
    .sort((a, b) => new Date(a.startDate || a.date) - new Date(b.startDate || b.date));

  const pastEvents = filteredEvents
    .filter(e => new Date(e.startDate || e.date) < new Date())
    .sort((a, b) => new Date(b.startDate || b.date) - new Date(a.startDate || a.date));

  const stats = {
    total: events.length,
    upcoming: events.filter(e => new Date(e.startDate || e.date) >= new Date()).length,
    thisMonth: events.filter(e => {
      const eventDate = new Date(e.startDate || e.date);
      const now = new Date();
      return eventDate.getMonth() === now.getMonth() && eventDate.getFullYear() === now.getFullYear();
    }).length,
  };

  // Loading state
  if (loading.events && events.length === 0) {
    return (
      <Page>
        <LoadingState message="Chargement des evenements..." />
      </Page>
    );
  }

  // Error state
  if (errors.events) {
    return (
      <Page>
        <EmptyState
          icon={AlertCircle}
          title="Erreur de chargement"
          description={errors.events}
          action={() => fetchEvents()}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  const tableColumns = [
    {
      key: 'name',
      label: 'Evenement',
      render: (_, row) => <Text variant="value">{row.name || row.title}</Text>,
    },
    {
      key: 'type',
      label: 'Type',
      render: (type) => {
        const typeConfig = getEventTypeConfig(type);
        return <Badge variant={typeConfig.color === 'green' ? 'success' : typeConfig.color === 'orange' ? 'warning' : 'info'}>{typeConfig.label}</Badge>;
      },
    },
    {
      key: 'startDate',
      label: 'Date',
      muted: true,
      render: (date) => new Date(date).toLocaleDateString('fr-FR'),
    },
    {
      key: 'location',
      label: 'Lieu',
      muted: true,
      render: (_, row) => row.location || row.venue || row.roomName || '-',
    },
    {
      key: 'attendees',
      label: 'Participants',
      align: 'center',
      muted: true,
      render: (attendees) => attendees || 0,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (_, row) => (
        <IconButton icon={Eye} onClick={() => setSelectedEvent(row)} />
      ),
    },
  ];

  return (
    <Page>
      {/* Page Header */}
      <PageHeader
        title="Evenements"
        subtitle="Gestion des evenements campus"
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setShowAddModal(true)}>
            Nouvel evenement
          </Button>
        }
      />

      {/* Stats */}
      <StatsGrid columns={3}>
        <StatCard
          icon={CalendarDays}
          label="Total evenements"
          value={stats.total}
          color="blue"
        />
        <StatCard
          icon={Clock}
          label="A venir"
          value={stats.upcoming}
          color="emerald"
        />
        <StatCard
          icon={CalendarIcon}
          label="Ce mois-ci"
          value={stats.thisMonth}
          color="purple"
        />
      </StatsGrid>

      {/* Toolbar */}
      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher un evenement..."
        actions={
          <Inline gap={2}>
            <Inline gap={1}>
              <IconButton
                icon={Grid3X3}
                variant={view === 'grid' ? 'primary' : 'ghost'}
                onClick={() => setView('grid')}
              />
              <IconButton
                icon={CalendarDays}
                variant={view === 'calendar' ? 'primary' : 'ghost'}
                onClick={() => setView('calendar')}
              />
              <IconButton
                icon={List}
                variant={view === 'list' ? 'primary' : 'ghost'}
                onClick={() => setView('list')}
              />
            </Inline>
            <Button variant="primary" icon={Plus} onClick={() => setShowAddModal(true)}>
              Nouvel evenement
            </Button>
          </Inline>
        }
      >
        <FilterSelect
          value={filterType}
          onChange={setFilterType}
          options={EVENT_TYPES.map(t => ({ value: t.id, label: t.label }))}
          placeholder="Tous les types"
        />
      </FilterBar>

      {/* Content */}
      {view === 'calendar' ? (
        <CalendarView
          events={events}
          currentDate={currentDate}
          onDateChange={setCurrentDate}
          onEventClick={setSelectedEvent}
        />
      ) : view === 'grid' ? (
        <Stack gap={6}>
          {upcomingEvents.length > 0 && (
            <Stack gap={4}>
              <Heading level={3}>A venir</Heading>
              <Grid columns={3} gap={6}>
                {upcomingEvents.map(event => (
                  <EventCard key={event._id || event.id} event={event} onClick={setSelectedEvent} />
                ))}
              </Grid>
            </Stack>
          )}
          {pastEvents.length > 0 && (
            <Stack gap={4}>
              <Heading level={3} className="text-gray-500">Passes</Heading>
              <Grid columns={3} gap={6}>
                {pastEvents.map(event => (
                  <EventCard key={event._id || event.id} event={event} onClick={setSelectedEvent} />
                ))}
              </Grid>
            </Stack>
          )}
        </Stack>
      ) : (
        <DataTable
          columns={tableColumns}
          data={filteredEvents}
          onRowClick={setSelectedEvent}
          emptyMessage="Aucun evenement trouve"
          emptyIcon={CalendarIcon}
        />
      )}

      {filteredEvents.length === 0 && (
        <EmptyState
          icon={CalendarIcon}
          title="Aucun evenement trouve"
          description="Creez votre premier evenement pour animer votre campus."
          action={() => setShowAddModal(true)}
          actionLabel="Nouvel evenement"
          actionIcon={Plus}
        />
      )}

      {/* Modals */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onEdit={(event) => {
            setEditingEvent(event);
            setSelectedEvent(null);
          }}
          onDelete={async (id) => {
            await apiDeleteEvent(id);
            setSelectedEvent(null);
          }}
          onRefresh={async () => {
            await fetchEvents();
            try {
              const eventId = selectedEvent._id || selectedEvent.id;
              const updatedEvent = await apiService.get(`/events/${eventId}`);
              if (updatedEvent) {
                setSelectedEvent(updatedEvent);
              }
            } catch (error) {
              console.error('Error refreshing event:', error);
            }
          }}
        />
      )}

      {(showAddModal || editingEvent) && (
        <AddEventModal
          event={editingEvent}
          onClose={() => {
            setShowAddModal(false);
            setEditingEvent(null);
          }}
          onAdd={async (eventData) => {
            if (editingEvent) {
              await apiUpdateEvent(editingEvent._id || editingEvent.id, eventData);
            } else {
              await apiAddEvent(eventData);
            }
            setShowAddModal(false);
            setEditingEvent(null);
          }}
        />
      )}
    </Page>
  );
}
