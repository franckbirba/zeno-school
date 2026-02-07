import React, { useState, useMemo, useEffect } from 'react';
import {
  Home, BookOpen, Calendar, Award, DollarSign,
  Bell, LogOut, ChevronRight, Clock, CheckCircle,
  TrendingUp, FileText, Download, Mail,
  GraduationCap, Target, Zap, CalendarDays, MapPin,
  UserPlus, UserCheck, X
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useApiStore } from '../../store/apiStore';
import apiService from '../../services/apiService';
import DocumentUpload from '../shared/DocumentUpload';
import { getApiUrl } from '../../config/api';
import { Text, Heading, Caption, Small, Strong, Label } from '../../components/ui';
import {
  Page,
  PageHeader,
  SectionHeader,
  Stack,
  Grid,
  Flex,
  Inline,
  Center,
  Divider,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  StatCard,
  StatsGrid,
  Badge,
  Button,
  IconButton,
  Tabs,
  Tab,
  TabPanel,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  CircularProgress,
  ProgressBar,
  EmptyState,
  LoadingSpinner,
  Avatar,
  InfoRow,
  LabelValue,
  Title,
  Muted,
  Description
} from '../../components/ui';

// RSVP Status config for events
const RSVP_STATUS = {
  invited: { label: 'Invite', color: 'amber', icon: Mail },
  registered: { label: 'Inscrit', color: 'blue', icon: UserPlus },
  confirmed: { label: 'Confirme', color: 'emerald', icon: UserCheck },
  declined: { label: 'Decline', color: 'red', icon: X },
};

function ProgressRing({ value, max, size = 120, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percent = (value / max) * 100;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <Center className="relative" style={{ width: size, height: size }}>
      <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="text-gray-100"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className="text-primary-500"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <Stack gap={0} className="absolute inset-0 items-center justify-center">
        <Text variant="stat">{percent.toFixed(0)}%</Text>
        <Muted>{value}/{max}</Muted>
      </Stack>
    </Center>
  );
}

function ModuleProgressCard({ module, grade, status }) {
  const statusStyles = {
    completed: { text: 'text-emerald-600', label: 'Valide' },
    in_progress: { text: 'text-blue-600', label: 'En cours' },
    upcoming: { text: 'text-gray-500', label: 'A venir' },
    failed: { text: 'text-red-600', label: 'Non valide' },
  };

  const style = statusStyles[status] || statusStyles.upcoming;

  return (
    <Card bordered>
      <Flex justify="between" align="start" className="mb-2">
        <Inline gap={2}>
          <BookOpen size={14} strokeWidth={1.5} className="text-gray-400" />
          <Stack gap={0}>
            <Title>{module.name}</Title>
            <Muted>{module.code}</Muted>
          </Stack>
        </Inline>
        <Caption className={style.text}>
          {style.label}
        </Caption>
      </Flex>
      <Flex justify="between" align="center" className="mt-3">
        <Muted>{module.credits} credits ECTS</Muted>
        {grade !== null && grade !== undefined && (
          <Strong className={grade >= 10 ? 'text-emerald-600' : 'text-red-600'}>
            {grade.toFixed(1)}/20
          </Strong>
        )}
      </Flex>
    </Card>
  );
}

function AttendanceCalendar({ attendance }) {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const statusColors = {
    P: 'bg-emerald-500',
    A: 'bg-red-500',
    R: 'bg-amber-500',
    J: 'bg-blue-500',
  };

  return (
    <Stack gap={1}>
      <Grid columns={1} className="grid-cols-7 gap-1">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
          <Center key={i} className="py-1"><Caption>{day}</Caption></Center>
        ))}
      </Grid>
      <Grid columns={1} className="grid-cols-7 gap-1">
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const record = attendance.find(a => a.date === dateStr);
          const isWeekend = new Date(today.getFullYear(), today.getMonth(), day).getDay() % 6 === 0;

          return (
            <Center
              key={day}
              className={`aspect-square rounded-lg text-xs font-medium ${
                isWeekend ? 'bg-gray-100 text-gray-300' :
                record ? `${statusColors[record.status]} text-white` :
                day > today.getDate() ? 'bg-gray-100 text-gray-300' :
                'bg-gray-100 text-gray-400'
              }`}
            >
              {day}
            </Center>
          );
        })}
      </Grid>
    </Stack>
  );
}

