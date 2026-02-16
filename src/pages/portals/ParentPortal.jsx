/**
 * ParentPortal - Portail Parents
 *
 * Permet aux parents de :
 * - Voir les informations de leur(s) enfant(s) (notes, assiduite)
 * - S'inscrire aux evenements ciblant les parents
 * - Voir les decisions de conseil (si applicable)
 */

import React, { useState, useEffect } from 'react';
import { useURLTab } from '../../hooks';
import {
  Home, Users, Calendar, Award, Bell, LogOut, ChevronRight,
  Clock, Mail, User, Phone,
  GraduationCap, CalendarDays, MapPin, UserPlus,
  UserCheck, X, Zap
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
  useToast
} from '../../components/ui';

// RSVP Status config
const RSVP_STATUS = {
  invited: { label: 'Invite', color: 'amber', variant: 'warning', icon: Mail },
  registered: { label: 'Inscrit', color: 'blue', variant: 'info', icon: UserPlus },
  confirmed: { label: 'Confirme', color: 'emerald', variant: 'success', icon: UserCheck },
  declined: { label: 'Decline', color: 'red', variant: 'error', icon: X },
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

function ChildDetailsPanel({ child }) {
  if (!child) {
    return (
      <Center className="h-64">
        <Description>Selectionnez un enfant pour voir les details</Description>
      </Center>
    );
  }

  const tuitionPercentage = child.tuitionTotal
    ? Math.min(100, ((child.tuitionPaid || 0) / child.tuitionTotal) * 100)
    : 0;

  const tuitionColor = child.tuitionStatus === 'paid' ? 'success'
    : child.tuitionStatus === 'partial' ? 'warning' : 'danger';

  return (
    <Stack gap={6}>
      {/* Header */}
      <Flex gap={4} className="py-4 border-b border-gray-100">
        <Avatar
          firstName={child.firstName}
          lastName={child.lastName}
          size="lg"
          shape="square"
          className="bg-primary-100 text-primary-600"
        />
        <Stack gap={1}>
          <PageHeader
            title={`${child.firstName} ${child.lastName}`}
            subtitle={child.promoName || child.promotion?.name}
          />
        </Stack>
      </Flex>

      {/* Stats */}
      <Grid columns={3} gap={4}>
        <Card className="py-4 border-b border-gray-100 text-center">
          <Center className="mb-2">
            <Award size={14} strokeWidth={1.5} className="text-emerald-600" />
          </Center>
          <StatValue value={child.gpa?.toFixed(2) || '-'} label="GPA" color="green" />
        </Card>
        <Card className="py-4 border-b border-gray-100 text-center">
          <Center className="mb-2">
            <GraduationCap size={14} strokeWidth={1.5} className="text-blue-600" />
          </Center>
          <StatValue value={child.credits || 0} label="Credits ECTS" color="primary" />
        </Card>
        <Card className="py-4 border-b border-gray-100 text-center">
          <Center className="mb-2">
            <Calendar size={14} strokeWidth={1.5} className="text-purple-600" />
          </Center>
          <StatValue value={`${child.attendanceRate || '-'}%`} label="Assiduite" color="purple" />
        </Card>
      </Grid>

      {/* Recent info */}
      <Stack gap={3}>
        <Title>Informations</Title>
        <Stack gap={2}>
          <InfoRow icon={Mail}>{child.email || 'Non renseigne'}</InfoRow>
          <InfoRow icon={Phone}>{child.phone || 'Non renseigne'}</InfoRow>
          <InfoRow icon={User}>
            Statut:{' '}
            <Badge variant={child.status === 'active' ? 'success' : 'default'}>
              {child.status === 'active' ? 'Actif' : child.status}
            </Badge>
          </InfoRow>
        </Stack>
      </Stack>

      {/* Tuition status */}
      {child.tuitionStatus && (
        <Card className="py-4 border-b border-gray-100">
          <Stack gap={3}>
            <Title>Situation financiere</Title>
            <Flex justify="between">
              <Muted>
                {child.tuitionPaid?.toLocaleString() || 0} / {child.tuitionTotal?.toLocaleString() || 0} FCFA
              </Muted>
              <Badge variant={tuitionColor}>
                {child.tuitionStatus === 'paid' ? 'Solde' :
                 child.tuitionStatus === 'partial' ? 'Partiel' : 'En retard'}
              </Badge>
            </Flex>
            <ProgressBar
              value={child.tuitionPaid || 0}
              max={child.tuitionTotal || 1}
              size="sm"
              color={tuitionColor}
            />
          </Stack>
        </Card>
      )}
    </Stack>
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
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useURLTab('overview');
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventLoading, setEventLoading] = useState(null);
  const { toastProps, showToast } = useToast();

  // Parent info from user
  const parentName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.name || user?.email || 'Parent';

  // Fetch children and events on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch children linked to this parent via dedicated API endpoint
        const myChildren = await apiService.get('/parents/children') || [];
        setChildren(myChildren);

        if (myChildren.length > 0) {
          setSelectedChild(myChildren[0]);
        }

        // Fetch events available for parents
        const parentEmail = user?.email;
        const eventsResponse = await apiService.get('/events/portal/available', {
          contactType: 'parent',
          email: parentEmail,
        });
        setEvents(eventsResponse || []);
      } catch (error) {
        console.error('Error fetching parent data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.email]);

  const handleRegister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/portal-register`, {
        email: user?.email,
        firstName: user?.firstName,
        lastName: user?.lastName,
        contactType: 'parent',
      });
      // Refresh events
      const eventsResponse = await apiService.get('/events/portal/available', {
        contactType: 'parent',
        email: user?.email,
      });
      setEvents(eventsResponse || []);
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
      // Refresh events
      const eventsResponse = await apiService.get('/events/portal/available', {
        contactType: 'parent',
        email: user?.email,
      });
      setEvents(eventsResponse || []);
    } catch (error) {
      console.error('Error unregistering:', error);
      showToast(error.message || 'Erreur lors de la desinscription', 'error');
    } finally {
      setEventLoading(null);
    }
  };

  const upcomingEvents = events.filter(e => new Date(e.startDate || e.date) >= new Date());
  const myRegistrations = events.filter(e => e.myRegistration && ['registered', 'confirmed'].includes(e.myRegistration.status));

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
            <Tab value="overview" icon={Home}>Accueil</Tab>
            <Tab value="children" icon={Users} count={children.length}>Mon enfant</Tab>
            <Tab value="events" icon={Calendar} count={upcomingEvents.length}>Evenements</Tab>
          </Tabs>
        </CardContent>
      </Card>

      <CardContent className="max-w-6xl mx-auto px-4 py-6">
        {/* Overview Tab */}
        <TabPanel value="overview" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Welcome */}
            <Card className="py-4 border-b border-gray-100">
              <PageHeader
                title={`Bienvenue, ${parentName.split(' ')[0]} !`}
                subtitle="Suivez la scolarite de votre enfant et inscrivez-vous aux evenements de l'ecole."
              />
            </Card>

            {/* Quick stats */}
            <StatsGrid columns={4}>
              <StatCard
                icon={Users}
                label="Enfant(s)"
                value={children.length}
                color="primary"
                highlight
              />
              <StatCard
                icon={Calendar}
                label="Evenements"
                value={upcomingEvents.length}
                subValue="a venir"
                color="primary"
                highlight
              />
              <StatCard
                icon={UserCheck}
                label="Mes inscriptions"
                value={myRegistrations.length}
                color="green"
                highlight
              />
              <StatCard
                icon={Award}
                label="GPA moyen"
                value={selectedChild?.gpa?.toFixed(2) || '-'}
                color="amber"
                highlight
              />
            </StatsGrid>

            {/* Children overview */}
            {children.length > 0 && (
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
                          setActiveTab('children');
                        }}
                        isSelected={false}
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {children.length === 0 && (
              <Card className="p-8">
                <EmptyState
                  icon={Users}
                  title="Aucun enfant lie"
                  description="Votre compte n'est pas encore lie a un etudiant. Contactez l'administration pour effectuer le lien."
                />
              </Card>
            )}

            {/* Upcoming events preview */}
            {upcomingEvents.length > 0 && (
              <Card>
                <CardHeader>
                  <Flex justify="between">
                    <CardTitle>Prochains evenements</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab('events')}
                    >
                      Voir tous
                    </Button>
                  </Flex>
                </CardHeader>
                <CardContent>
                  <Grid columns={2} gap={4}>
                    {upcomingEvents.slice(0, 2).map(event => (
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
          </Stack>
        </TabPanel>

        {/* Children Tab */}
        <TabPanel value="children" activeValue={activeTab}>
          <Grid columns={3} gap={6}>
            {/* Children list */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Mes enfants</CardTitle>
              </CardHeader>
              <CardContent>
                <Stack gap={0}>
                  {children.map(child => (
                    <ChildCard
                      key={child._id || child.id}
                      child={child}
                      onClick={setSelectedChild}
                      isSelected={(selectedChild?._id || selectedChild?.id) === (child._id || child.id)}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>

            {/* Selected child details */}
            <Card className="lg:col-span-2">
              <CardContent>
                <ChildDetailsPanel child={selectedChild} />
              </CardContent>
            </Card>
          </Grid>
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
                <CardTitle>Evenements disponibles</CardTitle>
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
                    title="Aucun evenement disponible"
                    description="Aucun evenement disponible pour le moment"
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
