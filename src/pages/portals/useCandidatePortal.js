import { useState, useEffect, useRef } from 'react';
import { FileText, GraduationCap, Send, Calendar } from 'lucide-react';
import { useToast } from '../../components/ui';
import { useAuthStore } from '../../store/authStore';
import apiService from '../../services/apiService';
import { apiUrl } from '../../config/api';
import { useTracking } from '../../hooks/useTracking';

export default function useCandidatePortal() {
  const { user, logout: rawLogout, token } = useAuthStore();
  const { toastProps, showToast } = useToast();
  const { track, startTimer, stopTimer } = useTracking();

  // Wrap logout to track session end
  const logout = () => {
    track('portal_session_end', { email: user?.email, reason: 'logout' });
    rawLogout();
  };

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

  // Form ref and state for controlling AdmissionForm from portal footer
  const formRef = useRef(null);
  const [formState, setFormState] = useState({
    currentStep: 0,
    totalSteps: 4,
    isFirstStep: true,
    isLastStep: false,
    submitting: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchCursus();
    fetchCandidateEvents();
  }, []);

  useEffect(() => {
    if (user?.email) {
      fetchCandidateData();
      track('portal_session_start', { email: user.email });
      startTimer('form_step_1');

      // Track session end on tab close / navigate away
      const handleSessionEnd = () => {
        track('portal_session_end', { email: user.email, reason: 'tab_close' });
      };
      window.addEventListener('beforeunload', handleSessionEnd);
      return () => window.removeEventListener('beforeunload', handleSessionEnd);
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
        } else {
          setTechnicalQuizId(null);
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
    } else {
      const technicalQuizCompleted = candidateData.quizResults?.some(qr => qr.quizId === technicalQuizId);
      if (technicalQuizCompleted) {
        newCompletedSteps[3] = true;
      }
    }

    // Etape 4: Documents completes si au moins une piece d'identite est uploadee
    const hasIdCard = candidateData.documents?.some(doc => doc.type === 'id_card');
    // Si le cursus necessite un diplome, verifier qu'il est present
    const requiresDiploma = selectedCursus?.requiredDiploma;
    const hasDiploma = candidateData.documents?.some(doc => doc.type === 'diploma');
    const documentsComplete = hasIdCard && (requiresDiploma ? hasDiploma : true);

    if (documentsComplete) {
      newCompletedSteps[4] = true;
    }

    // Etape 5: Validation complete si le dossier est soumis (stage >= preregistered)
    if (candidateData.stage === 'preregistered' || candidateData.stage === 'interview' || candidateData.stage === 'interviewed' || candidateData.stage === 'accepted' || candidateData.stage === 'enrolled') {
      newCompletedSteps[5] = true; // Final submission completed
    }

    // Etape 6: Entretien complete si le candidat a un entretien de type motivation
    const hasMotivationInterview = candidateData.interviews?.some(interview => interview.type === 'motivation');
    if (hasMotivationInterview) {
      newCompletedSteps[6] = true;
    }

    setCompletedSteps(newCompletedSteps);
    // Redirection : uniquement au premier chargement
    if (!hasRedirected) {
      // Si l'entretien est deja passe (etape 6 completee), afficher l'etape 6 avec le statut
      if (hasMotivationInterview) {
        setCurrentStep(6);
        setHasRedirected(true);
      } else if (candidateData.stage === 'preregistered') {
        // Si le dossier est preinscrit et invite aux entretiens, aller a l'etape 6
        if (candidateData.interviewSlotsAvailable) {
          setCurrentStep(6);
          setHasRedirected(true);
        } else {
          // Sinon rester sur l'etape 5 (validation)
          setCurrentStep(5);
          setHasRedirected(true);
        }
      } else {
        // Rediriger vers la premiere etape non completee pour les dossiers en cours
        const availableSteps = candidateData.interviewSlotsAvailable ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];
        const firstIncompleteStep = availableSteps.find(stepId => !newCompletedSteps[stepId]);
        if (firstIncompleteStep && currentStep !== firstIncompleteStep) {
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
      showToast(error.message || 'Erreur lors de l\'inscription', 'error');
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
      showToast(error.message || 'Erreur lors de la desinscription', 'error');
    } finally {
      setEventLoading(null);
    }
  };

  // Filtrer les etapes selon l'etat du candidat
  const getVisibleSteps = () => {
    const baseSteps = [
      {
        id: 1,
        title: 'Formulaire',
        fullTitle: 'Formulaire de preinscription',
        description: 'Completez votre dossier de candidature',
        icon: FileText,
        component: 'form',
      },
      {
        id: 2,
        title: 'Anglais',
        fullTitle: 'Test d\'anglais',
        description: 'Evaluez votre niveau d\'anglais',
        icon: GraduationCap,
        component: 'english-quiz',
      },
      {
        id: 3,
        title: 'Technique',
        fullTitle: 'Test technique',
        description: 'Evaluez vos competences techniques',
        icon: GraduationCap,
        component: 'technical-quiz',
      },
      {
        id: 4,
        title: 'Documents',
        fullTitle: 'Documents',
        description: 'Televersez vos pieces justificatives',
        icon: FileText,
        component: 'documents',
      },
      {
        id: 5,
        title: 'Validation',
        fullTitle: 'Validation',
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
        fullTitle: 'Entretien',
        description: hasInterview ? 'Statut de votre entretien' : 'Reservez votre creneau d\'entretien',
        icon: Calendar,
        component: 'interview',
      });
    }

    return baseSteps;
  };

  const steps = getVisibleSteps();

  const handleFormComplete = (response) => {
    const duration = stopTimer('form_step_1');
    track('form_step_complete', { stepId: 1, stepName: 'Formulaire preinscription', duration });
    setCompletedSteps(prev => ({ ...prev, 1: true }));
    fetchCandidateData();
    setTimeout(() => {
      setCurrentStep(2);
      startTimer('form_step_2');
    }, 2000);
  };

  const handleQuizComplete = (data) => {
    const { quizType } = data;

    if (quizType === 'english') {
      const duration = stopTimer('form_step_2');
      track('quiz_complete', { quizType: 'english', stepId: 2, score: data.score, duration });
      setCompletedSteps(prev => ({ ...prev, 2: true }));
      fetchCandidateData();
      setTimeout(() => {
        setCurrentStep(3);
        startTimer('form_step_3');
      }, 3000);
    } else if (quizType === 'technical') {
      const duration = stopTimer('form_step_3');
      track('quiz_complete', { quizType: 'technical', stepId: 3, score: data.score, duration });
      setCompletedSteps(prev => ({ ...prev, 3: true }));
      fetchCandidateData();
      setTimeout(() => {
        setCurrentStep(4);
        startTimer('form_step_4');
      }, 3000);
    }
  };

  const handleDocumentsComplete = () => {
    const duration = stopTimer('form_step_4');
    track('documents_uploaded', { stepId: 4, duration });
    setCompletedSteps(prev => ({ ...prev, 4: true }));
    setTimeout(() => {
      setCurrentStep(5);
    }, 1000);
  };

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
      track('application_submitted', { candidateId: candidateData._id });

      // Refresh candidate data to get updated stage
      fetchCandidateData();

    } catch (error) {
      console.error('Error submitting application:', error);
      showToast('Erreur lors de la soumission de votre candidature. Veuillez reessayer.', 'error');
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
    track('interview_booked', { slotId: slot?._id, date: slot?.date });
    setCompletedSteps(prev => ({ ...prev, 6: true }));
    fetchCandidateData();
  };

  const completedCount = Object.values(completedSteps).filter(Boolean).length;

  return {
    // Auth
    user,
    logout,
    token,

    // Toast
    toastProps,
    showToast,

    // Step state
    currentStep,
    setCurrentStep,
    completedSteps,
    setCompletedSteps,

    // Data state
    candidateData,
    englishQuizId,
    technicalQuizId,
    appSettings,
    cursus,
    interviewBooking,
    setInterviewBooking,
    candidateEvents,
    eventLoading,

    // Form state
    formRef,
    formState,
    setFormState,

    // Submit state
    submitting,
    submitSuccess,

    // Derived
    steps,
    completedCount,

    // Handlers
    handleEventRegister,
    handleEventUnregister,
    handleFormComplete,
    handleQuizComplete,
    handleDocumentsComplete,
    handleFinalSubmit,
    getStepStatus,
    canAccessStep,
    handleInterviewBooked,
    fetchCandidateData,
  };
}