function EventCard({ event }) {
  const typeTextColors = {
    academic: 'text-blue-600',
    event: 'text-violet-600',
    deadline: 'text-red-600',
    jpo: 'text-emerald-600',
  };

  return (
    <Flex justify="between" align="start" className="py-3 border-b border-gray-100 last:border-0">
      <Stack gap={1}>
        <Text variant="value" className={typeTextColors[event.type] || ''}>{event.title}</Text>
        <Muted>{event.description}</Muted>
      </Stack>
      <Stack gap={0} className="text-right">
        <Small className="font-medium text-gray-600">
          {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </Small>
        <Muted>{event.startTime}</Muted>
      </Stack>
    </Flex>
  );
}

function PortalEventCard({ event, onRegister, onUnregister, loading }) {
  const eventDate = new Date(event.startDate || event.date);
  const regStatus = event.myRegistration?.status ? RSVP_STATUS[event.myRegistration.status] : null;
  const RegIcon = regStatus?.icon;
  const isRegistered = event.myRegistration && ['registered', 'confirmed'].includes(event.myRegistration.status);

  return (
    <Card bordered>
      <Flex justify="between" align="start" className="mb-2">
        <Stack gap={1}>
          <Title>{event.name}</Title>
          <Description className="line-clamp-2">{event.description}</Description>
        </Stack>
        {regStatus && (
          <Inline gap={1} className={`text-${regStatus.color}-600`}>
            {RegIcon && <RegIcon size={14} strokeWidth={1.5} />}
            <Caption>{regStatus.label}</Caption>
          </Inline>
        )}
      </Flex>
      <Stack gap={1} className="mb-4">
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
      {!isRegistered ? (
        <Button
          variant="ghost"
          icon={loading ? null : UserPlus}
          onClick={onRegister}
          disabled={loading}
        >
          {loading ? <LoadingSpinner size="sm" /> : null}
          S'inscrire
        </Button>
      ) : (
        <Button
          variant="ghost"
          icon={loading ? null : X}
          onClick={onUnregister}
          disabled={loading}
        >
          {loading ? <LoadingSpinner size="sm" /> : null}
          Se desinscrire
        </Button>
      )}
    </Card>
  );
}

export default function StudentPortal() {
  const { user, logout } = useAuthStore();
  const {
    students,
    modules,
    grades,
    attendance,
    events,
    payments,
    fetchStudents,
    fetchModules,
    fetchGrades,
    fetchAttendance,
    fetchEvents,
    fetchPayments,
  } = useApiStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [studentData, setStudentData] = useState(null);
  const [portalEvents, setPortalEvents] = useState([]);
  const [eventLoading, setEventLoading] = useState(null);

  // Load all data from API on mount
  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    fetchAttendance();
    fetchEvents();
    fetchPayments();
  }, [fetchStudents, fetchModules, fetchGrades, fetchAttendance, fetchEvents, fetchPayments]);

  // Get current student data
  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];

  // Fetch student data with documents
  useEffect(() => {
    if (student?.id) {
      fetchStudentData();
    }
  }, [student?.id]);

  const fetchStudentData = async () => {
    try {
      const response = await fetch(`${getApiUrl()}/students/${student.id}`);
      if (response.ok) {
        const data = await response.json();
        setStudentData(data);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  // Fetch portal events
  const fetchPortalEvents = async () => {
    try {
      const eventsData = await apiService.get('/events/portal/available', {
        contactType: 'student',
        promotionId: student?.promotionId || student?.promotion?._id,
        email: student?.email || user?.email,
      });
      setPortalEvents(eventsData || []);
    } catch (error) {
      console.error('Error fetching portal events:', error);
    }
  };

  useEffect(() => {
    if (student) {
      fetchPortalEvents();
    }
  }, [student?.id]);

  const handleEventRegister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/portal-register`, {
        email: student?.email || user?.email,
        firstName: student?.firstName,
        lastName: student?.lastName,
        contactType: 'student',
      });
      await fetchPortalEvents();
    } catch (error) {
      console.error('Error registering:', error);
      alert(error.message || 'Erreur lors de l\'inscription');
    } finally {
      setEventLoading(null);
    }
  };

  const handleEventUnregister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/unregister`, {
        email: student?.email || user?.email,
      });
      await fetchPortalEvents();
    } catch (error) {
      console.error('Error unregistering:', error);
      alert(error.message || 'Erreur lors de la desinscription');
    } finally {
      setEventLoading(null);
    }
  };

  // Get student's grades and attendance
  const studentGrades = grades.filter(g => g.studentId === student?.id);
  const studentAttendance = attendance.filter(a => a.studentId === student?.id);
  const studentPayments = payments.filter(p => p.studentId === student?.id);

  // Calculate stats
  const avgGrade = studentGrades.length > 0
    ? studentGrades.reduce((sum, g) => sum + g.grade, 0) / studentGrades.length
    : 0;

  const attendanceStats = useMemo(() => {
    const result = { P: 0, A: 0, R: 0, J: 0, total: 0 };
    studentAttendance.forEach(a => {
      if (result[a.status] !== undefined) {
        result[a.status]++;
        result.total++;
      }
    });
    result.rate = result.total > 0 ? Math.round((result.P / result.total) * 100) : 0;
    return result;
  }, [studentAttendance]);

  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date()).slice(0, 4);

  const tabs = [
    { id: 'overview', label: 'Accueil', icon: Home },
    { id: 'modules', label: 'Modules', icon: BookOpen },
    { id: 'grades', label: 'Notes', icon: Award },
    { id: 'attendance', label: 'Assiduite', icon: Calendar },
    { id: 'events', label: 'Evenements', icon: CalendarDays },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'finance', label: 'Finances', icon: DollarSign },
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  if (!student) {
    return (
      <Center className="min-h-screen bg-gray-50">
        <Muted>Chargement...</Muted>
      </Center>
    );
  }

  return (
    <Page className="min-h-screen bg-gray-100 !space-y-0">
      {/* Header */}
      <Card className="bg-primary-500 text-white rounded-none">
        <CardContent className="max-w-6xl mx-auto px-4 py-6">
          <Flex justify="between" align="center">
            <Inline gap={4}>
              <Center className="w-12 h-12 bg-white/20 rounded-2xl">
                <Zap size={24} strokeWidth={1.75} />
              </Center>
              <Stack gap={0}>
                <Strong className="text-xl text-white">Epitech Campus</Strong>
                <Small className="text-primary-200">Portail Etudiant</Small>
              </Stack>
            </Inline>
            <Inline gap={3}>
              <IconButton
                icon={Bell}
                variant="ghost"
                className="text-white hover:bg-white/10 relative"
              />
              <IconButton
                icon={LogOut}
                variant="ghost"
                className="text-white hover:bg-white/10"
                onClick={logout}
                title="Deconnexion"
              />
              <Inline gap={3} className="pl-3 border-l border-white/20">
                <Stack gap={0} className="text-right hidden sm:block">
                  <Text variant="value" className="text-white">{student.firstName} {student.lastName}</Text>
                  <Caption className="text-primary-200">{student.promoName}</Caption>
                </Stack>
                <Avatar
                  firstName={student.firstName}
                  lastName={student.lastName}
                  size="md"
                  shape="square"
                  className="bg-white text-primary-600"
                />
              </Inline>
            </Inline>
          </Flex>

          {/* Navigation */}
          <Inline gap={1} className="mt-6 overflow-x-auto pb-2">
            {tabs.map(tab => (
              <Button
                key={tab.id}
                variant="ghost"
                icon={tab.icon}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-xl ${
                  activeTab === tab.id
                    ? 'bg-white text-primary-600 hover:bg-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </Button>
            ))}
          </Inline>
        </CardContent>
      </Card>

      <CardContent className="max-w-6xl mx-auto px-4 py-8">
        {/* Overview Tab */}
        <TabPanel value="overview" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Welcome banner */}
            <Card className="bg-primary-500 rounded-2xl p-6 text-white">
              <CardContent>
                <Heading level={2} className="text-white mb-2">Bonjour, {student.firstName} !</Heading>
                <Text variant="body" className="text-primary-100">
                  Voici un apercu de ta progression. Continue comme ca !
                </Text>
              </CardContent>
            </Card>

            {/* Quick stats */}
            <StatsGrid columns={4}>
              <StatCard
                icon={Award}
                label="GPA Actuel"
                value={student.gpa.toFixed(2)}
                color="primary"
              />
              <StatCard
                icon={Target}
                label="Credits ECTS"
                value={student.credits}
                subValue={`sur ${student.totalCredits}`}
                color="purple"
              />
              <StatCard
                icon={Calendar}
                label="Presence"
                value={`${attendanceStats.rate}%`}
                color="green"
              />
              <StatCard
                icon={CheckCircle}
                label="Modules valides"
                value={studentGrades.filter(g => g.grade >= 10).length}
                color="amber"
              />
            </StatsGrid>

            <Grid columns={3} gap={6}>
              {/* Progress */}
              <Card bordered className="lg:col-span-2 p-6">
                <CardHeader>
                  <Title>Progression academique</Title>
                </CardHeader>
                <CardContent>
                  <Flex gap={8} align="center">
                    <ProgressRing value={student.credits} max={student.totalCredits} />
                    <Stack gap={4} className="flex-1">
                      <Stack gap={1}>
                        <Flex justify="between">
                          <Muted>Credits valides</Muted>
                          <Small className="font-medium">{student.credits}/{student.totalCredits}</Small>
                        </Flex>
                        <ProgressBar value={student.credits} max={student.totalCredits} size="sm" />
                      </Stack>
                      <Grid columns={2} gap={4}>
                        <LabelValue
                          label="Annee en cours"
                          value={`Tek${student.promoName.includes('Tek1') ? '1' : student.promoName.includes('Tek2') ? '2' : '3'}`}
                        />
                        <LabelValue
                          label="Moyenne generale"
                          value={`${avgGrade.toFixed(1)}/20`}
                        />
                      </Grid>
                    </Stack>
                  </Flex>
                </CardContent>
              </Card>

              {/* Upcoming events */}
              <Card bordered className="p-6">
                <CardHeader>
                  <Title>Prochains evenements</Title>
                </CardHeader>
                <CardContent>
                  {upcomingEvents.length > 0 ? (
                    <Stack gap={0}>
                      {upcomingEvents.map(event => (
                        <EventCard key={event.id} event={event} />
                      ))}
                    </Stack>
                  ) : (
                    <Center className="py-4">
                      <Muted>Aucun evenement a venir</Muted>
                    </Center>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Recent modules */}
            <Card bordered className="p-6">
              <CardHeader>
                <Flex justify="between" align="center">
                  <Title>Modules recents</Title>
                  <Button variant="ghost" icon={ChevronRight} iconPosition="right">
                    Voir tous
                  </Button>
                </Flex>
              </CardHeader>
              <CardContent>
                <Grid columns={3} gap={4}>
                  {modules.slice(0, 3).map(module => {
                    const grade = studentGrades.find(g => g.moduleId === module.id);
                    return (
                      <ModuleProgressCard
                        key={module.id}
                        module={module}
                        grade={grade?.grade}
                        status={grade ? (grade.grade >= 10 ? 'completed' : 'failed') : 'in_progress'}
                      />
                    );
                  })}
                </Grid>
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

        {/* Modules Tab */}
        <TabPanel value="modules" activeValue={activeTab}>
          <Stack gap={6}>
            <Card bordered className="p-6">
              <CardHeader>
                <Title>Mes Modules</Title>
              </CardHeader>
              <CardContent>
                <Grid columns={2} gap={4}>
                  {modules.map(module => {
                    const grade = studentGrades.find(g => g.moduleId === module.id);
                    return (
                      <ModuleProgressCard
                        key={module.id}
                        module={module}
                        grade={grade?.grade}
                        status={grade ? (grade.grade >= 10 ? 'completed' : 'failed') : 'upcoming'}
                      />
                    );
                  })}
                </Grid>
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

        {/* Grades Tab */}
        <TabPanel value="grades" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Summary */}
            <Grid columns={3} gap={4}>
              <StatCard
                label="Moyenne generale"
                value={avgGrade.toFixed(2)}
                subValue="sur 20"
                color="primary"
                highlight
              />
              <Card bordered className="p-5">
                <LabelValue
                  label="Modules valides"
                  value={
                    <span className="text-emerald-600">
                      <Text variant="stat" className="text-emerald-600">
                        {studentGrades.filter(g => g.grade >= 10).length}
                      </Text>
                      <Caption className="ml-1">sur {studentGrades.length}</Caption>
                    </span>
                  }
                />
              </Card>
              <Card bordered className="p-5">
                <LabelValue
                  label="Credits obtenus"
                  value={
                    <span className="text-primary-600">
                      <Text variant="stat" className="text-primary-600">
                        {student.credits}
                      </Text>
                      <Caption className="ml-1">ECTS</Caption>
                    </span>
                  }
                />
              </Card>
            </Grid>

            {/* Grades table */}
            <Card bordered className="overflow-hidden">
              <CardHeader className="p-5 border-b border-gray-100">
                <Title>Mes notes</Title>
              </CardHeader>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Module</TableHeader>
                    <TableHeader align="center">Credits</TableHeader>
                    <TableHeader align="center">Note</TableHeader>
                    <TableHeader align="center">Statut</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {studentGrades.map((grade) => {
                    const module = modules.find(m => m.id === grade.moduleId);
                    return (
                      <TableRow key={grade.id}>
                        <TableCell>
                          <Stack gap={0}>
                            <Text variant="value">{module?.name}</Text>
                            <Muted>{module?.code}</Muted>
                          </Stack>
                        </TableCell>
                        <TableCell align="center" muted>{module?.credits}</TableCell>
                        <TableCell align="center">
                          <Strong className={`text-lg ${grade.grade >= 10 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {grade.grade.toFixed(1)}
                          </Strong>
                        </TableCell>
                        <TableCell align="center">
                          <Badge variant={grade.grade >= 10 ? 'success' : 'error'}>
                            {grade.grade >= 10 ? 'Valide' : 'Non valide'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </Stack>
        </TabPanel>

        {/* Attendance Tab */}
        <TabPanel value="attendance" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Stats */}
            <StatsGrid columns={4}>
              <Card bordered className="p-4 text-center">
                <Text variant="stat" className="text-emerald-600 block">{attendanceStats.P}</Text>
                <Muted>Present</Muted>
              </Card>
              <Card bordered className="p-4 text-center">
                <Text variant="stat" className="text-amber-600 block">{attendanceStats.R}</Text>
                <Muted>Retard</Muted>
              </Card>
              <Card bordered className="p-4 text-center">
                <Text variant="stat" className="text-red-600 block">{attendanceStats.A}</Text>
                <Muted>Absent</Muted>
              </Card>
              <Card bordered className="p-4 text-center">
                <Text variant="stat" className="text-blue-600 block">{attendanceStats.J}</Text>
                <Muted>Justifie</Muted>
              </Card>
            </StatsGrid>

            {/* Calendar */}
            <Card bordered className="p-6">
              <CardHeader>
                <Title>Calendrier du mois</Title>
              </CardHeader>
              <CardContent>
                <AttendanceCalendar attendance={studentAttendance} />
                <Inline gap={6} className="mt-6 justify-center">
                  <Inline gap={2}>
                    <span className="w-3 h-3 bg-emerald-500 rounded" />
                    <Muted>Present</Muted>
                  </Inline>
                  <Inline gap={2}>
                    <span className="w-3 h-3 bg-amber-500 rounded" />
                    <Muted>Retard</Muted>
                  </Inline>
                  <Inline gap={2}>
                    <span className="w-3 h-3 bg-red-500 rounded" />
                    <Muted>Absent</Muted>
                  </Inline>
                  <Inline gap={2}>
                    <span className="w-3 h-3 bg-blue-500 rounded" />
                    <Muted>Justifie</Muted>
                  </Inline>
                </Inline>
              </CardContent>
            </Card>

            {/* Rate */}
            <Card className="bg-emerald-500 rounded-lg p-5 text-white">
              <Flex justify="between" align="center">
                <Stack gap={1}>
                  <Caption className="text-emerald-100">Taux de presence global</Caption>
                  <Text variant="stat" className="text-white">{attendanceStats.rate}%</Text>
                  <Caption className="text-emerald-100">
                    {attendanceStats.rate >= 80 ? 'Excellent !' : attendanceStats.rate >= 60 ? 'Peut mieux faire' : 'Attention !'}
                  </Caption>
                </Stack>
                <Calendar size={14} strokeWidth={1.5} />
              </Flex>
            </Card>
          </Stack>
        </TabPanel>

        {/* Documents Tab */}
        <TabPanel value="documents" activeValue={activeTab}>
          <Stack gap={6}>
            <Card bordered className="p-6">
              <CardHeader>
                <Title>Mes Documents administratifs</Title>
                <Description className="mt-1">
                  Televersez et gerez vos documents administratifs requis pour votre dossier etudiant.
                </Description>
              </CardHeader>
              <CardContent className="mt-4">
                {studentData && (
                  <DocumentUpload
                    entityId={student?.id}
                    entityType="student"
                    documents={studentData.documents || []}
                    onUpload={() => fetchStudentData()}
                    onRefresh={fetchStudentData}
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
            {portalEvents.filter(e => e.myRegistration && ['registered', 'confirmed'].includes(e.myRegistration.status)).length > 0 && (
              <Card bordered className="p-6">
                <CardHeader>
                  <Inline gap={2}>
                    <UserCheck size={14} strokeWidth={1.5} className="text-emerald-600" />
                    <Title>Mes inscriptions</Title>
                  </Inline>
                </CardHeader>
                <CardContent>
                  <Grid columns={2} gap={4}>
                    {portalEvents
                      .filter(e => e.myRegistration && ['registered', 'confirmed'].includes(e.myRegistration.status))
                      .map(event => (
                        <PortalEventCard
                          key={event._id}
                          event={event}
                          onUnregister={() => handleEventUnregister(event)}
                          loading={eventLoading === event._id}
                        />
                      ))}
                  </Grid>
                </CardContent>
              </Card>
            )}

            {/* Available events */}
            <Card bordered className="p-6">
              <CardHeader>
                <Title>Evenements disponibles</Title>
              </CardHeader>
              <CardContent>
                {portalEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length > 0 ? (
                  <Grid columns={2} gap={4}>
                    {portalEvents
                      .filter(e => new Date(e.startDate || e.date) >= new Date())
                      .map(event => (
                        <PortalEventCard
                          key={event._id}
                          event={event}
                          onRegister={() => handleEventRegister(event)}
                          onUnregister={() => handleEventUnregister(event)}
                          loading={eventLoading === event._id}
                        />
                      ))}
                  </Grid>
                ) : (
                  <EmptyState
                    icon={CalendarDays}
                    title="Aucun evenement disponible"
                    description="Aucun evenement disponible pour le moment"
                  />
                )}
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

        {/* Finance Tab */}
        <TabPanel value="finance" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Summary */}
            <Card className="bg-amber-500 rounded-lg p-5 text-white">
              <Flex justify="between" align="center">
                <Stack gap={1}>
                  <Caption className="text-amber-100">Situation financiere</Caption>
                  <Strong className="text-lg text-white">
                    {student.tuitionStatus === 'paid' ? 'Scolarite soldee' :
                     student.tuitionStatus === 'partial' ? 'Paiement partiel' : 'Paiement en retard'}
                  </Strong>
                </Stack>
                <Badge
                  variant={
                    student.tuitionStatus === 'paid' ? 'success-solid' :
                    student.tuitionStatus === 'partial' ? 'warning-solid' : 'error-solid'
                  }
                >
                  {student.tuitionStatus === 'paid' ? 'Solde' :
                   student.tuitionStatus === 'partial' ? 'Partiel' : 'En retard'}
                </Badge>
              </Flex>
            </Card>

            {/* Details */}
            <Grid columns={3} gap={4}>
              <Card bordered className="p-5">
                <LabelValue
                  label="Scolarite totale"
                  value={<Strong className="text-xl">{formatCurrency(student.tuitionTotal)}</Strong>}
                />
              </Card>
              <Card bordered className="p-5">
                <LabelValue
                  label="Montant paye"
                  value={<Strong className="text-xl text-emerald-600">{formatCurrency(student.tuitionPaid)}</Strong>}
                />
              </Card>
              <Card bordered className="p-5">
                <LabelValue
                  label="Reste a payer"
                  value={<Strong className="text-xl text-red-600">{formatCurrency(student.tuitionTotal - student.tuitionPaid)}</Strong>}
                />
              </Card>
            </Grid>

            {/* Progress */}
            <Card bordered className="p-5">
              <CardHeader>
                <Title>Progression des paiements</Title>
              </CardHeader>
              <CardContent>
                <ProgressBar
                  value={student.tuitionPaid}
                  max={student.tuitionTotal}
                  color="success"
                  size="md"
                  showLabel
                  label=""
                />
                <Flex justify="between" className="mt-2">
                  <Muted>0 FCFA</Muted>
                  <Small className="text-primary-600">
                    {((student.tuitionPaid / student.tuitionTotal) * 100).toFixed(0)}% paye
                  </Small>
                  <Muted>{formatCurrency(student.tuitionTotal)}</Muted>
                </Flex>
              </CardContent>
            </Card>

            {/* Payment history */}
            <Card bordered className="p-5">
              <CardHeader>
                <Flex justify="between" align="center">
                  <Title>Historique des paiements</Title>
                  <Button variant="ghost" icon={Download}>
                    Telecharger releve
                  </Button>
                </Flex>
              </CardHeader>
              <CardContent>
                {studentPayments.length > 0 ? (
                  <Stack gap={0}>
                    {studentPayments.map((payment, index) => (
                      <Flex
                        key={payment.id}
                        justify="between"
                        align="center"
                        className={`py-3 ${index !== studentPayments.length - 1 ? 'border-b border-gray-100' : ''}`}
                      >
                        <Inline gap={2}>
                          <DollarSign size={14} strokeWidth={1.5} className="text-gray-400" />
                          <Stack gap={0}>
                            <Text variant="value">{payment.reference}</Text>
                            <Muted>
                              {new Date(payment.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </Muted>
                          </Stack>
                        </Inline>
                        <Strong className="text-emerald-600">{formatCurrency(payment.amount)}</Strong>
                      </Flex>
                    ))}
                  </Stack>
                ) : (
                  <EmptyState
                    title="Aucun paiement enregistre"
                  />
                )}
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>
      </CardContent>

      {/* Footer */}
      <Card className="bg-gray-50 py-6 mt-8 rounded-none">
        <Center>
          <Muted>2026 Epitech Africa - Campus Abidjan | Portail Etudiant</Muted>
        </Center>
      </Card>
    </Page>
  );
}
