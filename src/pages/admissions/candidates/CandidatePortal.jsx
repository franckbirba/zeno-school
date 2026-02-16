import React from 'react';
import { LogOut, CheckCircle, Clock, FileText, GraduationCap, Send, Calendar, CalendarDays, MapPin, UserPlus, X, Mail, UserCheck, ArrowRight, ChevronLeft, ChevronRight, Save } from 'lucide-react';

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
  TextLink,
  ZenoLogo,
  Toast,
} from '../../../components/ui';

import AdmissionForm from './components/AdmissionForm';
import CandidateQuizTaker from './components/CandidateQuizTaker';
import DocumentUpload from '../../shared/DocumentUpload';
import InterviewSlotBooking from '../interviews/components/InterviewSlotBooking';
import useCandidatePortal from './useCandidatePortal';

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
  const {
    // Auth
    user,
    logout,
    token,

    // Toast
    toastProps,

    // Step state
    currentStep,
    setCurrentStep,
    completedSteps,
    setCompletedSteps,

    // Data state
    candidateData,
    englishQuizId,
    technicalQuizId,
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
  } = useCandidatePortal();

  return (
    <Page className="min-h-screen bg-gray-50">
      {/* Unified Header - Logo, Welcome, Steps, User Info */}
      <div className="bg-white shadow-sm mx-6 mt-3 rounded-xl px-6 py-3">
        <Flex justify="between" align="center" gap={6}>
          {/* Left: Logo + Welcome */}
          <Inline gap={3} align="center" className="flex-shrink-0">
            <ZenoLogo size={64} />
            <Stack gap={0}>
              <Heading level={5} className="whitespace-nowrap">Espace Candidat</Heading>
              <Muted className="inline-flex items-center gap-1 text-[11px]">
                <Mail size={11} strokeWidth={ICON_STROKE} className="text-gray-400" />
                {user?.email}
              </Muted>
            </Stack>
          </Inline>

          {/* Center: Steps Progress - Inline + Progress circle */}
          <div className="flex-1 flex items-center justify-center gap-1.5 px-6">
            {steps.map((step, index) => {
              const status = getStepStatus(step.id);
              const isActive = currentStep === step.id;
              const Icon = step.icon;

              return (
                <React.Fragment key={step.id}>
                  <div
                    onClick={() => canAccessStep(step.id) && setCurrentStep(step.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                      isActive
                        ? 'bg-primary-50 ring-1 ring-primary-500'
                        : status === 'completed'
                        ? 'hover:bg-gray-50'
                        : 'opacity-40'
                    } ${canAccessStep(step.id) ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                  >
                    <Center
                      className={`w-6 h-6 rounded flex-shrink-0 ${
                        status === 'completed'
                          ? 'bg-emerald-100 text-emerald-600'
                          : isActive
                          ? 'bg-primary-100 text-primary-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle size={12} strokeWidth={ICON_STROKE} />
                      ) : (
                        <Icon size={12} strokeWidth={ICON_STROKE} />
                      )}
                    </Center>
                    <span
                      className={`text-xs font-medium whitespace-nowrap ${
                        isActive || status === 'completed'
                          ? 'text-gray-900'
                          : 'text-gray-500'
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>

                  {index < steps.length - 1 && (
                    <div className={`w-4 h-0.5 rounded-full flex-shrink-0 ${completedSteps[step.id] ? 'bg-emerald-400' : 'bg-gray-200'}`} />
                  )}
                </React.Fragment>
              );
            })}

            {/* Progress circle - right after steps */}
            <div className="ml-3">
              <CircularProgress
                value={completedCount}
                max={steps.length}
                size={40}
                strokeWidth={3}
                color="primary"
                showValue
              />
            </div>
          </div>

          {/* Right: User + Logout */}
          <Inline gap={2} align="center" className="flex-shrink-0">
            <Text variant="value" className="text-sm hidden sm:block">{user?.firstName}</Text>
            <Button
              variant="ghost"
              icon={LogOut}
              size="sm"
              onClick={logout}
            />
          </Inline>
        </Flex>
      </div>

      <PageContent className="max-w-7xl mx-auto px-6 py-2">

        {/* Events Section - Show if there are upcoming events for candidates */}
        {candidateEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length > 0 && (
          <div className="bg-white rounded-xl p-4 mb-4">
              <SectionHeader
                title={
                  <Inline gap={2}>
                    <CalendarDays size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-amber-600" />
                    <Text>Evenements a venir</Text>
                  </Inline>
                }
                actions={
                  <Small muted>
                    {candidateEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length} disponible(s)
                  </Small>
                }
              />
              <Grid columns={3} gap={3} className="mt-3">
                {candidateEvents
                  .filter(e => new Date(e.startDate || e.date) >= new Date())
                  .slice(0, 3)
                  .map(event => {
                    const eventDate = new Date(event.startDate || event.date);
                    const regStatus = event.myRegistration?.status ? RSVP_STATUS[event.myRegistration.status] : null;
                    const RegIcon = regStatus?.icon;
                    const isRegistered = event.myRegistration && ['registered', 'confirmed'].includes(event.myRegistration.status);

                    return (
                      <Card key={event._id} bordered className="p-3">
                        <CardContent>
                          <Stack gap={2}>
                            <Flex justify="between" align="start">
                              <Text variant="value">{event.name}</Text>
                              {regStatus && (
                                <Badge variant={regStatus.color === 'emerald' ? 'success' : regStatus.color === 'amber' ? 'warning' : 'info'}>
                                  <Inline gap={1}>
                                    {RegIcon && <RegIcon size={ICON_SIZE} strokeWidth={ICON_STROKE} />}
                                    <Text>{regStatus.label}</Text>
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
          </div>
        )}

        {/* Content Area - Fixed height with internal scroll */}
        <div className="bg-white rounded-xl flex flex-col h-[calc(100vh-140px)]">
          {/* Application Already Submitted - Status banner (sticky top) */}
          {candidateData?.stage === 'preregistered' && (
            <div className="flex-shrink-0 p-4 border-b border-[var(--border-subtle)]">
              <Flex gap={3} align="center">
                <Center className="w-8 h-8 bg-blue-50 rounded-lg flex-shrink-0">
                  <Clock size={14} strokeWidth={ICON_STROKE} className="text-blue-600" />
                </Center>
                <Stack gap={0} className="flex-1">
                  <Text variant="label">Dossier en cours d'examen</Text>
                  <Small muted>
                    {candidateData.submittedAt
                      ? `Soumis le ${new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
                      : 'Candidature soumise'}
                  </Small>
                </Stack>
              </Flex>
            </div>
          )}

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto p-5">
            {/* Step 1: Admission Form */}
            {currentStep === 1 && (
              <div className="flex flex-col h-full">
                <div className="flex-shrink-0 mb-4">
                  <Heading level={3}>
                    Formulaire de preinscription
                  </Heading>
                  <Small muted>
                    Remplissez le formulaire ci-dessous avec vos informations academiques et professionnelles.
                  </Small>
                </div>

                <div className="flex-1 min-h-0">
                  <AdmissionForm
                    ref={formRef}
                    userId={user?.id}
                    userEmail={user?.email}
                    initialData={candidateData}
                    onComplete={handleFormComplete}
                    onStepChange={setFormState}
                  />
                </div>
              </div>
            )}

            {/* Step 2: English Quiz */}
            {currentStep === 2 && (
              <div className="h-full flex flex-col">
                {candidateData?.stage === 'preregistered' ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Stack gap={4} className="items-center text-center max-w-md">
                      <Center className="w-20 h-20 bg-emerald-100 rounded-full">
                        <CheckCircle size={40} strokeWidth={1.5} className="text-emerald-600" />
                      </Center>
                      <Stack gap={2} className="items-center">
                        <Heading level={2}>Test d'anglais complete</Heading>
                        {candidateData.quizResults?.find(qr => qr.quizId === englishQuizId) && (
                          <Stack gap={2} className="items-center">
                            <Text variant="body" muted>
                              {new Date(candidateData.quizResults.find(qr => qr.quizId === englishQuizId).completedAt).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                              {' '}&bull;{' '}
                              {formatTimeSpent(getTimeSpent(candidateData.quizResults.find(qr => qr.quizId === englishQuizId)))}
                            </Text>
                            <Badge variant="success" className="text-sm px-3 py-1">
                              {candidateData.quizResults.find(qr => qr.quizId === englishQuizId).passed ? 'Reussi' : 'Complete'}
                            </Badge>
                          </Stack>
                        )}
                      </Stack>
                    </Stack>
                  </div>
                ) : (
                  <Stack gap={4}>
                    <Heading level={3}>Test d'anglais</Heading>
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
                            <Card className="p-3">
                              <Small muted>
                                <Strong>Pour l'admin :</Strong> Allez dans Parametres - Admission - Configurer le quiz d'anglais
                              </Small>
                            </Card>
                          </Stack>
                        </PageSection>
                      )}
                    </Stack>
                  </Stack>
                )}
              </div>
            )}

            {/* Step 3: Technical Quiz */}
            {currentStep === 3 && (
              <div className="h-full flex flex-col">
                {candidateData?.stage === 'preregistered' ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Stack gap={4} className="items-center text-center max-w-md">
                      <Center className="w-20 h-20 bg-emerald-100 rounded-full">
                        <CheckCircle size={40} strokeWidth={1.5} className="text-emerald-600" />
                      </Center>
                      <Stack gap={2} className="items-center">
                        <Heading level={2}>Test technique complete</Heading>
                        {(() => {
                          const result = candidateData.quizResults?.find(qr => qr.quizId === technicalQuizId);
                          return result;
                        })() && (
                          <Stack gap={2} className="items-center">
                            <Text variant="body" muted>{candidateData.program}</Text>
                            <Text variant="body" muted>
                              {new Date(candidateData.quizResults.find(qr => qr.quizId === technicalQuizId).completedAt).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                              {' '}&bull;{' '}
                              {formatTimeSpent(getTimeSpent(candidateData.quizResults.find(qr => qr.quizId === technicalQuizId)))}
                            </Text>
                            <Badge variant="success" className="text-sm px-3 py-1">
                              {candidateData.quizResults.find(qr => qr.quizId === technicalQuizId).passed ? 'Reussi' : 'Complete'}
                            </Badge>
                          </Stack>
                        )}
                      </Stack>
                    </Stack>
                  </div>
                ) : technicalQuizId ? (
                  <Stack gap={4}>
                    <Heading level={3}>Test technique</Heading>
                    <Description>
                      Passez le test technique correspondant a la specialite choisie : {candidateData?.program || 'Non defini'}.
                    </Description>
                    <Inline gap={4}>
                      <InfoRow icon={Clock}>Duree : selon le test</InfoRow>
                      <InfoRow icon={FileText}>Questions techniques</InfoRow>
                    </Inline>
                    <CandidateQuizTaker
                      quizId={technicalQuizId}
                      quizType="technical"
                      onComplete={handleQuizComplete}
                    />
                  </Stack>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <Stack gap={4} className="items-center text-center max-w-md">
                      <Center className="w-20 h-20 bg-emerald-100 rounded-full">
                        <CheckCircle size={40} strokeWidth={1.5} className="text-emerald-600" />
                      </Center>
                      <Stack gap={2} className="items-center">
                        <Heading level={2}>Aucun test technique requis</Heading>
                        <Text variant="body" muted className="text-center">
                          Votre specialite ({candidateData?.program}) ne necessite pas de test technique.
                        </Text>
                      </Stack>
                    </Stack>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Documents */}
            {currentStep === 4 && (
              <Stack gap={4}>
                <Stack gap={1}>
                  <Heading level={3}>
                    Documents administratifs
                  </Heading>
                  <Small muted>
                    {candidateData?.program && cursus.find(c => c.name === candidateData.program)?.requiredDiploma
                      ? `Documents requis : carte d'identite et justificatif de diplome.`
                      : 'Document requis : carte d\'identite uniquement.'}
                  </Small>
                </Stack>

                {candidateData && (
                  <DocumentUpload
                    entityId={candidateData._id}
                    entityType="candidate"
                    documents={candidateData.documents || []}
                    onUpload={() => fetchCandidateData()}
                    onRefresh={fetchCandidateData}
                    requiredDiploma={cursus.find(c => c.name === candidateData.program)?.requiredDiploma}
                    readOnly={['preregistered', 'interview', 'interviewed', 'accepted', 'enrolled'].includes(candidateData.stage)}
                  />
                )}
              </Stack>
            )}

            {/* Step 5: Final Submission */}
            {currentStep === 5 && (
              <div className="h-full flex flex-col">
                {candidateData && ['preregistered', 'interview', 'interviewed', 'accepted', 'enrolled'].includes(candidateData.stage) ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Stack gap={4} className="items-center text-center max-w-md">
                      <Center className="w-20 h-20 bg-emerald-100 rounded-full">
                        <CheckCircle size={40} strokeWidth={1.5} className="text-emerald-600" />
                      </Center>
                      <Stack gap={2} className="items-center">
                        <Heading level={2}>Candidature deja soumise</Heading>
                        <Text variant="body" muted className="text-center">
                          {candidateData.submittedAt
                            ? `Votre dossier a ete soumis le ${new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}. Notre equipe l'examine actuellement.`
                            : 'Votre dossier a ete soumis. Notre equipe l\'examine actuellement.'}
                        </Text>
                      </Stack>
                    </Stack>
                  </div>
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

                    <div className="bg-gray-50 rounded-xl p-6 w-full">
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
                          className="border-b-0"
                        />
                      </Stack>
                    </div>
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

                    <Card className="p-6 w-full">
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
                  </Stack>
                )}
              </div>
            )}

            {/* Step 6: Interview Slot Booking */}
            {currentStep === 6 && (
              <div className="h-full flex flex-col">
                {/* Si l'entretien existe deja, afficher le statut */}
                {candidateData?.interviews?.some(interview => interview.type === 'motivation') ? (
                  <div className="flex-1 flex items-center justify-center">
                    {(() => {
                      const motivationInterview = candidateData.interviews.find(interview => interview.type === 'motivation');
                      const isCompleted = motivationInterview?.status === 'completed' || motivationInterview?.status === 'attended';

                      return (
                        <Stack gap={4} className="items-center text-center max-w-md">
                          <Center className={`w-20 h-20 rounded-full ${
                            isCompleted ? 'bg-emerald-100' : 'bg-blue-100'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle size={40} strokeWidth={1.5} className="text-emerald-600" />
                            ) : (
                              <Calendar size={40} strokeWidth={1.5} className="text-blue-600" />
                            )}
                          </Center>

                          <Stack gap={2} className="items-center">
                            <Heading level={2}>
                              {isCompleted ? 'Entretien realise' : 'Entretien planifie'}
                            </Heading>
                          </Stack>

                          <Card className="p-6 w-full">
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
                            <Card className="p-4 w-full">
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
                            <Card className="p-6 w-full">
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
                  </div>
                ) : (
                  // Pas d'entretien reserve -> afficher le formulaire de reservation
                  <Stack gap={4} className="flex-1">
                    <Stack gap={1}>
                      <Heading level={3}>
                        {interviewBooking ? 'Votre creneau d\'entretien' : 'Reservez votre creneau d\'entretien'}
                      </Heading>
                      <Small muted>
                        {interviewBooking
                          ? 'Votre creneau d\'entretien de motivation a bien ete reserve.'
                          : 'Veuillez reserver un creneau pour votre entretien de motivation.'
                        }
                      </Small>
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
              </div>
            )}
          </div>

          {/* Fixed Action Footer */}
          <div className="flex-shrink-0 border-t border-[var(--border-subtle)] px-5 py-3">
            <Flex justify="between" align="center">
              {/* Left side - Previous button or copyright */}
              <div>
                {currentStep === 1 && !formState.isFirstStep ? (
                  <Button
                    variant="ghost"
                    icon={ChevronLeft}
                    onClick={() => formRef.current?.goPrev()}
                  >
                    Precedent
                  </Button>
                ) : (
                  <Caption className="hidden sm:block">
                    © 2026 AEIG · <TextLink href="mailto:support@aeig.ci" external>support@aeig.ci</TextLink>
                  </Caption>
                )}
              </div>

              {/* Right side - Action buttons */}
              <div>
                {/* Step 1: Form navigation - Next/Submit button */}
                {currentStep === 1 && (
                  formState.isLastStep ? (
                    <Button
                      variant="primary"
                      icon={Save}
                      loading={formState.submitting}
                      disabled={formState.submitting}
                      onClick={() => formRef.current?.submit()}
                    >
                      {formState.submitting ? 'Enregistrement...' : 'Enregistrer et continuer'}
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      icon={ChevronRight}
                      iconPosition="right"
                      onClick={() => formRef.current?.goNext()}
                    >
                      Suivant
                    </Button>
                  )
                )}

                {/* Step 2: English Quiz - Next button when test complete */}
                {currentStep === 2 && (completedSteps[2] || candidateData?.stage === 'preregistered') && (
                  <Button
                    variant="primary"
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={() => setCurrentStep(3)}
                  >
                    Continuer
                  </Button>
                )}

                {/* Step 3: Technical Quiz - Next button when complete or not required */}
                {currentStep === 3 && (completedSteps[3] || candidateData?.stage === 'preregistered' || !technicalQuizId) && (
                  <Button
                    variant="primary"
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={() => {
                      if (!technicalQuizId) {
                        setCompletedSteps(prev => ({ ...prev, 3: true }));
                      }
                      setCurrentStep(4);
                    }}
                  >
                    Continuer
                  </Button>
                )}

                {/* Step 4: Documents - Next button */}
                {currentStep === 4 && candidateData?.stage !== 'preregistered' && (
                  <Button
                    variant="primary"
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={handleDocumentsComplete}
                  >
                    Continuer
                  </Button>
                )}

                {/* Step 5: Validation - Submit button (only if not already submitted) */}
                {currentStep === 5 && candidateData && !['preregistered', 'interview', 'interviewed', 'accepted', 'enrolled'].includes(candidateData.stage) && !submitSuccess && (
                  <Button
                    variant="primary"
                    icon={Send}
                    loading={submitting}
                    disabled={submitting}
                    onClick={handleFinalSubmit}
                  >
                    {submitting ? 'Envoi...' : 'Soumettre ma candidature'}
                  </Button>
                )}

                {/* Step 5: After submit - Go to interview if available */}
                {currentStep === 5 && submitSuccess && candidateData?.interviewSlotsAvailable && (
                  <Button
                    variant="primary"
                    icon={Calendar}
                    onClick={() => setCurrentStep(6)}
                  >
                    Reserver mon entretien
                  </Button>
                )}
              </div>
            </Flex>
          </div>
        </div>
      </PageContent>
      <Toast {...toastProps} />
    </Page>
  );
}
