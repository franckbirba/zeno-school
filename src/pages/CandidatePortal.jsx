import React, { useState, useEffect } from 'react';
import { LogOut, User, CheckCircle, Circle, Clock, FileText, GraduationCap, Send, Calendar, CalendarDays, MapPin, UserPlus, X, Mail, UserCheck } from 'lucide-react';
import { LoadingSpinner } from '../components/ui';
import { useAuthStore } from '../store/authStore';
import { useIntegrationsStore } from '../store/integrationsStore';
import { useFormsStore } from '../store/formsStore';
import AdmissionForm from '../components/AdmissionForm';
import CandidateQuizTaker from '../components/CandidateQuizTaker';
import DocumentUpload from '../components/DocumentUpload';
import InterviewSlotBooking from '../components/InterviewSlotBooking';
import apiService from '../services/apiService';
import { apiUrl } from '../config/api';

// RSVP Status config for events
const RSVP_STATUS = {
  invited: { label: 'Invite', color: 'amber', icon: Mail },
  registered: { label: 'Inscrit', color: 'blue', icon: UserPlus },
  confirmed: { label: 'Confirme', color: 'emerald', icon: UserCheck },
  declined: { label: 'Decline', color: 'red', icon: X },
};

// Fonction pour formater le temps en minutes et secondes
const formatTimeSpent = (seconds) => {
  if (!seconds && seconds !== 0) return 'N/A';
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}min ${secs}s`;
};

// Fonction pour extraire le temps passe (supporte ancien et nouveau format)
const getTimeSpent = (quizResult) => {
  // Nouveau format : timeSpent directement dans l'objet
  if (quizResult.timeSpent !== undefined) {
    return quizResult.timeSpent;
  }
  // Ancien format : timeSpent dans data
  if (quizResult.data?.timeSpent !== undefined) {
    return quizResult.data.timeSpent;
  }
  return null;
};

export default function CandidatePortal() {
  const { user, logout, token } = useAuthStore();
  const { formbricks } = useIntegrationsStore();
  const { getFormsByContext } = useFormsStore();

  // Recuperer le formulaire d'admission (contexte: admission)
  const admissionForms = getFormsByContext('admission');
  const admissionForm = admissionForms[0]; // Premier formulaire actif du contexte admission

  // Etat de progression du candidat
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState({
    1: false, // Formulaire de preinscription
    2: false, // Test d'anglais
    3: false, // Test technique
    4: false, // Documents administratifs
    5: false, // Soumission finale
    6: false, // Reservation d'entretien
  });
  const [candidateData, setCandidateData] = useState(null);
  const [englishQuizId, setEnglishQuizId] = useState(null);
  const [technicalQuizId, setTechnicalQuizId] = useState(null);
  const [appSettings, setAppSettings] = useState(null);
  const [cursus, setCursus] = useState([]);
  const [hasRedirected, setHasRedirected] = useState(false);
  const [interviewBooking, setInterviewBooking] = useState(null);
  const [candidateEvents, setCandidateEvents] = useState([]);
  const [eventLoading, setEventLoading] = useState(null);

  useEffect(() => {
    fetchSettings();
    fetchCursus();
    fetchCandidateEvents();
  }, []);

  useEffect(() => {
    if (user?.email) {
      console.log('Fetching candidate data for:', user.email);
      fetchCandidateData();
    }
  }, [user]);

  useEffect(() => {
    if (appSettings) {
      // Charger le quiz d'anglais depuis les settings
      if (appSettings.admission?.englishQuizId) {
        const quizId = appSettings.admission.englishQuizId._id || appSettings.admission.englishQuizId;
        // Convertir en string si c'est un objet
        const quizIdString = typeof quizId === 'object' ? quizId.toString() : quizId;
        setEnglishQuizId(quizIdString);
        console.log('English quiz ID set to:', quizIdString);
      }
    }
  }, [appSettings]);

  useEffect(() => {
    if (candidateData && cursus.length > 0) {
      // Charger le quiz technique depuis le cursus choisi
      if (candidateData.program) {
        const selectedCursus = cursus.find(c => c.name === candidateData.program);
        if (selectedCursus && selectedCursus.admissionQuizId) {
          const quizId = selectedCursus.admissionQuizId._id || selectedCursus.admissionQuizId;
          // Convertir en string si c'est un objet
          const quizIdString = typeof quizId === 'object' ? quizId.toString() : quizId;
          setTechnicalQuizId(quizIdString);
          console.log('Technical quiz loaded from cursus:', quizIdString);
        } else {
          setTechnicalQuizId(null);
          console.log('No technical quiz configured for cursus:', candidateData.program);
        }
      }
    }
  }, [candidateData, cursus]);

  // Detecter les etapes completees et rediriger vers la premiere incomplete
  useEffect(() => {
    if (!candidateData || !appSettings || cursus.length === 0) return;

    const newCompletedSteps = { ...completedSteps };

    // Etape 1: Formulaire complete si des donnees essentielles sont presentes
    if (candidateData.firstName && candidateData.lastName && candidateData.program) {
      newCompletedSteps[1] = true;
    }

    // Etape 2: Test d'anglais complete
    const englishQuizId = appSettings.admission?.englishQuizId?._id || appSettings.admission?.englishQuizId;
    const englishQuizCompleted = candidateData.quizResults?.some(qr => qr.quizId === englishQuizId);
    if (englishQuizCompleted) {
      newCompletedSteps[2] = true;
    }

    // Etape 3: Test technique complete
    const selectedCursus = cursus.find(c => c.name === candidateData.program);
    const technicalQuizId = selectedCursus?.admissionQuizId?._id || selectedCursus?.admissionQuizId;
    const technicalQuizCompleted = candidateData.quizResults?.some(qr => qr.quizId === technicalQuizId);
    if (technicalQuizCompleted) {
      newCompletedSteps[3] = true;
    }

    // Etape 4 et 5: Si le dossier est preinscrit OU en phase d'entretien, marquer documents et validation comme completes
    if (candidateData.stage === 'preregistered' || candidateData.stage === 'interview' || candidateData.stage === 'interviewed') {
      newCompletedSteps[4] = true; // Documents uploaded
      newCompletedSteps[5] = true; // Final submission completed
    }

    // Etape 6: Entretien complete si le candidat a un entretien de type motivation
    const hasMotivationInterview = candidateData.interviews?.some(interview => interview.type === 'motivation');
    if (hasMotivationInterview) {
      newCompletedSteps[6] = true;
    }

    setCompletedSteps(newCompletedSteps);
    console.log('Completed steps detected:', newCompletedSteps);

    // Redirection : uniquement au premier chargement
    if (!hasRedirected) {
      // Si l'entretien est deja passe (etape 6 completee), afficher l'etape 6 avec le statut
      if (hasMotivationInterview) {
        console.log('Interview already completed - showing step 6');
        setCurrentStep(6);
        setHasRedirected(true);
      } else if (candidateData.stage === 'preregistered') {
        // Si le dossier est preinscrit et invite aux entretiens, aller a l'etape 6
        if (candidateData.interviewSlotsAvailable) {
          console.log('Redirecting to step 6 (interview booking)');
          setCurrentStep(6);
          setHasRedirected(true);
        } else {
          // Sinon rester sur l'etape 5 (validation)
          console.log('Redirecting to step 5 (application submitted)');
          setCurrentStep(5);
          setHasRedirected(true);
        }
      } else {
        // Rediriger vers la premiere etape non completee pour les dossiers en cours
        const availableSteps = candidateData.interviewSlotsAvailable ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];
        const firstIncompleteStep = availableSteps.find(stepId => !newCompletedSteps[stepId]);
        if (firstIncompleteStep && currentStep !== firstIncompleteStep) {
          console.log('Redirecting to first incomplete step:', firstIncompleteStep);
          setCurrentStep(firstIncompleteStep);
          setHasRedirected(true);
        }
      }
    }
  }, [candidateData, appSettings, cursus]);

  const fetchCandidateData = async () => {
    try {
      // Chercher par email car le user.id peut ne pas correspondre au _id du candidat
      const response = await fetch(apiUrl(`candidates?search=${user.email}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const candidates = await response.json();
        if (candidates.length > 0) {
          const data = candidates[0];
          setCandidateData(data);
          console.log('Candidate data loaded:', data.email);
        }
      }
    } catch (error) {
      console.error('Error fetching candidate:', error);
    }
  };

  const fetchCursus = async () => {
    try {
      const response = await fetch(apiUrl('cursus/public'));
      if (response.ok) {
        const data = await response.json();
        setCursus(data);
        console.log('Cursus loaded:', data);
      }
    } catch (error) {
      console.error('Error fetching cursus:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch(apiUrl('settings'));
      if (response.ok) {
        const settings = await response.json();
        setAppSettings(settings);
        console.log('App settings loaded:', settings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchCandidateEvents = async () => {
    try {
      const eventsData = await apiService.get('/events/portal/available', {
        contactType: 'candidate',
        email: user?.email,
      });
      setCandidateEvents(eventsData || []);
    } catch (error) {
      console.error('Error fetching candidate events:', error);
    }
  };

  const handleEventRegister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/portal-register`, {
        email: user?.email,
        firstName: user?.firstName || candidateData?.firstName,
        lastName: user?.lastName || candidateData?.lastName,
        phone: user?.phone || candidateData?.phone,
        contactType: 'candidate',
      });
      await fetchCandidateEvents();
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
        email: user?.email,
      });
      await fetchCandidateEvents();
    } catch (error) {
      console.error('Error unregistering:', error);
      alert(error.message || 'Erreur lors de la desinscription');
    } finally {
      setEventLoading(null);
    }
  };

  // Filtrer les etapes selon l'etat du candidat
  const getVisibleSteps = () => {
    const baseSteps = [
      {
        id: 1,
        title: 'Formulaire de preinscription',
        description: 'Completez votre dossier de candidature',
        icon: FileText,
        component: 'form',
      },
      {
        id: 2,
        title: 'Test d\'anglais',
        description: 'Evaluez votre niveau d\'anglais',
        icon: GraduationCap,
        component: 'english-quiz',
      },
      {
        id: 3,
        title: 'Test technique',
        description: 'Evaluez vos competences techniques',
        icon: GraduationCap,
        component: 'technical-quiz',
      },
      {
        id: 4,
        title: 'Documents',
        description: 'Televersez vos pieces justificatives',
        icon: FileText,
        component: 'documents',
      },
      {
        id: 5,
        title: 'Validation',
        description: 'Soumettez votre candidature',
        icon: Send,
        component: 'validation',
      },
    ];

    // N'ajouter l'etape 6 que si le candidat est invite OU a deja un entretien
    const hasInterview = candidateData?.interviews?.some(interview => interview.type === 'motivation');
    if (candidateData?.interviewSlotsAvailable || hasInterview) {
      baseSteps.push({
        id: 6,
        title: 'Entretien',
        description: hasInterview ? 'Statut de votre entretien' : 'Reservez votre creneau d\'entretien',
        icon: Calendar,
        component: 'interview',
      });
    }

    return baseSteps;
  };

  const steps = getVisibleSteps();

  const handleFormComplete = (response) => {
    console.log('Formulaire complete:', response);
    setCompletedSteps(prev => ({ ...prev, 1: true }));
    // Recharger les donnees du candidat
    fetchCandidateData();
    // Auto-passage a l'etape suivante apres 2 secondes
    setTimeout(() => {
      setCurrentStep(2);
    }, 2000);
  };

  const handleQuizComplete = (data) => {
    console.log('Test complete:', data);
    const { quizType } = data;

    if (quizType === 'english') {
      setCompletedSteps(prev => ({ ...prev, 2: true }));
      // Recharger les donnees du candidat pour mettre a jour le stage
      fetchCandidateData();
      setTimeout(() => {
        setCurrentStep(3); // Passer au test technique
      }, 3000);
    } else if (quizType === 'technical') {
      setCompletedSteps(prev => ({ ...prev, 3: true }));
      // Recharger les donnees du candidat
      fetchCandidateData();
      setTimeout(() => {
        setCurrentStep(4); // Passer aux documents
      }, 3000);
    }
  };

  const handleDocumentsComplete = () => {
    setCompletedSteps(prev => ({ ...prev, 4: true }));
    setTimeout(() => {
      setCurrentStep(5);
    }, 1000);
  };

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleFinalSubmit = async () => {
    setSubmitting(true);

    try {
      const response = await fetch(apiUrl(`candidates/${candidateData._id}/submit`), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la soumission');
      }

      setCompletedSteps(prev => ({ ...prev, 5: true }));
      setSubmitSuccess(true);

      // Refresh candidate data to get updated stage
      fetchCandidateData();

    } catch (error) {
      console.error('Error submitting application:', error);
      alert('Erreur lors de la soumission de votre candidature. Veuillez reessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStepStatus = (stepId) => {
    if (completedSteps[stepId]) return 'completed';
    if (currentStep === stepId) return 'current';
    if (currentStep > stepId) return 'completed';
    return 'pending';
  };

  const canAccessStep = (stepId) => {
    if (stepId === 1) return true;
    if (stepId === 2) return completedSteps[1];
    if (stepId === 3) return completedSteps[1] && completedSteps[2];
    if (stepId === 4) return completedSteps[1] && completedSteps[2] && completedSteps[3];
    if (stepId === 5) return completedSteps[1] && completedSteps[2] && completedSteps[3] && completedSteps[4];
    if (stepId === 6) return completedSteps[5]; // Acces uniquement apres soumission
    return false;
  };

  const handleInterviewBooked = (slot) => {
    console.log('Entretien reserve:', slot);
    setCompletedSteps(prev => ({ ...prev, 6: true }));
    // Recharger les donnees du candidat
    fetchCandidateData();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <GraduationCap className="text-white" size={20} strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AEIG</h1>
              <p className="text-xs text-gray-500">African Excellence & Innovation Group</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500">Candidat</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <LogOut size={18} strokeWidth={1.75} />
              <span className="text-sm">Deconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="bg-primary-500 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">
                Bienvenue dans votre espace candidat
              </h2>
              <p className="text-primary-100 text-lg mb-4">
                Completez votre dossier de preinscription pour rejoindre AEIG
              </p>
              <div className="flex items-center gap-3 text-sm">
                <div className="px-3 py-1.5 bg-white/10 rounded-xl flex items-center gap-2">
                  <Mail size={14} strokeWidth={1.75} />
                  {user?.email}
                </div>
                <div className="px-3 py-1.5 bg-white/10 rounded-xl">
                  {user?.phone || 'Non renseigne'}
                </div>
              </div>
            </div>

            {/* Progress circle */}
            <div className="text-center">
              <div className="relative w-24 h-24 mb-2">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="white"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${(Object.values(completedSteps).filter(Boolean).length / steps.length) * 251.2} 251.2`}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">
                    {Math.round((Object.values(completedSteps).filter(Boolean).length / steps.length) * 100)}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-primary-100">Progression</p>
            </div>
          </div>
        </div>

        {/* Events Section - Show if there are upcoming events for candidates */}
        {candidateEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length > 0 && (
          <div className="bg-gray-50 rounded-2xl p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <CalendarDays size={18} strokeWidth={1.75} className="text-amber-600" />
                Evenements a venir
              </h3>
              <span className="px-2.5 py-1 bg-amber-500/10 text-amber-600 rounded-lg text-xs font-medium">
                {candidateEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length} disponible(s)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {candidateEvents
                .filter(e => new Date(e.startDate || e.date) >= new Date())
                .slice(0, 3)
                .map(event => {
                  const eventDate = new Date(event.startDate || event.date);
                  const regStatus = event.myRegistration?.status ? RSVP_STATUS[event.myRegistration.status] : null;
                  const RegIcon = regStatus?.icon;
                  const isRegistered = event.myRegistration && ['registered', 'confirmed'].includes(event.myRegistration.status);

                  return (
                    <div key={event._id} className="bg-white rounded-2xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-gray-900 text-sm">{event.name}</h4>
                        {regStatus && (
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-medium bg-${regStatus.color}-500/10 text-${regStatus.color}-600 flex items-center gap-1`}>
                            {RegIcon && <RegIcon size={12} strokeWidth={1.75} />}
                            {regStatus.label}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{event.description}</p>
                      <div className="space-y-1 text-xs text-gray-500 mb-3">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} strokeWidth={1.75} className="text-gray-400" />
                          <span>{eventDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                          <span className="text-gray-300">-</span>
                          <Clock size={12} strokeWidth={1.75} className="text-gray-400" />
                          <span>{event.startTime}</span>
                        </div>
                        {(event.location || event.roomName) && (
                          <div className="flex items-center gap-1.5">
                            <MapPin size={12} strokeWidth={1.75} className="text-gray-400" />
                            <span>{event.roomName || event.location}</span>
                          </div>
                        )}
                      </div>
                      {!isRegistered ? (
                        <button
                          onClick={() => handleEventRegister(event)}
                          disabled={eventLoading === event._id}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors text-sm font-medium disabled:opacity-50"
                        >
                          {eventLoading === event._id ? <LoadingSpinner size="sm" /> : <UserPlus size={14} strokeWidth={1.75} />}
                          S'inscrire
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEventUnregister(event)}
                          disabled={eventLoading === event._id}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50"
                        >
                          {eventLoading === event._id ? <LoadingSpinner size="sm" /> : <X size={14} strokeWidth={1.75} />}
                          Annuler
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Steps Progress */}
        <div className="bg-gray-50 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold text-gray-900 mb-4">Etapes de candidature</h3>
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const status = getStepStatus(step.id);
              const Icon = step.icon;

              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => canAccessStep(step.id) && setCurrentStep(step.id)}
                    disabled={!canAccessStep(step.id)}
                    className={`flex-1 flex flex-col items-center gap-3 p-4 rounded-2xl transition-all ${
                      status === 'current'
                        ? 'bg-primary-500/10'
                        : status === 'completed'
                        ? 'bg-emerald-500/10'
                        : 'bg-white opacity-60'
                    } ${canAccessStep(step.id) ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed'}`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        status === 'completed'
                          ? 'bg-emerald-500 text-white'
                          : status === 'current'
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle size={20} strokeWidth={1.75} />
                      ) : (
                        <Icon size={20} strokeWidth={1.75} />
                      )}
                    </div>

                    <div className="text-center">
                      <h4
                        className={`text-sm font-semibold mb-1 ${
                          status === 'current' || status === 'completed'
                            ? 'text-gray-900'
                            : 'text-gray-500'
                        }`}
                      >
                        {step.title}
                      </h4>
                      <p className="text-xs text-gray-500">{step.description}</p>
                    </div>

                    {status === 'completed' && (
                      <div className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <CheckCircle size={14} strokeWidth={1.75} />
                        Complete
                      </div>
                    )}
                    {status === 'current' && (
                      <div className="flex items-center gap-1 text-xs font-medium text-primary-600">
                        <Clock size={14} strokeWidth={1.75} />
                        En cours
                      </div>
                    )}
                  </button>

                  {index < steps.length - 1 && (
                    <div className="w-16 h-0.5 bg-gray-200 mx-2">
                      <div
                        className={`h-full transition-all duration-500 ${
                          completedSteps[step.id] ? 'bg-emerald-500' : 'bg-gray-200'
                        }`}
                        style={{ width: completedSteps[step.id] ? '100%' : '0%' }}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-gray-50 rounded-2xl p-8">
          {/* Application Already Submitted - Show status banner */}
          {candidateData?.stage === 'preregistered' && (
            <div className="mb-6 bg-blue-500/10 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock size={20} strokeWidth={1.75} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">Dossier en cours d'examen</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {candidateData.submittedAt
                      ? `Candidature soumise le ${new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`
                      : 'Candidature soumise'}
                  </p>
                  <p className="text-sm text-gray-600">
                    Votre dossier est actuellement examine par notre equipe d'admission. Vous pouvez consulter vos informations ci-dessous.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Admission Form */}
          {currentStep === 1 && (
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Formulaire de preinscription
                </h3>
                <p className="text-gray-600">
                  Remplissez le formulaire ci-dessous avec vos informations academiques et professionnelles.
                </p>
              </div>

              <AdmissionForm
                userId={user?.id}
                userEmail={user?.email}
                initialData={candidateData}
                onComplete={handleFormComplete}
              />
            </div>
          )}

          {/* Step 2: English Quiz */}
          {currentStep === 2 && (
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Test d'anglais
                </h3>
                {candidateData?.stage === 'preregistered' ? (
                  <div className="bg-emerald-500/10 rounded-2xl p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Test complete</h4>
                        {candidateData.quizResults?.find(qr => qr.quizId === englishQuizId) && (
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>
                              <strong>Date :</strong>{' '}
                              {new Date(candidateData.quizResults.find(qr => qr.quizId === englishQuizId).completedAt).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                            <p>
                              <strong>Temps passe :</strong> {formatTimeSpent(getTimeSpent(candidateData.quizResults.find(qr => qr.quizId === englishQuizId)))}
                            </p>
                            <p>
                              <strong>Resultat :</strong>{' '}
                              <span className="text-emerald-600 font-medium">
                                {candidateData.quizResults.find(qr => qr.quizId === englishQuizId).passed ? 'Reussi' : 'Complete'}
                              </span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-gray-600 mb-4">
                      Passez le test d'anglais pour evaluer votre niveau. Ce test est obligatoire pour tous les candidats.
                    </p>
                    <div className="flex items-center gap-4 text-sm mb-6">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock size={16} strokeWidth={1.75} />
                        Duree : 15 minutes
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <FileText size={16} strokeWidth={1.75} />
                        Questions a choix multiples
                      </div>
                    </div>

                    {englishQuizId ? (
                      <CandidateQuizTaker
                        quizId={englishQuizId}
                        quizType="english"
                        onComplete={handleQuizComplete}
                      />
                    ) : (
                      <div className="bg-amber-500/10 rounded-2xl p-6">
                        <p className="text-gray-900 font-medium mb-2">
                          Configuration requise
                        </p>
                        <p className="text-sm text-gray-600 mb-3">
                          Le quiz d'anglais n'est pas configure. Un administrateur doit configurer le quiz dans les parametres de l'application.
                        </p>
                        <p className="text-xs text-gray-500 bg-gray-100 p-3 rounded-xl">
                          <strong>Pour l'admin :</strong> Allez dans Parametres - Admission - Configurer le quiz d'anglais
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Technical Quiz */}
          {currentStep === 3 && (
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Test technique
                </h3>
                {candidateData?.stage === 'preregistered' ? (
                  <div className="bg-emerald-500/10 rounded-2xl p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Test complete</h4>
                        {(() => {
                          console.log('Looking for technical quiz:', technicalQuizId);
                          console.log('Quiz results:', candidateData.quizResults);
                          const result = candidateData.quizResults?.find(qr => qr.quizId === technicalQuizId);
                          console.log('Found result:', result);
                          return result;
                        })() && (
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>
                              <strong>Programme :</strong> {candidateData.program}
                            </p>
                            <p>
                              <strong>Date :</strong>{' '}
                              {new Date(candidateData.quizResults.find(qr => qr.quizId === technicalQuizId).completedAt).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                            <p>
                              <strong>Temps passe :</strong> {formatTimeSpent(getTimeSpent(candidateData.quizResults.find(qr => qr.quizId === technicalQuizId)))}
                            </p>
                            <p>
                              <strong>Resultat :</strong>{' '}
                              <span className="text-emerald-600 font-medium">
                                {candidateData.quizResults.find(qr => qr.quizId === technicalQuizId).passed ? 'Reussi' : 'Complete'}
                              </span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-gray-600 mb-4">
                      Passez le test technique correspondant a la specialite choisie : {candidateData?.program || 'Non defini'}.
                    </p>
                    <div className="flex items-center gap-4 text-sm mb-6">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock size={16} strokeWidth={1.75} />
                        Duree : selon le test
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <FileText size={16} strokeWidth={1.75} />
                        Questions techniques
                      </div>
                    </div>

                    {technicalQuizId ? (
                      <CandidateQuizTaker
                        quizId={technicalQuizId}
                        quizType="technical"
                        onComplete={handleQuizComplete}
                      />
                    ) : (
                      <div className="bg-amber-500/10 rounded-2xl p-6">
                        <p className="text-gray-900 font-medium mb-2">
                          Aucun test technique disponible
                        </p>
                        <p className="text-sm text-gray-600">
                          Aucun test technique n'est configure pour votre specialite ({candidateData?.program}).
                          Veuillez contacter l'administration.
                        </p>
                        <button
                          onClick={() => setCurrentStep(4)}
                          className="mt-4 px-6 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
                        >
                          Passer aux documents
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Documents */}
          {currentStep === 4 && (
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Documents administratifs
                </h3>
                <p className="text-gray-600">
                  {candidateData?.program && cursus.find(c => c.name === candidateData.program)?.requiredDiploma
                    ? `Documents requis : carte d'identite et justificatif de diplome.`
                    : 'Document requis : carte d\'identite uniquement.'}
                </p>
              </div>

              {candidateData && (
                <DocumentUpload
                  entityId={candidateData._id}
                  entityType="candidate"
                  documents={candidateData.documents || []}
                  onUpload={() => fetchCandidateData()}
                  onRefresh={fetchCandidateData}
                  requiredDiploma={cursus.find(c => c.name === candidateData.program)?.requiredDiploma}
                  readOnly={candidateData.stage === 'preregistered'}
                />
              )}

              {candidateData?.stage !== 'preregistered' && (
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleDocumentsComplete}
                    className="px-6 py-3 bg-primary-500 text-white rounded-xl font-semibold hover:bg-primary-600 transition-colors"
                  >
                    Continuer vers la validation
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step 5: Final Submission */}
          {currentStep === 5 && (
            <div className="text-center py-12">
              {candidateData?.stage === 'preregistered' ? (
                <div>
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={36} strokeWidth={1.75} className="text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Candidature deja soumise
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                    {candidateData.submittedAt
                      ? `Votre dossier a ete soumis le ${new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}. Notre equipe l'examine actuellement.`
                      : 'Votre dossier a ete soumis. Notre equipe l\'examine actuellement.'}
                  </p>
                </div>
              ) : !submitSuccess ? (
                <>
                  <div className="w-20 h-20 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Send className="text-white" size={36} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Pret a soumettre votre candidature ?
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                    Vous avez complete toutes les etapes requises. En soumettant votre candidature, vous confirmez que
                    toutes les informations fournies sont exactes et completes.
                  </p>

                  <div className="bg-primary-500/10 rounded-2xl p-6 mb-8 max-w-2xl mx-auto">
                    <h4 className="font-semibold text-gray-900 mb-3">Recapitulatif</h4>
                    <div className="space-y-2 text-sm text-left">
                      <div className="flex items-center justify-between py-2 border-b border-primary-500/20">
                        <span className="text-gray-600">Formulaire de preinscription</span>
                        <CheckCircle className="text-emerald-600" size={18} strokeWidth={1.75} />
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-primary-500/20">
                        <span className="text-gray-600">Test d'anglais</span>
                        <CheckCircle className="text-emerald-600" size={18} strokeWidth={1.75} />
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-primary-500/20">
                        <span className="text-gray-600">Test technique</span>
                        <CheckCircle className="text-emerald-600" size={18} strokeWidth={1.75} />
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-primary-500/20">
                        <span className="text-gray-600">Documents administratifs</span>
                        <CheckCircle className="text-emerald-600" size={18} strokeWidth={1.75} />
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-gray-600">Email de confirmation</span>
                        <Clock className="text-amber-600" size={18} strokeWidth={1.75} />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleFinalSubmit}
                    disabled={submitting}
                    className="px-8 py-4 bg-primary-500 text-white rounded-xl font-semibold hover:bg-primary-600 transition-colors inline-flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Envoi en cours...
                      </>
                    ) : (
                      <>
                        <Send size={20} strokeWidth={1.75} />
                        Soumettre ma candidature
                      </>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="text-white" size={36} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Candidature soumise avec succes
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                    Votre dossier de candidature a ete transmis a notre equipe d'admission. Vous recevrez un email de
                    confirmation dans les prochaines minutes.
                  </p>

                  <div className="bg-emerald-500/10 rounded-2xl p-6 max-w-2xl mx-auto mb-6">
                    <h4 className="font-semibold text-gray-900 mb-2">Prochaines etapes</h4>
                    <ul className="text-sm text-left text-gray-600 space-y-2">
                      <li className="flex items-center gap-2">
                        <CheckCircle size={14} strokeWidth={1.75} className="text-emerald-600" />
                        Verifiez votre boite email pour la confirmation
                      </li>
                      {candidateData?.interviewSlotsAvailable ? (
                        <>
                          <li className="flex items-center gap-2">
                            <Calendar size={14} strokeWidth={1.75} className="text-primary-600" />
                            Reservez votre creneau d'entretien de motivation
                          </li>
                          <li className="flex items-center gap-2">
                            <FileText size={14} strokeWidth={1.75} className="text-primary-600" />
                            Preparez vos documents (CV, diplomes, etc.)
                          </li>
                          <li className="flex items-center gap-2">
                            <Clock size={14} strokeWidth={1.75} className="text-primary-600" />
                            Soyez present a l'heure pour votre entretien
                          </li>
                        </>
                      ) : (
                        <>
                          <li className="flex items-center gap-2">
                            <Clock size={14} strokeWidth={1.75} className="text-primary-600" />
                            Notre equipe vous contactera sous 48-72h
                          </li>
                          <li className="flex items-center gap-2">
                            <Calendar size={14} strokeWidth={1.75} className="text-primary-600" />
                            Un entretien sera programme si votre profil correspond
                          </li>
                          <li className="flex items-center gap-2">
                            <FileText size={14} strokeWidth={1.75} className="text-primary-600" />
                            Preparez vos documents (CV, diplomes, etc.)
                          </li>
                        </>
                      )}
                    </ul>
                  </div>

                  {candidateData?.interviewSlotsAvailable && (
                    <button
                      onClick={() => setCurrentStep(6)}
                      className="px-8 py-4 bg-primary-500 text-white rounded-xl font-semibold hover:bg-primary-600 transition-colors inline-flex items-center gap-3"
                    >
                      <Calendar size={20} strokeWidth={1.75} />
                      Reserver mon creneau d'entretien
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* Step 6: Interview Slot Booking */}
          {currentStep === 6 && (
            <div>
              {/* Si l'entretien existe deja, afficher le statut */}
              {candidateData?.interviews?.some(interview => interview.type === 'motivation') ? (
                <div className="text-center py-12">
                  {(() => {
                    const motivationInterview = candidateData.interviews.find(interview => interview.type === 'motivation');
                    const isCompleted = motivationInterview?.status === 'completed' || motivationInterview?.status === 'attended';

                    return (
                      <>
                        <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 ${
                          isCompleted ? 'bg-emerald-500/10' : 'bg-blue-500/10'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle size={36} strokeWidth={1.75} className="text-emerald-600" />
                          ) : (
                            <Calendar size={36} strokeWidth={1.75} className="text-blue-600" />
                          )}
                        </div>

                        <h3 className="text-2xl font-bold text-gray-900 mb-3">
                          {isCompleted ? 'Entretien realise' : 'Entretien planifie'}
                        </h3>

                        <div className="bg-blue-500/10 rounded-2xl p-6 max-w-2xl mx-auto mb-6">
                          <div className="space-y-3 text-left">
                            <div className="flex items-center justify-between py-2 border-b border-blue-500/20">
                              <span className="text-gray-600">Type</span>
                              <span className="font-medium text-gray-900">Entretien de motivation</span>
                            </div>
                            {motivationInterview?.date && (
                              <div className="flex items-center justify-between py-2 border-b border-blue-500/20">
                                <span className="text-gray-600">Date</span>
                                <span className="font-medium text-gray-900">
                                  {new Date(motivationInterview.date).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                  })}
                                </span>
                              </div>
                            )}
                            {motivationInterview?.time && (
                              <div className="flex items-center justify-between py-2 border-b border-blue-500/20">
                                <span className="text-gray-600">Heure</span>
                                <span className="font-medium text-gray-900">{motivationInterview.time}</span>
                              </div>
                            )}
                            {motivationInterview?.location && (
                              <div className="flex items-center justify-between py-2 border-b border-blue-500/20">
                                <span className="text-gray-600">Lieu</span>
                                <span className="font-medium text-gray-900">{motivationInterview.location}</span>
                              </div>
                            )}
                            <div className="flex items-center justify-between py-2">
                              <span className="text-gray-600">Statut</span>
                              <span className={`font-medium ${
                                isCompleted ? 'text-emerald-600' : 'text-blue-600'
                              }`}>
                                {motivationInterview?.status === 'completed' ? 'Complete' :
                                 motivationInterview?.status === 'attended' ? 'Realise' :
                                 motivationInterview?.status === 'scheduled' ? 'Planifie' :
                                 motivationInterview?.status === 'confirmed' ? 'Confirme' :
                                 'Reserve'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {isCompleted ? (
                          <div className="bg-amber-500/10 rounded-2xl p-6 max-w-2xl mx-auto">
                            <h4 className="font-semibold text-gray-900 mb-2">En attente de decision</h4>
                            <p className="text-sm text-gray-600">
                              Votre entretien de motivation a ete realise avec succes. Notre equipe d'admission evalue actuellement votre candidature.
                              Vous recevrez une reponse par email dans les prochains jours.
                            </p>
                          </div>
                        ) : (
                          <div className="bg-blue-500/10 rounded-2xl p-6 max-w-2xl mx-auto">
                            <h4 className="font-semibold text-gray-900 mb-2">Prochaines etapes</h4>
                            <ul className="text-sm text-left text-gray-600 space-y-2">
                              <li className="flex items-center gap-2">
                                <CheckCircle size={14} strokeWidth={1.75} className="text-emerald-600" />
                                Verifiez votre email pour la confirmation de l'entretien
                              </li>
                              <li className="flex items-center gap-2">
                                <FileText size={14} strokeWidth={1.75} className="text-primary-600" />
                                Preparez votre CV et vos questions sur le programme
                              </li>
                              <li className="flex items-center gap-2">
                                <Clock size={14} strokeWidth={1.75} className="text-primary-600" />
                                Soyez present a l'heure au lieu indique
                              </li>
                              <li className="flex items-center gap-2">
                                <GraduationCap size={14} strokeWidth={1.75} className="text-primary-600" />
                                Preparez-vous a parler de votre motivation et de vos projets
                              </li>
                            </ul>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              ) : (
                // Pas d'entretien reserve -> afficher le formulaire de reservation
                <div>
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {interviewBooking ? 'Votre creneau d\'entretien' : 'Reservez votre creneau d\'entretien'}
                    </h3>
                    <p className="text-gray-600">
                      {interviewBooking
                        ? 'Votre creneau d\'entretien de motivation a bien ete reserve. Vous recevrez une confirmation par email avec tous les details.'
                        : 'Felicitations ! Votre dossier a ete soumis avec succes. Veuillez maintenant reserver un creneau pour votre entretien de motivation.'
                      }
                    </p>
                  </div>

                  {candidateData && (
                    <InterviewSlotBooking
                      candidateEmail={candidateData.email}
                      token={token}
                      onBooked={handleInterviewBooked}
                      onBookingStatusChange={setInterviewBooking}
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white mt-12 py-6">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-gray-500">
          <p>2026 AEIG - African Excellence & Innovation Group</p>
          <p className="mt-1">
            Besoin d'aide ?{' '}
            <a href="mailto:support@aeig.ci" className="text-primary-500 hover:text-primary-600 font-medium">
              support@aeig.ci
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
