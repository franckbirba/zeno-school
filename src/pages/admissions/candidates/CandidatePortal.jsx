import React, { useState, useEffect } from 'react';
import { LogOut, CheckCircle, Clock, FileText, GraduationCap, Send, Calendar, CalendarDays, MapPin, UserPlus, X, Mail, UserCheck } from 'lucide-react';

// UI Components
import {
  Page,
  PageSection,
  PageContent,
  SectionHeader,
  Card,
  CardTitle,
  CardContent,
  Grid,
  Flex,
  Stack,
  Inline,
  Center,
  Badge,
  Button,
  CircularProgress,
  LabelValue,
  InfoRow,
  Description,
  Title,
  Muted,
  // Typography components
  Text,
  Heading,
  Caption,
  Small,
  Strong,
} from '../../../components/ui';

import { useAuthStore } from '../../../store/authStore';
import AdmissionForm from './components/AdmissionForm';
import CandidateQuizTaker from './components/CandidateQuizTaker';
import DocumentUpload from '../../shared/DocumentUpload';
import InterviewSlotBooking from '../interviews/components/InterviewSlotBooking';
import apiService from '../../../services/apiService';
import { apiUrl } from '../../../config/api';

// Icon size constants for terminal-like design
const ICON_SIZE = 14;
const ICON_STROKE = 1.5;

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
    // Si aucun quiz technique n'est configure pour le cursus, l'etape est consideree complete
    const selectedCursus = cursus.find(c => c.name === candidateData.program);
    const technicalQuizId = selectedCursus?.admissionQuizId?._id || selectedCursus?.admissionQuizId;
    if (!technicalQuizId) {
      // Pas de quiz configure pour ce cursus -> etape automatiquement complete
      newCompletedSteps[3] = true;
      console.log('No technical quiz configured for cursus, marking step 3 as complete');
    } else {
      const technicalQuizCompleted = candidateData.quizResults?.some(qr => qr.quizId === technicalQuizId);
      if (technicalQuizCompleted) {
        newCompletedSteps[3] = true;
      }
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
          console.log('Candidate documents:', data.documents);
          console.log('Candidate stage:', data.stage);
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

  const completedCount = Object.values(completedSteps).filter(Boolean).length;

  return (
    <Page className="min-h-screen bg-gray-50">
      {/* Header */}
      <Card bordered className="bg-white mx-6 mt-6">
        <CardContent>
          <Flex justify="between" align="center">
            <Inline gap={3}>
              <Center className="w-10 h-10 bg-primary-500 rounded-lg">
                <GraduationCap className="text-white" size={ICON_SIZE} strokeWidth={ICON_STROKE} />
              </Center>
              <Stack gap={0}>
                <Heading level={3}>AEIG</Heading>
                <Small muted>African Excellence & Innovation Group</Small>
              </Stack>
            </Inline>

            <Inline gap={4}>
              <Stack gap={0} className="text-right">
                <Text variant="value">{user?.firstName} {user?.lastName}</Text>
                <Small muted>Candidat</Small>
              </Stack>
              <Button
                variant="ghost"
                icon={LogOut}
                onClick={logout}
              >
                Deconnexion
              </Button>
            </Inline>
          </Flex>
        </CardContent>
      </Card>

      <PageContent className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <Card bordered className="p-8 mb-8">
          <CardContent>
            <Flex justify="between" align="start">
              <Stack gap={4}>
                <Stack gap={2}>
                  <Heading level={2}>
                    Bienvenue dans votre espace candidat
                  </Heading>
                  <Description>
                    Completez votre dossier de preinscription pour rejoindre AEIG
                  </Description>
                </Stack>
                <Inline gap={3}>
                  <Card bordered className="py-1.5 px-3">
                    <Inline gap={2}>
                      <Mail size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-gray-400" />
                      <Caption>{user?.email}</Caption>
                    </Inline>
                  </Card>
                  <Card bordered className="py-1.5 px-3">
                    <Caption>{user?.phone || 'Non renseigne'}</Caption>
                  </Card>
                </Inline>
              </Stack>

              {/* Progress circle */}
              <Stack gap={2} className="text-center">
                <CircularProgress
                  value={completedCount}
                  max={steps.length}
                  size={80}
                  strokeWidth={4}
                  color="primary"
                  showValue
                />
                <Small muted>Progression</Small>
              </Stack>
            </Flex>
          </CardContent>
        </Card>

        {/* Events Section - Show if there are upcoming events for candidates */}
        {candidateEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length > 0 && (
          <Card bordered className="p-6 mb-8">
            <CardContent>
              <SectionHeader
                title={
                  <Inline gap={2}>
                    <CalendarDays size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-amber-600" />
                    <span>Evenements a venir</span>
                  </Inline>
                }
                actions={
                  <Small muted>
                    {candidateEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length} disponible(s)
                  </Small>
                }
              />
              <Grid columns={3} gap={4} className="mt-4">
                {candidateEvents
                  .filter(e => new Date(e.startDate || e.date) >= new Date())
                  .slice(0, 3)
                  .map(event => {
                    const eventDate = new Date(event.startDate || event.date);
                    const regStatus = event.myRegistration?.status ? RSVP_STATUS[event.myRegistration.status] : null;
                    const RegIcon = regStatus?.icon;
                    const isRegistered = event.myRegistration && ['registered', 'confirmed'].includes(event.myRegistration.status);

                    return (
                      <Card key={event._id} bordered className="p-4">
                        <CardContent>
                          <Stack gap={3}>
                            <Flex justify="between" align="start">
                              <Text variant="value">{event.name}</Text>
                              {regStatus && (
                                <Badge variant={regStatus.color === 'emerald' ? 'success' : regStatus.color === 'amber' ? 'warning' : 'info'}>
                                  <Inline gap={1}>
                                    {RegIcon && <RegIcon size={ICON_SIZE} strokeWidth={ICON_STROKE} />}
                                    <span>{regStatus.label}</span>
                                  </Inline>
                                </Badge>
                              )}
                            </Flex>
                            <Description className="line-clamp-2">{event.description}</Description>
                            <Stack gap={1}>
                              <InfoRow icon={Calendar}>
                                <Text variant="body" as="span">{eventDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</Text>
                                <Caption className="mx-1">-</Caption>
                                <Clock size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-gray-400" />
                                <Text variant="body" as="span">{event.startTime}</Text>
                              </InfoRow>
                              {(event.location || event.roomName) && (
                                <InfoRow icon={MapPin}>
                                  {event.roomName || event.location}
                                </InfoRow>
                              )}
                            </Stack>
                            {!isRegistered ? (
                              <Button
                                variant="primary"
                                icon={eventLoading === event._id ? null : UserPlus}
                                loading={eventLoading === event._id}
                                onClick={() => handleEventRegister(event)}
                                disabled={eventLoading === event._id}
                              >
                                S'inscrire
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                icon={eventLoading === event._id ? null : X}
                                loading={eventLoading === event._id}
                                onClick={() => handleEventUnregister(event)}
                                disabled={eventLoading === event._id}
                              >
                                Annuler
                              </Button>
                            )}
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  })}
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Steps Progress */}
        <Card bordered className="p-6 mb-8">
          <CardContent>
            <Heading level={3} className="mb-4">Etapes de candidature</Heading>
            <Flex justify="between" align="stretch">
              {steps.map((step, index) => {
                const status = getStepStatus(step.id);
                const Icon = step.icon;

                return (
                  <React.Fragment key={step.id}>
                    <Card
                      bordered
                      hover={canAccessStep(step.id)}
                      onClick={() => canAccessStep(step.id) && setCurrentStep(step.id)}
                      className={`flex-1 p-4 text-center cursor-pointer transition-all ${
                        status === 'current'
                          ? 'border-primary-200'
                          : status === 'completed'
                          ? 'border-emerald-200'
                          : 'opacity-60'
                      } ${!canAccessStep(step.id) ? 'cursor-not-allowed' : ''}`}
                    >
                      <CardContent>
                        <Stack gap={3} className="items-center">
                          <Center
                            className={`w-10 h-10 rounded-lg ${
                              status === 'completed'
                                ? 'bg-emerald-50 text-emerald-600'
                                : status === 'current'
                                ? 'bg-primary-50 text-primary-600'
                                : 'bg-gray-50 text-gray-400'
                            }`}
                          >
                            {status === 'completed' ? (
                              <CheckCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                            ) : (
                              <Icon size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                            )}
                          </Center>

                          <Stack gap={1} className="text-center">
                            <Text
                              variant="value"
                              className={
                                status === 'current' || status === 'completed'
                                  ? 'text-gray-900'
                                  : 'text-gray-500'
                              }
                            >
                              {step.title}
                            </Text>
                            <Small muted>{step.description}</Small>
                          </Stack>

                          {status === 'completed' && (
                            <Badge variant="success">
                              <Inline gap={1}>
                                <CheckCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                                <span>Complete</span>
                              </Inline>
                            </Badge>
                          )}
                          {status === 'current' && (
                            <Badge variant="info">
                              <Inline gap={1}>
                                <Clock size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                                <span>En cours</span>
                              </Inline>
                            </Badge>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>

                    {index < steps.length - 1 && (
                      <Center className="w-16 mx-2">
                        <Card className={`h-1.5 w-full rounded-full ${completedSteps[step.id] ? 'bg-emerald-500' : 'bg-gray-100'}`} />
                      </Center>
                    )}
                  </React.Fragment>
                );
              })}
            </Flex>
          </CardContent>
        </Card>

        {/* Content Area */}
        <Card bordered className="p-8">
          <CardContent>
            {/* Application Already Submitted - Show status banner */}
            {candidateData?.stage === 'preregistered' && (
              <PageSection bordered className="mb-6">
                <Flex gap={4} align="start">
                  <Center className="w-10 h-10 bg-blue-50 rounded-lg flex-shrink-0">
                    <Clock size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-blue-600" />
                  </Center>
                  <Stack gap={1} className="flex-1">
                    <Text variant="value">Dossier en cours d'examen</Text>
                    <Text variant="body" muted className="mb-3">
                      {candidateData.submittedAt
                        ? `Candidature soumise le ${new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`
                        : 'Candidature soumise'}
                    </Text>
                    <Text variant="body" muted>
                      Votre dossier est actuellement examine par notre equipe d'admission. Vous pouvez consulter vos informations ci-dessous.
                    </Text>
                  </Stack>
                </Flex>
              </PageSection>
            )}

            {/* Step 1: Admission Form */}
            {currentStep === 1 && (
              <Stack gap={6}>
                <Stack gap={2}>
                  <Heading level={2}>
                    Formulaire de preinscription
                  </Heading>
                  <Description>
                    Remplissez le formulaire ci-dessous avec vos informations academiques et professionnelles.
                  </Description>
                </Stack>

                <AdmissionForm
                  userId={user?.id}
                  userEmail={user?.email}
                  initialData={candidateData}
                  onComplete={handleFormComplete}
                />
              </Stack>
            )}

            {/* Step 2: English Quiz */}
            {currentStep === 2 && (
              <Stack gap={6}>
                <Stack gap={2}>
                  <Heading level={2}>
                    Test d'anglais
                  </Heading>
                  {candidateData?.stage === 'preregistered' ? (
                    <PageSection bordered>
                      <Flex gap={3} align="start">
                        <CheckCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-emerald-600 flex-shrink-0 mt-1" />
                        <Stack gap={2}>
                          <Text variant="value">Test complete</Text>
                          {candidateData.quizResults?.find(qr => qr.quizId === englishQuizId) && (
                            <Stack gap={1}>
                              <Text variant="body" muted>
                                <Strong>Date :</Strong>{' '}
                                {new Date(candidateData.quizResults.find(qr => qr.quizId === englishQuizId).completedAt).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </Text>
                              <Text variant="body" muted>
                                <Strong>Temps passe :</Strong> {formatTimeSpent(getTimeSpent(candidateData.quizResults.find(qr => qr.quizId === englishQuizId)))}
                              </Text>
                              <Text variant="body" muted>
                                <Strong>Resultat :</Strong>{' '}
                                <Badge variant="success">
                                  {candidateData.quizResults.find(qr => qr.quizId === englishQuizId).passed ? 'Reussi' : 'Complete'}
                                </Badge>
                              </Text>
                            </Stack>
                          )}
                        </Stack>
                      </Flex>
                    </PageSection>
                  ) : (
                    <Stack gap={4}>
                      <Description>
                        Passez le test d'anglais pour evaluer votre niveau. Ce test est obligatoire pour tous les candidats.
                      </Description>
                      <Inline gap={4}>
                        <InfoRow icon={Clock}>
                          Duree : 15 minutes
                        </InfoRow>
                        <InfoRow icon={FileText}>
                          Questions a choix multiples
                        </InfoRow>
                      </Inline>

                      {englishQuizId ? (
                        <CandidateQuizTaker
                          quizId={englishQuizId}
                          quizType="english"
                          onComplete={handleQuizComplete}
                        />
                      ) : (
                        <PageSection bordered>
                          <Stack gap={3}>
                            <Text variant="value">
                              Configuration requise
                            </Text>
                            <Text variant="body" muted>
                              Le quiz d'anglais n'est pas configure. Un administrateur doit configurer le quiz dans les parametres de l'application.
                            </Text>
                            <Card bordered className="p-3">
                              <Small muted>
                                <Strong>Pour l'admin :</Strong> Allez dans Parametres - Admission - Configurer le quiz d'anglais
                              </Small>
                            </Card>
                          </Stack>
                        </PageSection>
                      )}
                    </Stack>
                  )}
                </Stack>
              </Stack>
            )}

            {/* Step 3: Technical Quiz */}
            {currentStep === 3 && (
              <Stack gap={6}>
                <Stack gap={2}>
                  <Heading level={2}>
                    Test technique
                  </Heading>
                  {candidateData?.stage === 'preregistered' ? (
                    <PageSection bordered>
                      <Flex gap={3} align="start">
                        <CheckCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-emerald-600 flex-shrink-0 mt-1" />
                        <Stack gap={2}>
                          <Text variant="value">Test complete</Text>
                          {(() => {
                            console.log('Looking for technical quiz:', technicalQuizId);
                            console.log('Quiz results:', candidateData.quizResults);
                            const result = candidateData.quizResults?.find(qr => qr.quizId === technicalQuizId);
                            console.log('Found result:', result);
                            return result;
                          })() && (
                            <Stack gap={1}>
                              <Text variant="body" muted>
                                <Strong>Programme :</Strong> {candidateData.program}
                              </Text>
                              <Text variant="body" muted>
                                <Strong>Date :</Strong>{' '}
                                {new Date(candidateData.quizResults.find(qr => qr.quizId === technicalQuizId).completedAt).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </Text>
                              <Text variant="body" muted>
                                <Strong>Temps passe :</Strong> {formatTimeSpent(getTimeSpent(candidateData.quizResults.find(qr => qr.quizId === technicalQuizId)))}
                              </Text>
                              <Text variant="body" muted>
                                <Strong>Resultat :</Strong>{' '}
                                <Badge variant="success">
                                  {candidateData.quizResults.find(qr => qr.quizId === technicalQuizId).passed ? 'Reussi' : 'Complete'}
                                </Badge>
                              </Text>
                            </Stack>
                          )}
                        </Stack>
                      </Flex>
                    </PageSection>
                  ) : (
                    <Stack gap={4}>
                      <Description>
                        Passez le test technique correspondant a la specialite choisie : {candidateData?.program || 'Non defini'}.
                      </Description>
                      <Inline gap={4}>
                        <InfoRow icon={Clock}>
                          Duree : selon le test
                        </InfoRow>
                        <InfoRow icon={FileText}>
                          Questions techniques
                        </InfoRow>
                      </Inline>

                      {technicalQuizId ? (
                        <CandidateQuizTaker
                          quizId={technicalQuizId}
                          quizType="technical"
                          onComplete={handleQuizComplete}
                        />
                      ) : (
                        <PageSection bordered>
                          <Flex gap={3} align="start">
                            <CheckCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-emerald-600 flex-shrink-0 mt-1" />
                            <Stack gap={2}>
                              <Text variant="value">
                                Aucun test technique requis
                              </Text>
                              <Text variant="body" muted>
                                Votre specialite ({candidateData?.program}) ne necessite pas de test technique.
                                Vous pouvez passer directement a l'etape suivante.
                              </Text>
                              <Button
                                variant="primary"
                                onClick={() => {
                                  setCompletedSteps(prev => ({ ...prev, 3: true }));
                                  setCurrentStep(4);
                                }}
                              >
                                Continuer vers les documents
                              </Button>
                            </Stack>
                          </Flex>
                        </PageSection>
                      )}
                    </Stack>
                  )}
                </Stack>
              </Stack>
            )}

            {/* Step 4: Documents */}
            {currentStep === 4 && (
              <Stack gap={6}>
                <Stack gap={2}>
                  <Heading level={2}>
                    Documents administratifs
                  </Heading>
                  <Description>
                    {candidateData?.program && cursus.find(c => c.name === candidateData.program)?.requiredDiploma
                      ? `Documents requis : carte d'identite et justificatif de diplome.`
                      : 'Document requis : carte d\'identite uniquement.'}
                  </Description>
                </Stack>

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
                  <Flex justify="end" className="mt-6">
                    <Button
                      variant="primary"
                      onClick={handleDocumentsComplete}
                    >
                      Continuer vers la validation
                    </Button>
                  </Flex>
                )}
              </Stack>
            )}

            {/* Step 5: Final Submission */}
            {currentStep === 5 && (
              <Center className="py-12">
                {candidateData?.stage === 'preregistered' ? (
                  <Stack gap={6} className="text-center items-center">
                    <Center className="w-16 h-16 bg-emerald-50 rounded-lg">
                      <CheckCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-emerald-600" />
                    </Center>
                    <Heading level={2}>
                      Candidature deja soumise
                    </Heading>
                    <Text variant="body" muted className="max-w-2xl">
                      {candidateData.submittedAt
                        ? `Votre dossier a ete soumis le ${new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}. Notre equipe l'examine actuellement.`
                        : 'Votre dossier a ete soumis. Notre equipe l\'examine actuellement.'}
                    </Text>
                  </Stack>
                ) : !submitSuccess ? (
                  <Stack gap={6} className="text-center items-center max-w-2xl">
                    <Center className="w-16 h-16 bg-primary-50 rounded-lg">
                      <Send className="text-primary-600" size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                    </Center>
                    <Heading level={2}>
                      Pret a soumettre votre candidature ?
                    </Heading>
                    <Text variant="body" muted>
                      Vous avez complete toutes les etapes requises. En soumettant votre candidature, vous confirmez que
                      toutes les informations fournies sont exactes et completes.
                    </Text>

                    <Card bordered className="p-6 w-full">
                      <CardContent>
                        <Heading level={3} className="mb-3">Recapitulatif</Heading>
                        <Stack gap={0}>
                          <LabelValue
                            horizontal
                            label="Formulaire de preinscription"
                            value={<CheckCircle className="text-emerald-600" size={ICON_SIZE} strokeWidth={ICON_STROKE} />}
                          />
                          <LabelValue
                            horizontal
                            label="Test d'anglais"
                            value={<CheckCircle className="text-emerald-600" size={ICON_SIZE} strokeWidth={ICON_STROKE} />}
                          />
                          <LabelValue
                            horizontal
                            label="Test technique"
                            value={<CheckCircle className="text-emerald-600" size={ICON_SIZE} strokeWidth={ICON_STROKE} />}
                          />
                          <LabelValue
                            horizontal
                            label="Documents administratifs"
                            value={<CheckCircle className="text-emerald-600" size={ICON_SIZE} strokeWidth={ICON_STROKE} />}
                          />
                          <LabelValue
                            horizontal
                            label="Email de confirmation"
                            value={<Clock className="text-amber-600" size={ICON_SIZE} strokeWidth={ICON_STROKE} />}
                            className="border-b-0"
                          />
                        </Stack>
                      </CardContent>
                    </Card>

                    <Button
                      variant="primary"
                      icon={Send}
                      loading={submitting}
                      disabled={submitting}
                      onClick={handleFinalSubmit}
                    >
                      {submitting ? 'Envoi en cours...' : 'Soumettre ma candidature'}
                    </Button>
                  </Stack>
                ) : (
                  <Stack gap={6} className="text-center items-center max-w-2xl">
                    <Center className="w-16 h-16 bg-emerald-50 rounded-lg">
                      <CheckCircle className="text-emerald-600" size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                    </Center>
                    <Heading level={2}>
                      Candidature soumise avec succes
                    </Heading>
                    <Text variant="body" muted>
                      Votre dossier de candidature a ete transmis a notre equipe d'admission. Vous recevrez un email de
                      confirmation dans les prochaines minutes.
                    </Text>

                    <Card bordered className="p-6 w-full">
                      <CardContent>
                        <Heading level={3} className="mb-2">Prochaines etapes</Heading>
                        <Stack gap={2} className="text-left">
                          <InfoRow icon={CheckCircle} className="text-emerald-600">
                            Verifiez votre boite email pour la confirmation
                          </InfoRow>
                          {candidateData?.interviewSlotsAvailable ? (
                            <>
                              <InfoRow icon={Calendar} className="text-primary-600">
                                Reservez votre creneau d'entretien de motivation
                              </InfoRow>
                              <InfoRow icon={FileText} className="text-primary-600">
                                Preparez vos documents (CV, diplomes, etc.)
                              </InfoRow>
                              <InfoRow icon={Clock} className="text-primary-600">
                                Soyez present a l'heure pour votre entretien
                              </InfoRow>
                            </>
                          ) : (
                            <>
                              <InfoRow icon={Clock} className="text-primary-600">
                                Notre equipe vous contactera sous 48-72h
                              </InfoRow>
                              <InfoRow icon={Calendar} className="text-primary-600">
                                Un entretien sera programme si votre profil correspond
                              </InfoRow>
                              <InfoRow icon={FileText} className="text-primary-600">
                                Preparez vos documents (CV, diplomes, etc.)
                              </InfoRow>
                            </>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>

                    {candidateData?.interviewSlotsAvailable && (
                      <Button
                        variant="primary"
                        icon={Calendar}
                        onClick={() => setCurrentStep(6)}
                      >
                        Reserver mon creneau d'entretien
                      </Button>
                    )}
                  </Stack>
                )}
              </Center>
            )}

            {/* Step 6: Interview Slot Booking */}
            {currentStep === 6 && (
              <Stack gap={6}>
                {/* Si l'entretien existe deja, afficher le statut */}
                {candidateData?.interviews?.some(interview => interview.type === 'motivation') ? (
                  <Center className="py-12">
                    {(() => {
                      const motivationInterview = candidateData.interviews.find(interview => interview.type === 'motivation');
                      const isCompleted = motivationInterview?.status === 'completed' || motivationInterview?.status === 'attended';

                      return (
                        <Stack gap={6} className="text-center items-center max-w-2xl">
                          <Center className={`w-16 h-16 rounded-lg ${
                            isCompleted ? 'bg-emerald-50' : 'bg-blue-50'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-emerald-600" />
                            ) : (
                              <Calendar size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-blue-600" />
                            )}
                          </Center>

                          <Heading level={2}>
                            {isCompleted ? 'Entretien realise' : 'Entretien planifie'}
                          </Heading>

                          <Card bordered className="p-6 w-full">
                            <CardContent>
                              <Stack gap={0}>
                                <LabelValue
                                  horizontal
                                  label="Type"
                                  value="Entretien de motivation"
                                />
                                {motivationInterview?.date && (
                                  <LabelValue
                                    horizontal
                                    label="Date"
                                    value={new Date(motivationInterview.date).toLocaleDateString('fr-FR', {
                                      day: 'numeric',
                                      month: 'long',
                                      year: 'numeric',
                                    })}
                                  />
                                )}
                                {motivationInterview?.time && (
                                  <LabelValue
                                    horizontal
                                    label="Heure"
                                    value={motivationInterview.time}
                                  />
                                )}
                                {motivationInterview?.location && (
                                  <LabelValue
                                    horizontal
                                    label="Lieu"
                                    value={motivationInterview.location}
                                  />
                                )}
                                <LabelValue
                                  horizontal
                                  label="Statut"
                                  value={
                                    <Badge variant={isCompleted ? 'success' : 'info'}>
                                      {motivationInterview?.status === 'completed' ? 'Complete' :
                                       motivationInterview?.status === 'attended' ? 'Realise' :
                                       motivationInterview?.status === 'scheduled' ? 'Planifie' :
                                       motivationInterview?.status === 'confirmed' ? 'Confirme' :
                                       'Reserve'}
                                    </Badge>
                                  }
                                  className="border-b-0"
                                />
                              </Stack>
                            </CardContent>
                          </Card>

                          {isCompleted ? (
                            <Card bordered className="p-4 w-full">
                              <CardContent>
                                <Stack gap={2}>
                                  <Text variant="value">En attente de decision</Text>
                                  <Text variant="body" muted>
                                    Votre entretien de motivation a ete realise avec succes. Notre equipe d'admission evalue actuellement votre candidature.
                                    Vous recevrez une reponse par email dans les prochains jours.
                                  </Text>
                                </Stack>
                              </CardContent>
                            </Card>
                          ) : (
                            <Card bordered className="p-6 w-full">
                              <CardContent>
                                <Heading level={3} className="mb-2">Prochaines etapes</Heading>
                                <Stack gap={2} className="text-left">
                                  <InfoRow icon={CheckCircle} className="text-emerald-600">
                                    Verifiez votre email pour la confirmation de l'entretien
                                  </InfoRow>
                                  <InfoRow icon={FileText} className="text-primary-600">
                                    Preparez votre CV et vos questions sur le programme
                                  </InfoRow>
                                  <InfoRow icon={Clock} className="text-primary-600">
                                    Soyez present a l'heure au lieu indique
                                  </InfoRow>
                                  <InfoRow icon={GraduationCap} className="text-primary-600">
                                    Preparez-vous a parler de votre motivation et de vos projets
                                  </InfoRow>
                                </Stack>
                              </CardContent>
                            </Card>
                          )}
                        </Stack>
                      );
                    })()}
                  </Center>
                ) : (
                  // Pas d'entretien reserve -> afficher le formulaire de reservation
                  <Stack gap={6}>
                    <Stack gap={2}>
                      <Heading level={2}>
                        {interviewBooking ? 'Votre creneau d\'entretien' : 'Reservez votre creneau d\'entretien'}
                      </Heading>
                      <Description>
                        {interviewBooking
                          ? 'Votre creneau d\'entretien de motivation a bien ete reserve. Vous recevrez une confirmation par email avec tous les details.'
                          : 'Felicitations ! Votre dossier a ete soumis avec succes. Veuillez maintenant reserver un creneau pour votre entretien de motivation.'
                        }
                      </Description>
                    </Stack>

                    {candidateData && (
                      <InterviewSlotBooking
                        candidateEmail={candidateData.email}
                        token={token}
                        onBooked={handleInterviewBooked}
                        onBookingStatusChange={setInterviewBooking}
                      />
                    )}
                  </Stack>
                )}
              </Stack>
            )}
          </CardContent>
        </Card>
      </PageContent>

      {/* Footer */}
      <PageSection bordered className="mt-12 py-6">
        <Center>
          <Stack gap={1} className="text-center">
            <Caption>2026 AEIG - African Excellence & Innovation Group</Caption>
            <Caption>
              Besoin d'aide ?{' '}
              <a href="mailto:support@aeig.ci" className="text-primary-600 hover:text-primary-700">
                support@aeig.ci
              </a>
            </Caption>
          </Stack>
        </Center>
      </PageSection>
    </Page>
  );
}
