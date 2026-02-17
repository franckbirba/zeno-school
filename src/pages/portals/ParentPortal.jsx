/**
 * ParentPortal - Portail Parents
 *
 * Permet aux parents de :
 * - Voir les informations de leur(s) enfant(s) (notes, assiduite, documents, paiements)
 * - Demander des rendez-vous avec les enseignants/staff
 * - S'inscrire aux evenements ciblant les parents
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLTab } from '../../hooks';
import {
  Home, Users, Calendar, Award, Bell, LogOut, ChevronRight,
  Clock, Mail, User, Phone, Download, FileText, DollarSign,
  GraduationCap, CalendarDays, MapPin, UserPlus, CheckCircle,
  UserCheck, X, Zap, AlertTriangle, XCircle, FileCheck, CalendarCheck
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import apiService from '../../services/apiService';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Grid,
  Center,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  StatsGrid,
  StatCard,
  StatValue,
  Tabs,
  Tab,
  TabPanel,
  Badge,
  Avatar,
  Button,
  IconButton,
  ProgressBar,
  EmptyState,
  InfoRow,
  LabelValue,
  Title,
  Muted,
  Description,
  LoadingSpinner,
  Divider,
  Toast,
  useToast,
  DataTable,
  EntityLink,
} from '../../components/ui';

// Status config
const RSVP_STATUS = {
  invited: { label: 'Invite', color: 'amber', variant: 'warning', icon: Mail },
  registered: { label: 'Inscrit', color: 'blue', variant: 'info', icon: UserPlus },
  confirmed: { label: 'Confirme', color: 'emerald', variant: 'success', icon: UserCheck },
  declined: { label: 'Decline', color: 'red', variant: 'error', icon: X },
};

const ATTENDANCE_STATUS = {
  present: { label: 'Present', color: 'emerald', icon: CheckCircle },
  absent: { label: 'Absent', color: 'red', icon: XCircle },
  late: { label: 'Retard', color: 'amber', icon: Clock },
  excused: { label: 'Excuse', color: 'blue', icon: FileCheck },
};

const PAYMENT_STATUS = {
  paid: { label: 'Paye', color: 'emerald', icon: CheckCircle },
  pending: { label: 'En attente', color: 'amber', icon: Clock },
  overdue: { label: 'En retard', color: 'red', icon: AlertTriangle },
};

const MEETING_STATUS = {
  pending: { label: 'En attente', color: 'amber', variant: 'warning' },
  confirmed: { label: 'Confirme', color: 'emerald', variant: 'success' },
  declined: { label: 'Decline', color: 'red', variant: 'error' },
  cancelled: { label: 'Annule', color: 'gray', variant: 'secondary' },
  completed: { label: 'Termine', color: 'blue', variant: 'info' },
};

function ChildCard({ child, onClick, isSelected }) {
  return (
    <Card
      hover
      onClick={() => onClick(child)}
      className={`py-4 border-b border-gray-100 ${isSelected ? 'bg-primary-50' : ''}`}
    >
      <Flex gap={4}>
        <Avatar
          firstName={child.firstName}
          lastName={child.lastName}
          size="md"
          shape="square"
          className="bg-primary-100 text-primary-600"
        />
        <Stack gap={1} className="flex-1">
          <Title>{child.firstName} {child.lastName}</Title>
          <Muted>{child.promoName || child.promotion?.name}</Muted>
          <Muted>Matricule: {child.matricule}</Muted>
        </Stack>
        <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
      </Flex>
    </Card>
  );
}

function EventCard({ event, myRegistration, onRegister, onUnregister, loading }) {
  const eventDate = new Date(event.startDate || event.date);
  const isUpcoming = eventDate >= new Date();
  const regStatus = myRegistration?.status ? RSVP_STATUS[myRegistration.status] : null;
  const RegIcon = regStatus?.icon;

  return (
    <Card className="hover:border-gray-200 transition-colors">
      <CardHeader>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <CardTitle>{event.name}</CardTitle>
            <Description className="line-clamp-2">{event.description}</Description>
          </Stack>
          {regStatus && (
            <Badge variant={regStatus.variant}>
              <Inline gap={1}>
                {RegIcon && <RegIcon size={14} strokeWidth={1.5} />}
                {regStatus.label}
              </Inline>
            </Badge>
          )}
        </Flex>
      </CardHeader>

      <CardContent>
        <Stack gap={1}>
          <InfoRow icon={CalendarDays}>
            {eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </InfoRow>
          <InfoRow icon={Clock}>
            {event.startTime} - {event.endTime}
          </InfoRow>
          {(event.location || event.roomName) && (
            <InfoRow icon={MapPin}>
              {event.roomName || event.location}
            </InfoRow>
          )}
        </Stack>
      </CardContent>

      {isUpcoming && (
        <CardFooter>
          {!myRegistration || myRegistration.status === 'invited' ? (
            <Button
              variant="primary"
              size="sm"
              icon={UserPlus}
              loading={loading}
              onClick={() => onRegister(event)}
            >
              S'inscrire
            </Button>
          ) : ['registered', 'confirmed'].includes(myRegistration.status) ? (
            <Button
              variant="secondary"
              size="sm"
              icon={X}
              loading={loading}
              onClick={() => onUnregister(event)}
            >
              Se desinscrire
            </Button>
          ) : null}
        </CardFooter>
      )}
    </Card>
  );
}

export default function ParentPortal() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useURLTab('dashboard');
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [events, setEvents] = useState([]);
  const [grades, setGrades] = useState({ grades: [], stats: {} });
  const [attendance, setAttendance] = useState({ records: [], stats: {} });
  const [documents, setDocuments] = useState({ documents: [], categories: [] });
  const [payments, setPayments] = useState({ payments: [], stats: {}, nextPayment: null });
  const [meetingRequests, setMeetingRequests] = useState({ requests: [] });
  const [schedule, setSchedule] = useState({ events: [], period: {} });
  const [loading, setLoading] = useState(true);
  const [eventLoading, setEventLoading] = useState(null);
  const { toastProps, showToast } = useToast();

  // Parent info from user
  const parentName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.name || user?.email || 'Parent';

  // Fetch children on mount
  useEffect(() => {
    const fetchChildren = async () => {
      setLoading(true);
      try {
        const myChildren = await apiService.get('/parent-portal/children') || [];
        setChildren(myChildren);

        if (myChildren.length > 0) {
          setSelectedChild(myChildren[0]);
        }
      } catch (error) {
        console.error('Error fetching children:', error);
        showToast('Erreur lors du chargement des enfants', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  // Fetch events on mount
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const parentEmail = user?.email;
        const eventsResponse = await apiService.get('/events/portal/available', {
          contactType: 'parent',
          email: parentEmail,
        });
        setEvents(eventsResponse || []);
      } catch (error) {
        console.error('Error fetching events:', error);
      }
    };

    if (user?.email) {
      fetchEvents();
    }
  }, [user?.email]);

  // Fetch child-specific data when selected child changes
  useEffect(() => {
    if (!selectedChild?._id) return;

    const fetchChildData = async () => {
      try {
        // Fetch grades
        const gradesData = await apiService.get(`/parent-portal/children/${selectedChild._id}/grades`);
        setGrades(gradesData || { grades: [], stats: {} });

        // Fetch attendance
        const attendanceData = await apiService.get(`/parent-portal/children/${selectedChild._id}/attendance`);
        setAttendance(attendanceData || { records: [], stats: {} });

        // Fetch documents
        const documentsData = await apiService.get(`/parent-portal/children/${selectedChild._id}/documents`);
        setDocuments(documentsData || { documents: [], categories: [] });

        // Fetch payments
        const paymentsData = await apiService.get(`/parent-portal/children/${selectedChild._id}/payments`);
        setPayments(paymentsData || { payments: [], stats: {}, nextPayment: null });

        // Fetch schedule (current week)
        const scheduleData = await apiService.get(`/parent-portal/children/${selectedChild._id}/schedule`);
        setSchedule(scheduleData || { events: [], period: {} });
      } catch (error) {
        console.error('Error fetching child data:', error);
      }
    };

    fetchChildData();
  }, [selectedChild?._id]);

  // Fetch meeting requests
  useEffect(() => {
    const fetchMeetingRequests = async () => {
      try {
        const data = await apiService.get('/parent-portal/meeting-requests');
        setMeetingRequests(data || { requests: [] });
      } catch (error) {
        console.error('Error fetching meeting requests:', error);
      }
    };

    fetchMeetingRequests();
  }, []);

  const handleRegister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/portal-register`, {
        email: user?.email,
        firstName: user?.firstName,
        lastName: user?.lastName,
        contactType: 'parent',
      });
      const eventsResponse = await apiService.get('/events/portal/available', {
        contactType: 'parent',
        email: user?.email,
      });
      setEvents(eventsResponse || []);
      showToast('Inscription confirmee', 'success');
    } catch (error) {
      console.error('Error registering:', error);
      showToast(error.message || 'Erreur lors de l\'inscription', 'error');
    } finally {
      setEventLoading(null);
    }
  };

  const handleUnregister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/unregister`, {
        email: user?.email,
      });
      const eventsResponse = await apiService.get('/events/portal/available', {
        contactType: 'parent',
        email: user?.email,
      });
      setEvents(eventsResponse || []);
      showToast('Desinscription confirmee', 'success');
    } catch (error) {
      console.error('Error unregistering:', error);
      showToast(error.message || 'Erreur lors de la desinscription', 'error');
    } finally {
      setEventLoading(null);
    }
  };

  const upcomingEvents = events.filter(e => new Date(e.startDate || e.date) >= new Date());
  const myRegistrations = events.filter(e => e.myRegistration && ['registered', 'confirmed'].includes(e.myRegistration.status));

  // Grade table columns
  const gradeColumns = [
    { key: 'moduleCode', label: 'Code', width: '100px' },
    {
      key: 'moduleName',
      label: 'Module',
      render: (row) => <Title>{row.moduleName}</Title>
    },
    { key: 'credits', label: 'ECTS', width: '80px' },
    {
      key: 'finalGrade',
      label: 'Note',
      width: '100px',
      render: (row) => (
        <StatValue value={row.finalGrade?.toFixed(2) || '-'} />
      )
    },
    {
      key: 'status',
      label: 'Statut',
      width: '120px',
      render: (row) => (
        <Badge variant={row.status === 'passed' ? 'success' : row.status === 'failed' ? 'error' : 'warning'}>
          {row.status === 'passed' ? 'Validé' : row.status === 'failed' ? 'Échoué' : 'En cours'}
        </Badge>
      )
    },
  ];

  // Attendance table columns
  const attendanceColumns = [
    {
      key: 'date',
      label: 'Date',
      render: (row) => new Date(row.date).toLocaleDateString('fr-FR')
    },
    {
      key: 'status',
      label: 'Statut',
      render: (row) => {
        const statusConfig = ATTENDANCE_STATUS[row.status] || ATTENDANCE_STATUS.absent;
        const StatusIcon = statusConfig.icon;
        return (
          <Badge variant={row.status === 'present' ? 'success' : row.status === 'absent' ? 'error' : 'warning'}>
            <Inline gap={1}>
              <StatusIcon size={14} strokeWidth={1.5} />
              {statusConfig.label}
            </Inline>
          </Badge>
        );
      }
    },
    {
      key: 'checkInTime',
      label: 'Arrivée',
      render: (row) => row.checkInTime || '-'
    },
    {
      key: 'checkOutTime',
      label: 'Départ',
      render: (row) => row.checkOutTime || '-'
    },
    {
      key: 'perdiem',
      label: 'Per Diem',
      render: (row) => row.perdiem ? `${row.perdiem} FCFA` : '-'
    },
  ];

  // Payment table columns
  const paymentColumns = [
    {
      key: 'installmentNumber',
      label: '#',
      width: '60px',
    },
    {
      key: 'description',
      label: 'Description',
    },
    {
      key: 'dueDate',
      label: 'Date d\'échéance',
      render: (row) => new Date(row.dueDate).toLocaleDateString('fr-FR')
    },
    {
      key: 'amount',
      label: 'Montant',
      render: (row) => `${row.amount?.toLocaleString()} FCFA`
    },
    {
      key: 'status',
      label: 'Statut',
      render: (row) => {
        const statusConfig = PAYMENT_STATUS[row.status] || PAYMENT_STATUS.pending;
        const StatusIcon = statusConfig.icon;
        return (
          <Badge variant={row.status === 'paid' ? 'success' : row.status === 'overdue' ? 'error' : 'warning'}>
            <Inline gap={1}>
              <StatusIcon size={14} strokeWidth={1.5} />
              {statusConfig.label}
            </Inline>
          </Badge>
        );
      }
    },
  ];

  // Meeting request table columns
  const meetingColumns = [
    {
      key: 'createdAt',
      label: 'Date demande',
      render: (row) => new Date(row.createdAt).toLocaleDateString('fr-FR')
    },
    {
      key: 'studentName',
      label: 'Enfant',
    },
    {
      key: 'reason',
      label: 'Motif',
      render: (row) => {
        const reasons = {
          academic: 'Académique',
          behavioral: 'Comportemental',
          administrative: 'Administratif',
          orientation: 'Orientation'
        };
        return reasons[row.reason] || row.reason;
      }
    },
    {
      key: 'status',
      label: 'Statut',
      render: (row) => {
        const statusConfig = MEETING_STATUS[row.status] || MEETING_STATUS.pending;
        return (
          <Badge variant={statusConfig.variant}>
            {statusConfig.label}
          </Badge>
        );
      }
    },
    {
      key: 'confirmedDate',
      label: 'Date confirmée',
      render: (row) => row.confirmedDate
        ? new Date(row.confirmedDate).toLocaleDateString('fr-FR', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
          })
        : '-'
    },
  ];

  if (loading) {
    return (
      <Center className="min-h-screen bg-gray-50">
        <Stack gap={4} className="text-center">
          <LoadingSpinner size="lg" className="mx-auto" />
          <Description>Chargement...</Description>
        </Stack>
      </Center>
    );
  }

  return (
    <Page className="min-h-screen bg-gray-50">
      {/* Header */}
      <Card className="bg-white border-b border-gray-100">
        <CardContent className="max-w-6xl mx-auto px-4 py-4">
          <Flex justify="between">
            <Inline gap={3}>
              <Center className="w-8 h-8 bg-primary-100 rounded-lg">
                <Zap size={14} strokeWidth={1.5} className="text-primary-600" />
              </Center>
              <Stack gap={0}>
                <Title>Epitech Campus</Title>
                <Muted>Portail Parents</Muted>
              </Stack>
            </Inline>
            <Inline gap={2}>
              <IconButton icon={Bell} variant="secondary" />
              <IconButton icon={LogOut} variant="secondary" onClick={logout} title="Deconnexion" />
              <Inline gap={2} className="pl-2 border-l border-gray-100">
                <Stack gap={0} className="hidden sm:block text-right">
                  <Title>{parentName}</Title>
                  <Muted>Parent</Muted>
                </Stack>
                <Avatar
                  initials={parentName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  size="sm"
                  shape="square"
                  className="bg-primary-100 text-primary-600"
                />
              </Inline>
            </Inline>
          </Flex>

          {/* Navigation */}
          <Tabs value={activeTab} onChange={setActiveTab} className="mt-4">
            <Tab value="dashboard" icon={Home}>Accueil</Tab>
            <Tab value="grades" icon={Award}>Notes</Tab>
            <Tab value="attendance" icon={Clock}>Assiduité</Tab>
            <Tab value="schedule" icon={CalendarCheck}>Emploi du temps</Tab>
            <Tab value="documents" icon={FileText}>Documents</Tab>
            <Tab value="payments" icon={DollarSign}>Paiements</Tab>
            <Tab value="meetings" icon={Calendar}>Rendez-vous</Tab>
            <Tab value="events" icon={CalendarDays} count={upcomingEvents.length}>Événements</Tab>
          </Tabs>
        </CardContent>
      </Card>

      <CardContent className="max-w-6xl mx-auto px-4 py-6">
        {/* Dashboard Tab */}
        <TabPanel value="dashboard" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Welcome */}
            <Card className="py-4 border-b border-gray-100">
              <PageHeader
                title={`Bienvenue, ${parentName.split(' ')[0]} !`}
                subtitle="Suivez la scolarite de votre enfant et inscrivez-vous aux evenements de l'ecole."
              />
            </Card>

            {/* Quick stats */}
            {selectedChild && (
              <StatsGrid columns={4}>
                <StatCard
                  icon={Award}
                  label="GPA"
                  value={grades.stats?.gpa?.toFixed(2) || '-'}
                  color="emerald"
                  highlight
                />
                <StatCard
                  icon={GraduationCap}
                  label="Credits ECTS"
                  value={grades.stats?.totalCredits || 0}
                  color="blue"
                  highlight
                />
                <StatCard
                  icon={CheckCircle}
                  label="Assiduité"
                  value={`${attendance.stats?.attendanceRate || 0}%`}
                  color="purple"
                  highlight
                />
                <StatCard
                  icon={DollarSign}
                  label="Paiements"
                  value={`${payments.stats?.paymentProgress || 0}%`}
                  subValue="complété"
                  color="amber"
                  highlight
                />
              </StatsGrid>
            )}

            {/* Children overview */}
            {children.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Mon enfant</CardTitle>
                </CardHeader>
                <CardContent>
                  <Stack gap={0}>
                    {children.map(child => (
                      <ChildCard
                        key={child._id || child.id}
                        child={child}
                        onClick={(c) => {
                          setSelectedChild(c);
                          setActiveTab('grades');
                        }}
                        isSelected={false}
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            ) : (
              <Card className="p-8">
                <EmptyState
                  icon={Users}
                  title="Aucun enfant lie"
                  description="Votre compte n'est pas encore lie a un etudiant. Contactez l'administration."
                />
              </Card>
            )}
          </Stack>
        </TabPanel>

        {/* Grades Tab */}
        <TabPanel value="grades" activeValue={activeTab}>
          <Card>
            <CardHeader>
              <Flex justify="between">
                <CardTitle>Notes - {selectedChild?.firstName} {selectedChild?.lastName}</CardTitle>
                <Button size="sm" variant="secondary" icon={Download}>
                  Exporter PDF
                </Button>
              </Flex>
            </CardHeader>
            <CardContent>
              {selectedChild ? (
                <Stack gap={4}>
                  <StatsGrid cols={4}>
                    <StatCard label="GPA" value={grades.stats?.gpa?.toFixed(2) || '-'} variant="primary" />
                    <StatCard label="Moyenne Générale" value={grades.stats?.average?.toFixed(2) || '-'} />
                    <StatCard label="Modules Validés" value={grades.stats?.passedCount || 0} />
                    <StatCard label="Modules en Cours" value={grades.stats?.inProgressCount || 0} />
                  </StatsGrid>

                  {grades.grades.length > 0 ? (
                    <DataTable
                      columns={gradeColumns}
                      data={grades.grades}
                      variant="compact"
                    />
                  ) : (
                    <EmptyState
                      icon={Award}
                      title="Aucune note"
                      description="Aucune note disponible pour le moment"
                    />
                  )}
                </Stack>
              ) : (
                <EmptyState
                  icon={Users}
                  title="Sélectionnez un enfant"
                  description="Choisissez un enfant pour voir ses notes"
                />
              )}
            </CardContent>
          </Card>
        </TabPanel>

        {/* Attendance Tab */}
        <TabPanel value="attendance" activeValue={activeTab}>
          <Card>
            <CardHeader>
              <CardTitle>Assiduité - {selectedChild?.firstName} {selectedChild?.lastName}</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedChild ? (
                <Stack gap={4}>
                  <StatsGrid cols={4}>
                    <StatCard
                      label="Taux d'assiduité"
                      value={`${attendance.stats?.attendanceRate || 0}%`}
                      variant="success"
                    />
                    <StatCard
                      label="Présences"
                      value={attendance.stats?.presentCount || 0}
                      color="green"
                    />
                    <StatCard
                      label="Absences"
                      value={attendance.stats?.absentCount || 0}
                      color="red"
                    />
                    <StatCard
                      label="Per Diem Total"
                      value={`${attendance.stats?.totalPerdiem || 0} FCFA`}
                      color="blue"
                    />
                  </StatsGrid>

                  <ProgressBar
                    value={attendance.stats?.presentCount || 0}
                    max={attendance.stats?.totalRecords || 1}
                    size="md"
                    color="success"
                  />

                  {attendance.records.length > 0 ? (
                    <DataTable
                      columns={attendanceColumns}
                      data={attendance.records}
                      variant="compact"
                    />
                  ) : (
                    <EmptyState
                      icon={Clock}
                      title="Aucune donnée"
                      description="Aucune donnée d'assiduité disponible"
                    />
                  )}
                </Stack>
              ) : (
                <EmptyState
                  icon={Users}
                  title="Sélectionnez un enfant"
                  description="Choisissez un enfant pour voir son assiduité"
                />
              )}
            </CardContent>
          </Card>
        </TabPanel>

        {/* Schedule Tab */}
        <TabPanel value="schedule" activeValue={activeTab}>
          <Card>
            <CardHeader>
              <CardTitle>Emploi du temps - {selectedChild?.firstName} {selectedChild?.lastName}</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedChild ? (
                schedule.events.length > 0 ? (
                  <Stack gap={4}>
                    {/* Period info */}
                    {schedule.period?.startDate && (
                      <Muted>
                        Semaine du {new Date(schedule.period.startDate).toLocaleDateString('fr-FR')} au{' '}
                        {new Date(schedule.period.endDate).toLocaleDateString('fr-FR')}
                      </Muted>
                    )}

                    {/* Events grouped by day */}
                    {Object.entries(
                      schedule.events.reduce((acc, event) => {
                        const date = new Date(event.date).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long'
                        });
                        if (!acc[date]) acc[date] = [];
                        acc[date].push(event);
                        return acc;
                      }, {})
                    ).map(([date, dayEvents]) => (
                      <Stack gap={3} key={date}>
                        <Title className="text-primary-600 mt-2">{date}</Title>
                        <Stack gap={2}>
                          {dayEvents.map((event, idx) => (
                            <Card key={idx} className="py-3 border-b border-gray-100">
                              <Flex justify="between" align="start">
                                <Stack gap={1} className="flex-1">
                                  <Flex gap={2} align="center">
                                    <Badge variant="info" className="shrink-0">
                                      {event.startTime} - {event.endTime}
                                    </Badge>
                                    <Title>{event.moduleName || event.title}</Title>
                                  </Flex>
                                  {event.moduleCode && (
                                    <Muted>{event.moduleCode} • {event.type}</Muted>
                                  )}
                                  {event.roomName && (
                                    <InfoRow icon={MapPin}>
                                      {event.roomName}
                                      {event.roomBuilding && ` - ${event.roomBuilding}`}
                                    </InfoRow>
                                  )}
                                  {event.teachers && event.teachers.length > 0 && (
                                    <InfoRow icon={User}>
                                      {event.teachers.join(', ')}
                                    </InfoRow>
                                  )}
                                  {event.description && (
                                    <Description className="mt-1">{event.description}</Description>
                                  )}
                                </Stack>
                              </Flex>
                            </Card>
                          ))}
                        </Stack>
                      </Stack>
                    ))}
                  </Stack>
                ) : (
                  <EmptyState
                    icon={CalendarCheck}
                    title="Aucun cours"
                    description="Aucun cours programmé pour cette semaine"
                  />
                )
              ) : (
                <EmptyState
                  icon={Users}
                  title="Sélectionnez un enfant"
                  description="Choisissez un enfant pour voir son emploi du temps"
                />
              )}
            </CardContent>
          </Card>
        </TabPanel>

        {/* Documents Tab */}
        <TabPanel value="documents" activeValue={activeTab}>
          <Card>
            <CardHeader>
              <CardTitle>Documents - {selectedChild?.firstName} {selectedChild?.lastName}</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedChild ? (
                documents.documents.length > 0 ? (
                  <Stack gap={3}>
                    {documents.documents.map(doc => (
                      <Card key={doc._id} className="py-3 border-b border-gray-100">
                        <Flex justify="between" align="center">
                          <Inline gap={3}>
                            <FileText size={14} strokeWidth={1.5} className="text-gray-400" />
                            <Stack gap={1}>
                              <Title>{doc.name}</Title>
                              <Muted>
                                {doc.category} • {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                              </Muted>
                            </Stack>
                          </Inline>
                          <Inline gap={2}>
                            {doc.status && (
                              <Badge variant={doc.status === 'signed' ? 'success' : 'warning'}>
                                {doc.status}
                              </Badge>
                            )}
                            <Button size="sm" variant="secondary" icon={Download}>
                              Télécharger
                            </Button>
                          </Inline>
                        </Flex>
                      </Card>
                    ))}
                  </Stack>
                ) : (
                  <EmptyState
                    icon={FileText}
                    title="Aucun document"
                    description="Aucun document disponible pour le moment"
                  />
                )
              ) : (
                <EmptyState
                  icon={Users}
                  title="Sélectionnez un enfant"
                  description="Choisissez un enfant pour voir ses documents"
                />
              )}
            </CardContent>
          </Card>
        </TabPanel>

        {/* Payments Tab */}
        <TabPanel value="payments" activeValue={activeTab}>
          <Card>
            <CardHeader>
              <CardTitle>Paiements - {selectedChild?.firstName} {selectedChild?.lastName}</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedChild ? (
                <Stack gap={4}>
                  <StatsGrid cols={4}>
                    <StatCard
                      label="Total"
                      value={`${payments.stats?.totalAmount?.toLocaleString() || 0} FCFA`}
                    />
                    <StatCard
                      label="Payé"
                      value={`${payments.stats?.paidAmount?.toLocaleString() || 0} FCFA`}
                      variant="success"
                    />
                    <StatCard
                      label="Restant"
                      value={`${payments.stats?.remainingAmount?.toLocaleString() || 0} FCFA`}
                      variant="warning"
                    />
                    <StatCard
                      label="Progression"
                      value={`${payments.stats?.paymentProgress || 0}%`}
                      variant="info"
                    />
                  </StatsGrid>

                  <ProgressBar
                    value={payments.stats?.paidAmount || 0}
                    max={payments.stats?.totalAmount || 1}
                    size="md"
                    color="success"
                  />

                  {payments.nextPayment && (
                    <Card className="bg-amber-50 border-amber-200">
                      <CardContent>
                        <Flex justify="between" align="center">
                          <Stack gap={1}>
                            <Title>Prochain paiement</Title>
                            <Muted>
                              {payments.nextPayment.description} - {' '}
                              {new Date(payments.nextPayment.dueDate).toLocaleDateString('fr-FR')}
                            </Muted>
                          </Stack>
                          <StatValue
                            value={`${payments.nextPayment.amount?.toLocaleString()} FCFA`}
                            color="amber"
                          />
                        </Flex>
                      </CardContent>
                    </Card>
                  )}

                  {payments.payments.length > 0 ? (
                    <DataTable
                      columns={paymentColumns}
                      data={payments.payments}
                      variant="compact"
                    />
                  ) : (
                    <EmptyState
                      icon={DollarSign}
                      title="Aucun paiement"
                      description="Aucun paiement enregistré"
                    />
                  )}
                </Stack>
              ) : (
                <EmptyState
                  icon={Users}
                  title="Sélectionnez un enfant"
                  description="Choisissez un enfant pour voir ses paiements"
                />
              )}
            </CardContent>
          </Card>
        </TabPanel>

        {/* Meetings Tab */}
        <TabPanel value="meetings" activeValue={activeTab}>
          <Stack gap={4}>
            <Card>
              <CardHeader>
                <Flex justify="between">
                  <CardTitle>Mes demandes de rendez-vous</CardTitle>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={UserPlus}
                    onClick={() => navigate('/parent-portal/meeting-request/new')}
                  >
                    Demander un rendez-vous
                  </Button>
                </Flex>
              </CardHeader>
              <CardContent>
                {meetingRequests.requests.length > 0 ? (
                  <DataTable
                    columns={meetingColumns}
                    data={meetingRequests.requests}
                    variant="compact"
                  />
                ) : (
                  <EmptyState
                    icon={Calendar}
                    title="Aucune demande"
                    description="Vous n'avez pas encore demandé de rendez-vous"
                  />
                )}
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

        {/* Events Tab */}
        <TabPanel value="events" activeValue={activeTab}>
          <Stack gap={6}>
            {/* My registrations */}
            {myRegistrations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Inline gap={2}>
                      <UserCheck size={14} strokeWidth={1.5} className="text-emerald-600" />
                      Mes inscriptions ({myRegistrations.length})
                    </Inline>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Grid columns={3} gap={4}>
                    {myRegistrations.map(event => (
                      <EventCard
                        key={event._id}
                        event={event}
                        myRegistration={event.myRegistration}
                        onRegister={handleRegister}
                        onUnregister={handleUnregister}
                        loading={eventLoading === event._id}
                      />
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            )}

            {/* Available events */}
            <Card>
              <CardHeader>
                <CardTitle>Événements disponibles</CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingEvents.length > 0 ? (
                  <Grid columns={3} gap={4}>
                    {upcomingEvents.map(event => (
                      <EventCard
                        key={event._id}
                        event={event}
                        myRegistration={event.myRegistration}
                        onRegister={handleRegister}
                        onUnregister={handleUnregister}
                        loading={eventLoading === event._id}
                      />
                    ))}
                  </Grid>
                ) : (
                  <EmptyState
                    icon={Calendar}
                    title="Aucun événement disponible"
                    description="Aucun événement disponible pour le moment"
                  />
                )}
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>
      </CardContent>

      {/* Footer */}
      <Card className="border-t border-gray-100 py-4 mt-8">
        <Center className="max-w-6xl mx-auto px-4">
          <Muted>Epitech Africa - Campus Abidjan | Portail Parents</Muted>
        </Center>
      </Card>
      <Toast {...toastProps} />
    </Page>
  );
}
