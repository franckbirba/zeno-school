import React from 'react';
import { LogOut, CheckCircle, Clock, FileText, GraduationCap, Send, Calendar, CalendarDays, MapPin, UserPlus, X, Mail, UserCheck, ArrowRight, ChevronLeft, ChevronRight, Save, ExternalLink } from 'lucide-react';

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
} from '../../components/ui';

import { CandidateQuizTaker, StepContent } from '../shared/admission-form';
import { FormRenderer } from '../../components/forms';
import DocumentUpload from '../shared/DocumentUpload';
import InterviewSlotBooking from '../admissions/interviews/components/InterviewSlotBooking';
import useCandidatePortal from './useCandidatePortal';
import { ChatWidget } from '../../components/chat';
import { useEffect } from 'react';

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

// Completed step card — replaces the ugly big-icon-on-white-void pattern
const CompletedCard = ({ icon: Icon = CheckCircle, title, subtitle, details, action }) => (
  <div className="max-w-md mx-auto mt-8">
    <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm">
      <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
        <Icon size={22} className="text-emerald-600" />
      </div>
      <h3 className="text-base font-semibold text-gray-900 mb-1">{title}</h3>
      {subtitle && <p className="text-sm text-gray-500 mb-3">{subtitle}</p>}
      {details && (
        <div className="bg-gray-50 rounded-lg p-3 space-y-1.5 text-left mb-3">
          {details.map((d, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-gray-500">{d.label}</span>
              <span className="font-medium text-gray-900">{d.value}</span>
            </div>
          ))}
        </div>
      )}
      {action}
    </div>
  </div>
);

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
    meetingInvitation,
    candidateEvents,
    eventLoading,

    // Form state
    formRef,
    formState,
    setFormState,
    admissionForm,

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

  // Apply Epitech theme on the candidate portal
  useEffect(() => {
    const prev = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', 'epitech');
    return () => {
      if (prev) document.documentElement.setAttribute('data-theme', prev);
    };
  }, []);

  return (
    <Page className="min-h-screen bg-[#f0f4f8]">
      {/* ── Branded top bar ── */}
      <div className="bg-[#013AFB] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Inline gap={3} align="center">
            <ZenoLogo size={36} className="brightness-0 invert" />
            <Stack gap={0}>
              <span className="text-sm font-bold tracking-tight">Epitech Africa</span>
              <span className="text-xs text-blue-200 hidden sm:inline">Espace Candidat</span>
            </Stack>
          </Inline>
          <Inline gap={3} align="center">
            <span className="text-xs text-blue-100 hidden sm:inline">{user?.email}</span>
            <span className="inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-full text-xs font-semibold text-white">
              {completedCount}/{steps.length}
            </span>
            <button onClick={logout} className="p-1.5 rounded-md hover:bg-white/10 transition-colors" title="Se deconnecter">
              <LogOut size={16} strokeWidth={1.5} />
            </button>
          </Inline>
        </div>
      </div>

      {/* ── Stepper — clean tab style ── */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <nav className="flex items-center overflow-x-auto scrollbar-hide -mb-px">
            {/* Dashboard tab */}
            <button
              onClick={() => setCurrentStep(0)}
              className={`relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                currentStep === 0
                  ? 'border-[#013AFB] text-[#013AFB]'
                  : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50/50'
              }`}
            >
              Mon dossier
            </button>
            {/* Step tabs */}
            {steps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isDone = completedSteps[step.id];
              const canAccess = canAccessStep(step.id);

              return (
                <button
                  key={step.id}
                  onClick={() => canAccess && setCurrentStep(step.id)}
                  disabled={!canAccess}
                  className={`relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                    isActive
                      ? 'border-[#013AFB] text-[#013AFB]'
                      : isDone
                      ? 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50/50'
                      : 'border-transparent text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <span className={`text-xs font-normal ${isActive ? 'text-[#013AFB]' : isDone ? 'text-emerald-500' : 'text-gray-400'}`}>{index + 1}.</span>
                  {step.title}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <PageContent className="max-w-7xl mx-auto px-3 sm:px-6 py-2">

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
                  <Clock size={18} strokeWidth={ICON_STROKE} className="text-blue-600" />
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
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 max-w-5xl mx-auto w-full">
            {/* Dashboard — overview when step is 0 */}
            {currentStep === 0 && (
              <div className="space-y-6">
                {/* Welcome */}
                <div>
                  <Heading level={2}>Bonjour{candidateData?.firstName ? `, ${candidateData.firstName}` : ''} !</Heading>
                  <Text variant="body" muted className="mt-1">
                    Bienvenue dans votre espace candidat. Voici l'avancement de votre dossier de candidature.
                  </Text>
                </div>

                {/* Progress — compact list, not card grid */}
                {(() => {
                  const allDone = steps.filter(s => s.id > 0).every(s => completedSteps[s.id]);
                  const nextStep = steps.find(s => s.id > 0 && !completedSteps[s.id] && canAccessStep(s.id));
                  const doneCount = steps.filter(s => s.id > 0 && completedSteps[s.id]).length;
                  const totalSteps = steps.filter(s => s.id > 0).length;

                  return (
                    <div className="space-y-4">
                      {/* Progress bar */}
                      <div>
                        <Flex justify="between" align="center" className="mb-1.5">
                          <span className="text-sm font-medium text-gray-700">
                            {allDone ? 'Dossier complet' : `${doneCount} sur ${totalSteps} etapes completees`}
                          </span>
                          <span className="text-sm font-semibold text-gray-900">{Math.round((doneCount / totalSteps) * 100)}%</span>
                        </Flex>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${allDone ? 'bg-emerald-500' : 'bg-[#013AFB]'}`}
                            style={{ width: `${(doneCount / totalSteps) * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Step list — compact */}
                      <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 overflow-hidden">
                        {steps.filter(s => s.id > 0).map((step) => {
                          const isDone = completedSteps[step.id];
                          const canAccess = canAccessStep(step.id);

                          // Build detail string per step
                          let detail = null;
                          if (isDone && candidateData) {
                            if (step.id === 1) {
                              detail = candidateData.program || 'Complete';
                            } else if (step.id === 2) {
                              const qr = candidateData.quizResults?.find(q => q.quizId === englishQuizId);
                              if (qr) {
                                const date = new Date(qr.completedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                                detail = `${date} · ${qr.passed ? 'Reussi' : 'Termine'} · ${formatTimeSpent(getTimeSpent(qr))}`;
                              }
                            } else if (step.id === 3) {
                              const qr = candidateData.quizResults?.find(q => q.quizId === technicalQuizId);
                              if (qr) {
                                const date = new Date(qr.completedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                                detail = `${date} · ${qr.passed ? 'Reussi' : 'Termine'}`;
                              } else {
                                detail = 'Non requis pour ce cursus';
                              }
                            } else if (step.id === 4) {
                              const docCount = candidateData.documents?.length || 0;
                              detail = `${docCount} document${docCount > 1 ? 's' : ''} televerse${docCount > 1 ? 's' : ''}`;
                            } else if (step.id === 5) {
                              if (candidateData.submittedAt) {
                                detail = `Soumis le ${new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
                              }
                            } else if (step.id === 6) {
                              const mi = candidateData.interviews?.find(i => i.type === 'motivation');
                              if (mi?.date) {
                                const date = new Date(mi.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                                const status = mi.status === 'completed' || mi.status === 'attended' ? 'Realise' : 'Planifie';
                                detail = `${date}${mi.location ? ` · ${mi.location}` : ''} · ${status}`;
                              }
                            }
                          }

                          return (
                            <button
                              key={step.id}
                              onClick={() => canAccess && setCurrentStep(step.id)}
                              disabled={!canAccess}
                              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                                canAccess ? 'hover:bg-gray-50' : 'opacity-40 cursor-not-allowed'
                              }`}
                            >
                              <span className="text-xs text-gray-400 w-5 text-center flex-shrink-0">{step.id}.</span>
                              <div className="flex-1 min-w-0">
                                <span className="text-sm font-medium text-gray-900">{step.fullTitle || step.title}</span>
                                {detail && <p className="text-xs text-gray-500 mt-0.5 truncate">{detail}</p>}
                              </div>
                              {isDone ? (
                                <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium flex-shrink-0">OK</span>
                              ) : canAccess ? (
                                <ArrowRight size={18} className="text-gray-400 flex-shrink-0" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>

                      {/* Next action CTA */}
                      {nextStep && (
                        <div className="bg-[#013AFB]/5 border border-[#013AFB]/15 rounded-xl p-4 flex items-center justify-between">
                          <div>
                            <h4 className="text-sm font-semibold text-[#013AFB]">Prochaine etape : {nextStep.fullTitle || nextStep.title}</h4>
                            <p className="text-xs text-gray-500 mt-0.5">{nextStep.description}</p>
                          </div>
                          <Button variant="primary" size="sm" onClick={() => setCurrentStep(nextStep.id)}>
                            Commencer <ArrowRight size={18} className="ml-1" />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Application info */}
                {candidateData && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Informations de votre candidature</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {candidateData.program && (
                        <div><span className="text-gray-500">Cursus</span><p className="font-medium">{candidateData.program}</p></div>
                      )}
                      {candidateData.stage && (
                        <div><span className="text-gray-500">Statut</span><p className="font-medium capitalize">{candidateData.stage}</p></div>
                      )}
                      {candidateData.createdAt && (
                        <div><span className="text-gray-500">Date d'inscription</span><p className="font-medium">{new Date(candidateData.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
                      )}
                      {candidateData.submittedAt && (
                        <div><span className="text-gray-500">Date de soumission</span><p className="font-medium">{new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
                      )}
                    </div>
                  </div>
                )}

                {/* Help section */}
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Besoin d'aide ?</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>Si vous rencontrez des difficultes pour completer votre dossier, n'hesitez pas a nous contacter :</p>
                    <div className="flex items-center gap-2">
                      <Mail size={18} className="text-gray-400" />
                      <a href="mailto:support@aeig.ci" className="text-[#013AFB] hover:underline">support@aeig.ci</a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Admission Form (loaded from Form Builder) */}
            {currentStep === 1 && (
              <StepContent
                title={admissionForm?.title || 'Formulaire de preinscription'}
                subtitle={admissionForm?.description || 'Remplissez le formulaire ci-dessous avec vos informations academiques et professionnelles.'}
              >
                {admissionForm ? (
                  <FormRenderer
                    form={admissionForm}
                    mode="classic"
                    compact
                    initialValues={candidateData || {}}
                    onComplete={(response) => handleFormComplete(response.values)}
                  />
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <FileText size={32} className="mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Chargement du formulaire...</p>
                  </div>
                )}
              </StepContent>
            )}

            {/* Step 2: English Quiz */}
            {currentStep === 2 && (
              <>
                {candidateData?.stage === 'preregistered' ? (
                  <StepContent title="Test d'anglais" subtitle="Vous avez deja complete cette etape.">
                    {(() => {
                      const qr = candidateData.quizResults?.find(q => q.quizId === englishQuizId);
                      return (
                        <CompletedCard
                          title="Test d'anglais complete"
                          subtitle={qr ? new Date(qr.completedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : null}
                          details={qr ? [
                            { label: 'Duree', value: formatTimeSpent(getTimeSpent(qr)) },
                            { label: 'Resultat', value: qr.passed ? 'Reussi' : 'Complete' },
                          ] : null}
                        />
                      );
                    })()}
                  </StepContent>
                ) : (
                  <StepContent
                    title="Test d'anglais"
                    subtitle="Passez le test d'anglais pour evaluer votre niveau. Ce test est obligatoire pour tous les candidats."
                  >
                    <Stack gap={4}>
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
                  </StepContent>
                )}
              </>
            )}

            {/* Step 3: Technical Quiz */}
            {currentStep === 3 && (
              <>
                {candidateData?.stage === 'preregistered' ? (
                  <StepContent title="Test technique" subtitle="Vous avez deja complete cette etape.">
                    {(() => {
                      const qr = candidateData.quizResults?.find(q => q.quizId === technicalQuizId);
                      return (
                        <CompletedCard
                          title="Test technique complete"
                          subtitle={candidateData.program}
                          details={qr ? [
                            { label: 'Duree', value: formatTimeSpent(getTimeSpent(qr)) },
                            { label: 'Resultat', value: qr.passed ? 'Reussi' : 'Complete' },
                          ] : null}
                        />
                      );
                    })()}
                  </StepContent>
                ) : technicalQuizId ? (
                  <StepContent
                    title="Test technique"
                    subtitle={`Passez le test technique correspondant a la specialite choisie : ${candidateData?.program || 'Non defini'}.`}
                  >
                    <Stack gap={4}>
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
                  </StepContent>
                ) : (
                  <StepContent title="Test technique" subtitle={`Votre specialite (${candidateData?.program}) ne necessite pas de test technique.`}>
                    <CompletedCard
                      title="Aucun test technique requis"
                      subtitle="Vous pouvez passer a l'etape suivante."
                      action={
                        <Button variant="primary" size="sm" className="mt-2" onClick={() => setCurrentStep(4)}>
                          Continuer <ArrowRight size={18} className="ml-1" />
                        </Button>
                      }
                    />
                  </StepContent>
                )}
              </>
            )}

            {/* Step 4: Documents */}
            {currentStep === 4 && (
              <StepContent
                title="Documents administratifs"
                subtitle={candidateData?.program && cursus.find(c => c.name === candidateData.program)?.requiredDiploma
                  ? `Documents requis : carte d'identite et justificatif de diplome.`
                  : 'Document requis : carte d\'identite uniquement.'}
              >
                {candidateData && (
                  <DocumentUpload
                    entityId={candidateData._id}
                    entityType="candidate"
                    documents={candidateData.documents || []}
                    onUpload={() => fetchCandidateData()}
                    onRefresh={fetchCandidateData}
                    requiredDiploma={cursus.find(c => c.name === candidateData.program)?.requiredDiploma}
                    readOnly={
                      ['preregistered', 'interview', 'interviewed', 'accepted', 'enrolled'].includes(candidateData.stage)
                      && !(candidateData.documents || []).some(d => d.status === 'rejected')
                    }
                  />
                )}
              </StepContent>
            )}

            {/* Step 5: Final Submission */}
            {currentStep === 5 && (
              <>
                {candidateData && ['preregistered', 'interview', 'interviewed', 'accepted', 'enrolled'].includes(candidateData.stage) ? (
                  <StepContent title="Validation de votre candidature" subtitle="Votre candidature a deja ete soumise.">
                    <CompletedCard
                      icon={Send}
                      title="Candidature soumise"
                      subtitle="Notre equipe examine actuellement votre dossier."
                      details={[
                        { label: 'Date de soumission', value: candidateData.submittedAt ? new Date(candidateData.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A' },
                        { label: 'Statut', value: 'En cours d\'examen' },
                      ]}
                    />
                  </StepContent>
                ) : !submitSuccess ? (
                  <StepContent
                    title="Validation de votre candidature"
                    subtitle="Verifiez que toutes les informations sont completes avant de soumettre votre dossier."
                  >
                    <Stack gap={6} className="max-w-2xl mx-auto">
                      <div className="bg-gray-50 rounded-xl p-6">
                        <Heading level={3} className="mb-4">Recapitulatif des etapes</Heading>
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

                      <Text variant="body" muted className="text-center">
                        En soumettant votre candidature, vous confirmez que toutes les informations fournies sont exactes et completes.
                      </Text>
                    </Stack>
                  </StepContent>
                ) : (
                  <StepContent
                    title="Validation de votre candidature"
                    subtitle="Votre candidature a ete soumise avec succes."
                  >
                    <Center className="py-8">
                      <Stack gap={4} className="items-center text-center max-w-md">
                        <Center className="w-20 h-20 bg-emerald-100 rounded-full">
                          <CheckCircle size={40} strokeWidth={1.5} className="text-emerald-600" />
                        </Center>
                        <Stack gap={2} className="items-center">
                          <Heading level={3}>Candidature soumise avec succes</Heading>
                          <Text variant="body" muted className="text-center">
                            Votre dossier de candidature a ete transmis a notre equipe d'admission. Vous recevrez un email de confirmation dans les prochaines minutes.
                          </Text>
                          {candidateData?.interviewSlotsAvailable && (
                            <Badge variant="info" className="mt-2">
                              Prochaine etape : Reservez votre entretien
                            </Badge>
                          )}
                        </Stack>
                      </Stack>
                    </Center>
                  </StepContent>
                )}
              </>
            )}

            {/* Step 6: Interview Slot Booking */}
            {currentStep === 6 && (
              <>
                {/* Si l'entretien existe deja, afficher le statut */}
                {candidateData?.interviews?.some(interview => interview.type === 'motivation') ? (
                  (() => {
                    const mi = candidateData.interviews.find(i => i.type === 'motivation');
                    const isDone = mi?.status === 'completed' || mi?.status === 'attended';
                    const statusLabel = mi?.status === 'completed' ? 'Complete' : mi?.status === 'attended' ? 'Realise' : mi?.status === 'scheduled' ? 'Planifie' : mi?.status === 'confirmed' ? 'Confirme' : 'Reserve';
                    return (
                      <StepContent title="Entretien de motivation" subtitle={isDone ? 'Votre entretien a ete realise.' : 'Votre creneau est reserve.'}>
                        <CompletedCard
                          icon={isDone ? CheckCircle : Calendar}
                          title={isDone ? 'Entretien realise' : 'Entretien planifie'}
                          details={[
                            ...(mi?.date ? [{ label: 'Date', value: new Date(mi.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) }] : []),
                            ...(mi?.time ? [{ label: 'Heure', value: mi.time }] : []),
                            ...(mi?.location ? [{ label: 'Lieu', value: mi.location }] : []),
                            { label: 'Statut', value: statusLabel },
                          ]}
                        />
                      </StepContent>
                    );
                  })()
                ) : (
                  // Pas d'entretien reserve -> afficher le formulaire de reservation
                  <StepContent
                    title={interviewBooking ? 'Votre creneau d\'entretien' : 'Reservez votre creneau d\'entretien'}
                    subtitle={interviewBooking
                      ? 'Votre creneau d\'entretien de motivation a bien ete reserve.'
                      : 'Veuillez reserver un creneau pour votre entretien de motivation.'}
                  >
                    {candidateData && meetingInvitation?.bookingToken ? (
                      // Universal booking system — redirect to /book/:token
                      <Stack gap={4} className="max-w-md mx-auto mt-6">
                        <Card bordered className="p-5">
                          <CardContent>
                            <Stack gap={3} className="text-center">
                              <Center className="w-12 h-12 rounded-full bg-blue-50 border border-blue-200 mx-auto">
                                <Calendar size={22} className="text-blue-600" />
                              </Center>
                              <Stack gap={1}>
                                <Text variant="value">Creneau d'entretien disponible</Text>
                                <Text variant="body" muted>
                                  Cliquez ci-dessous pour choisir un creneau parmi les disponibilites proposees.
                                </Text>
                              </Stack>
                              <a
                                href={`/book/${meetingInvitation.bookingToken}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#013AFB] text-white text-sm font-medium rounded-xl hover:bg-[#0130d4] transition-colors"
                              >
                                <Calendar size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                                Choisir un creneau
                                <ExternalLink size={ICON_SIZE} strokeWidth={ICON_STROKE} />
                              </a>
                            </Stack>
                          </CardContent>
                        </Card>
                        <Text variant="body" muted className="text-center text-xs">
                          Vous serez redirige vers la page de reservation. Un email de confirmation vous sera envoye.
                        </Text>
                      </Stack>
                    ) : candidateData ? (
                      // Fallback — legacy interview-slots API
                      <InterviewSlotBooking
                        candidateEmail={candidateData.email}
                        token={token}
                        onBooked={handleInterviewBooked}
                        onBookingStatusChange={setInterviewBooking}
                      />
                    ) : null}
                  </StepContent>
                )}
              </>
            )}
          </div>

          {/* Fixed Action Footer */}
          <div className="flex-shrink-0 border-t border-[var(--border-subtle)] px-3 sm:px-5 py-3">
            <Flex justify="between" align="center">
              {/* Left side - Copyright */}
              <div>
                <Caption className="hidden sm:block">
                  © 2026 AEIG · <TextLink href="mailto:support@aeig.ci" external>support@aeig.ci</TextLink>
                </Caption>
              </div>

              {/* Right side - Action buttons (Step 1 nav is handled by FormRenderer) */}
              <div>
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
      <ChatWidget category="admission" contactType="candidate" />
    </Page>
  );
}
