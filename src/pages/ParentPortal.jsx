/**
 * ParentPortal - Portail Parents
 *
 * Permet aux parents de :
 * - Voir les informations de leur(s) enfant(s) (notes, assiduite)
 * - S'inscrire aux evenements ciblant les parents
 * - Voir les decisions de conseil (si applicable)
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Home, Users, Calendar, Award, Bell, LogOut, ChevronRight,
  Clock, CheckCircle, AlertTriangle, Eye, Mail, User, Phone,
  GraduationCap, TrendingUp, CalendarDays, MapPin, UserPlus,
  UserCheck, X, Zap
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import apiService from '../services/apiService';
import { LoadingSpinner } from '../components/ui';

// RSVP Status config
const RSVP_STATUS = {
  invited: { label: 'Invite', color: 'amber', icon: Mail },
  registered: { label: 'Inscrit', color: 'blue', icon: UserPlus },
  confirmed: { label: 'Confirme', color: 'emerald', icon: UserCheck },
  declined: { label: 'Decline', color: 'red', icon: X },
};

function QuickStatCard({ icon: Icon, label, value, subValue, color }) {
  return (
    <div className="py-4 border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={14} strokeWidth={1.5} className="text-white" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500">{label}</p>
          {subValue && <p className="text-xs text-gray-400">{subValue}</p>}
        </div>
      </div>
    </div>
  );
}

function ChildCard({ child, onClick, isSelected }) {
  return (
    <div
      onClick={() => onClick(child)}
      className={`py-4 border-b border-gray-100 cursor-pointer transition-all ${
        isSelected
          ? 'bg-primary-50'
          : 'hover:bg-gray-50'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 font-medium text-sm">
          {child.firstName?.[0]}{child.lastName?.[0]}
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-gray-900">{child.firstName} {child.lastName}</h4>
          <p className="text-xs text-gray-500">{child.promoName || child.promotion?.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">Matricule: {child.matricule}</p>
        </div>
        <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
      </div>
    </div>
  );
}

function ChildDetailsPanel({ child }) {
  if (!child) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>Selectionnez un enfant pour voir les details</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 py-4 border-b border-gray-100">
        <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 text-lg font-semibold">
          {child.firstName?.[0]}{child.lastName?.[0]}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{child.firstName} {child.lastName}</h3>
          <p className="text-sm text-gray-500">{child.promoName || child.promotion?.name}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="py-4 border-b border-gray-100 text-center">
          <Award size={14} strokeWidth={1.5} className="mx-auto text-emerald-600 mb-2" />
          <p className="text-lg font-semibold text-gray-900">{child.gpa?.toFixed(2) || '-'}</p>
          <p className="text-xs text-gray-500">GPA</p>
        </div>
        <div className="py-4 border-b border-gray-100 text-center">
          <GraduationCap size={14} strokeWidth={1.5} className="mx-auto text-blue-600 mb-2" />
          <p className="text-lg font-semibold text-gray-900">{child.credits || 0}</p>
          <p className="text-xs text-gray-500">Credits ECTS</p>
        </div>
        <div className="py-4 border-b border-gray-100 text-center">
          <Calendar size={14} strokeWidth={1.5} className="mx-auto text-purple-600 mb-2" />
          <p className="text-lg font-semibold text-gray-900">{child.attendanceRate || '-'}%</p>
          <p className="text-xs text-gray-500">Assiduite</p>
        </div>
      </div>

      {/* Recent info */}
      <div className="space-y-3">
        <h4 className="font-medium text-gray-900">Informations</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-3 py-2">
            <Mail size={14} strokeWidth={1.5} className="text-gray-400" />
            <span className="text-sm text-gray-600">{child.email || 'Non renseigne'}</span>
          </div>
          <div className="flex items-center gap-3 py-2">
            <Phone size={14} strokeWidth={1.5} className="text-gray-400" />
            <span className="text-sm text-gray-600">{child.phone || 'Non renseigne'}</span>
          </div>
          <div className="flex items-center gap-3 py-2">
            <User size={14} strokeWidth={1.5} className="text-gray-400" />
            <span className="text-sm text-gray-600">
              Statut: <span className={`font-medium ${
                child.status === 'active' ? 'text-emerald-600' : 'text-gray-600'
              }`}>
                {child.status === 'active' ? 'Actif' : child.status}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Tuition status */}
      {child.tuitionStatus && (
        <div className="py-4 border-b border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3">Situation financiere</h4>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">
              {child.tuitionPaid?.toLocaleString() || 0} / {child.tuitionTotal?.toLocaleString() || 0} FCFA
            </span>
            <span className={`text-xs font-medium ${
              child.tuitionStatus === 'paid' ? 'text-emerald-600' :
              child.tuitionStatus === 'partial' ? 'text-amber-600' : 'text-red-600'
            }`}>
              {child.tuitionStatus === 'paid' ? 'Solde' :
               child.tuitionStatus === 'partial' ? 'Partiel' : 'En retard'}
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full ${
                child.tuitionStatus === 'paid' ? 'bg-emerald-500' :
                child.tuitionStatus === 'partial' ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(100, ((child.tuitionPaid || 0) / (child.tuitionTotal || 1)) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function EventCard({ event, myRegistration, onRegister, onUnregister, loading }) {
  const eventDate = new Date(event.startDate || event.date);
  const isUpcoming = eventDate >= new Date();
  const regStatus = myRegistration?.status ? RSVP_STATUS[myRegistration.status] : null;

  return (
    <div className="border border-gray-100 rounded-lg p-4 hover:border-gray-200 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-medium text-gray-900">{event.name}</h4>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{event.description}</p>
        </div>
        {regStatus && (
          <span className={`text-xs font-medium text-${regStatus.color}-600 flex items-center gap-1`}>
            <regStatus.icon size={14} strokeWidth={1.5} />
            {regStatus.label}
          </span>
        )}
      </div>

      <div className="space-y-1.5 text-xs text-gray-500 mb-4">
        <div className="flex items-center gap-2">
          <CalendarDays size={14} strokeWidth={1.5} className="text-gray-400" />
          <span>
            {eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
          <span>{event.startTime} - {event.endTime}</span>
        </div>
        {(event.location || event.roomName) && (
          <div className="flex items-center gap-2">
            <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
            <span>{event.roomName || event.location}</span>
          </div>
        )}
      </div>

      {isUpcoming && (
        <div className="pt-3 border-t border-gray-100">
          {!myRegistration || myRegistration.status === 'invited' ? (
            <button
              onClick={() => onRegister(event)}
              disabled={loading}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1.5 disabled:opacity-50"
            >
              {loading ? <LoadingSpinner size="sm" /> : <UserPlus size={14} strokeWidth={1.5} />}
              S'inscrire
            </button>
          ) : ['registered', 'confirmed'].includes(myRegistration.status) ? (
            <button
              onClick={() => onUnregister(event)}
              disabled={loading}
              className="text-sm text-gray-500 hover:text-gray-700 font-medium flex items-center gap-1.5 disabled:opacity-50"
            >
              {loading ? <LoadingSpinner size="sm" /> : <X size={14} strokeWidth={1.5} />}
              Se desinscrire
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

export default function ParentPortal() {
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventLoading, setEventLoading] = useState(null);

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
      alert(error.message || 'Erreur lors de l\'inscription');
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
      alert(error.message || 'Erreur lors de la desinscription');
    } finally {
      setEventLoading(null);
    }
  };

  const upcomingEvents = events.filter(e => new Date(e.startDate || e.date) >= new Date());
  const myRegistrations = events.filter(e => e.myRegistration && ['registered', 'confirmed'].includes(e.myRegistration.status));

  const tabs = [
    { id: 'overview', label: 'Accueil', icon: Home },
    { id: 'children', label: 'Mon enfant', icon: Users, count: children.length },
    { id: 'events', label: 'Evenements', icon: Calendar, count: upcomingEvents.length },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-500">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <Zap size={14} strokeWidth={1.5} className="text-primary-600" />
              </div>
              <div>
                <h1 className="text-base font-semibold text-gray-900">Epitech Campus</h1>
                <p className="text-xs text-gray-500">Portail Parents</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-50 rounded-lg relative transition-colors">
                <Bell size={14} strokeWidth={1.5} className="text-gray-500" />
              </button>
              <button
                onClick={logout}
                className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
                title="Deconnexion"
              >
                <LogOut size={14} strokeWidth={1.5} className="text-gray-500" />
              </button>
              <div className="flex items-center gap-2 pl-2 border-l border-gray-100">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{parentName}</p>
                  <p className="text-xs text-gray-500">Parent</p>
                </div>
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 font-medium text-xs">
                  {parentName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1 mt-4 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                <tab.icon size={14} strokeWidth={1.5} />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    activeTab === tab.id ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Welcome */}
            <div className="py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Bienvenue, {parentName.split(' ')[0]} !</h2>
              <p className="text-sm text-gray-500">
                Suivez la scolarite de votre enfant et inscrivez-vous aux evenements de l'ecole.
              </p>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <QuickStatCard
                icon={Users}
                label="Enfant(s)"
                value={children.length}
                color="bg-primary-500"
              />
              <QuickStatCard
                icon={Calendar}
                label="Evenements"
                value={upcomingEvents.length}
                subValue="a venir"
                color="bg-blue-500"
              />
              <QuickStatCard
                icon={UserCheck}
                label="Mes inscriptions"
                value={myRegistrations.length}
                color="bg-emerald-500"
              />
              <QuickStatCard
                icon={Award}
                label="GPA moyen"
                value={selectedChild?.gpa?.toFixed(2) || '-'}
                color="bg-amber-500"
              />
            </div>

            {/* Children overview */}
            {children.length > 0 && (
              <div className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">Mon enfant</h3>
                </div>
                <div className="space-y-0">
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
                </div>
              </div>
            )}

            {children.length === 0 && (
              <div className="border border-gray-100 rounded-lg p-8 text-center">
                <Users size={14} strokeWidth={1.5} className="mx-auto text-gray-300 mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">Aucun enfant lie</h3>
                <p className="text-sm text-gray-500">
                  Votre compte n'est pas encore lie a un etudiant.
                  <br />
                  Contactez l'administration pour effectuer le lien.
                </p>
              </div>
            )}

            {/* Upcoming events preview */}
            {upcomingEvents.length > 0 && (
              <div className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">Prochains evenements</h3>
                  <button
                    onClick={() => setActiveTab('events')}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Voir tous
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                </div>
              </div>
            )}
          </div>
        )}

        {/* Children Tab */}
        {activeTab === 'children' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Children list */}
            <div className="lg:col-span-1">
              <div className="border border-gray-100 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-4">Mes enfants</h3>
                <div className="space-y-0">
                  {children.map(child => (
                    <ChildCard
                      key={child._id || child.id}
                      child={child}
                      onClick={setSelectedChild}
                      isSelected={(selectedChild?._id || selectedChild?.id) === (child._id || child.id)}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Selected child details */}
            <div className="lg:col-span-2">
              <div className="border border-gray-100 rounded-lg p-4">
                <ChildDetailsPanel child={selectedChild} />
              </div>
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            {/* My registrations */}
            {myRegistrations.length > 0 && (
              <div className="border border-gray-100 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <UserCheck size={14} strokeWidth={1.5} className="text-emerald-600" />
                  Mes inscriptions ({myRegistrations.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                </div>
              </div>
            )}

            {/* Available events */}
            <div className="border border-gray-100 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-4">Evenements disponibles</h3>
              {upcomingEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Calendar size={14} strokeWidth={1.5} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-sm">Aucun evenement disponible pour le moment</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-4 mt-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-gray-500">
          Epitech Africa - Campus Abidjan | Portail Parents
        </div>
      </footer>
    </div>
  );
}
