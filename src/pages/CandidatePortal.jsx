import React, { useState, useEffect } from 'react';
import { LogOut, User, CheckCircle, Circle, Clock, FileText, GraduationCap, Send } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useIntegrationsStore } from '../store/integrationsStore';
import { useFormsStore } from '../store/formsStore';
import FormbricksForm from '../components/FormbricksForm';
import MoodleEmbed from '../components/MoodleEmbed';
import DocumentUpload from '../components/DocumentUpload';

export default function CandidatePortal() {
  const { user, logout } = useAuthStore();
  const { formbricks } = useIntegrationsStore();
  const { getFormsByContext } = useFormsStore();

  // Récupérer le formulaire d'admission (contexte: admission)
  const admissionForms = getFormsByContext('admission');
  const admissionForm = admissionForms[0]; // Premier formulaire actif du contexte admission

  // État de progression du candidat
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState({
    1: false, // Formulaire de préinscription
    2: false, // Test d'évaluation Moodle
    3: false, // Documents administratifs
    4: false, // Soumission finale
  });
  const [candidateData, setCandidateData] = useState(null);

  useEffect(() => {
    if (user?.id) {
      fetchCandidateData();
    }
  }, [user]);

  const fetchCandidateData = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/candidates/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setCandidateData(data);
      }
    } catch (error) {
      console.error('Error fetching candidate:', error);
    }
  };

  const steps = [
    {
      id: 1,
      title: 'Formulaire de préinscription',
      description: 'Complétez votre dossier de candidature',
      icon: FileText,
      component: 'formbricks',
    },
    {
      id: 2,
      title: 'Test d\'évaluation',
      description: 'Passez le test technique sur Moodle',
      icon: GraduationCap,
      component: 'moodle',
    },
    {
      id: 3,
      title: 'Documents',
      description: 'Téléversez vos pièces justificatives',
      icon: FileText,
      component: 'documents',
    },
    {
      id: 4,
      title: 'Validation',
      description: 'Soumettez votre candidature',
      icon: Send,
      component: 'validation',
    },
  ];

  const handleFormComplete = (response) => {
    console.log('Formulaire complété:', response);
    setCompletedSteps(prev => ({ ...prev, 1: true }));
    // Auto-passage à l'étape suivante après 2 secondes
    setTimeout(() => {
      setCurrentStep(2);
    }, 2000);
  };

  const handleQuizComplete = (data) => {
    console.log('Test complété:', data);
    setCompletedSteps(prev => ({ ...prev, 2: true }));
    setTimeout(() => {
      setCurrentStep(3);
    }, 2000);
  };

  const handleDocumentsComplete = () => {
    setCompletedSteps(prev => ({ ...prev, 3: true }));
    setTimeout(() => {
      setCurrentStep(4);
    }, 1000);
  };

  const handleFinalSubmit = () => {
    setCompletedSteps(prev => ({ ...prev, 4: true }));
    alert('Votre candidature a été soumise avec succès ! Vous recevrez un email de confirmation.');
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
    return false;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-violet-50/30">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-violet-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AEIG</h1>
              <p className="text-xs text-gray-600">African Excellence & Innovation Group</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-600">Candidat</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <LogOut size={18} />
              <span className="text-sm">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-primary-600 to-violet-700 rounded-3xl p-8 mb-8 text-white shadow-xl">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">
                Bienvenue dans votre espace candidat ! 👋
              </h2>
              <p className="text-primary-100 text-lg mb-4">
                Complétez votre dossier de préinscription pour rejoindre AEIG
              </p>
              <div className="flex items-center gap-2 text-sm">
                <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-lg">
                  📧 {user?.email}
                </div>
                <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-lg">
                  📱 {user?.phone || 'Non renseigné'}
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
                    strokeDasharray={`${(Object.values(completedSteps).filter(Boolean).length / 4) * 251.2} 251.2`}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">
                    {Math.round((Object.values(completedSteps).filter(Boolean).length / 4) * 100)}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-primary-100">Progression</p>
            </div>
          </div>
        </div>

        {/* Steps Progress */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="font-semibold text-gray-900 mb-4">Étapes de candidature</h3>
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const status = getStepStatus(step.id);
              const Icon = step.icon;

              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => canAccessStep(step.id) && setCurrentStep(step.id)}
                    disabled={!canAccessStep(step.id)}
                    className={`flex-1 flex flex-col items-center gap-3 p-4 rounded-xl transition-all ${
                      status === 'current'
                        ? 'bg-primary-50 border-2 border-primary-500'
                        : status === 'completed'
                        ? 'bg-emerald-50 border-2 border-emerald-500'
                        : 'bg-gray-50 border-2 border-gray-200 opacity-60'
                    } ${canAccessStep(step.id) ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed'}`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        status === 'completed'
                          ? 'bg-emerald-500 text-white'
                          : status === 'current'
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-300 text-gray-600'
                      }`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle size={24} />
                      ) : (
                        <Icon size={24} />
                      )}
                    </div>

                    <div className="text-center">
                      <h4
                        className={`text-sm font-semibold mb-1 ${
                          status === 'current' || status === 'completed'
                            ? 'text-gray-900'
                            : 'text-gray-600'
                        }`}
                      >
                        {step.title}
                      </h4>
                      <p className="text-xs text-gray-600">{step.description}</p>
                    </div>

                    {status === 'completed' && (
                      <div className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle size={14} />
                        Complété
                      </div>
                    )}
                    {status === 'current' && (
                      <div className="flex items-center gap-1 text-xs font-medium text-primary-700">
                        <Clock size={14} />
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
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {/* Step 1: Formbricks Form */}
          {currentStep === 1 && (
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  📝 Formulaire de préinscription
                </h3>
                <p className="text-gray-600">
                  Remplissez le formulaire ci-dessous avec vos informations académiques et professionnelles.
                </p>
              </div>

              {admissionForm?.surveyId ? (
                <FormbricksForm
                  surveyId={admissionForm.surveyId}
                  userId={user?.id}
                  attributes={{
                    email: user?.email,
                    firstName: user?.firstName,
                    lastName: user?.lastName,
                    phone: user?.phone,
                    source: 'candidate_portal',
                  }}
                  onComplete={handleFormComplete}
                />
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
                  <p className="text-amber-900 font-medium mb-2">
                    Configuration requise
                  </p>
                  <p className="text-sm text-amber-700">
                    Le formulaire de préinscription n'est pas encore configuré. Veuillez contacter l'administration à{' '}
                    <a href="mailto:admissions@aeig.ci" className="underline font-medium">
                      admissions@aeig.ci
                    </a>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Moodle Quiz */}
          {currentStep === 2 && (
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  🎓 Test d'évaluation technique
                </h3>
                <p className="text-gray-600 mb-4">
                  Passez le test d'évaluation pour démontrer vos compétences. Vous avez 30 minutes pour compléter le test.
                </p>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock size={16} />
                    Durée : ~30 minutes
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <FileText size={16} />
                    Questions à choix multiples
                  </div>
                </div>
              </div>

              <MoodleEmbed
                quizId={admissionForm?.moodleQuizId || 2}
                userId={user?.id}
                onComplete={handleQuizComplete}
              />
            </div>
          )}

          {/* Step 3: Documents */}
          {currentStep === 3 && (
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  📄 Documents administratifs
                </h3>
                <p className="text-gray-600">
                  Téléversez vos pièces justificatives. Documents requis : carte d'identité, acte de naissance, et photo d'identité.
                </p>
              </div>

              {candidateData && (
                <DocumentUpload
                  entityId={user?.id}
                  entityType="candidate"
                  documents={candidateData.documents || []}
                  onUpload={() => fetchCandidateData()}
                  onRefresh={fetchCandidateData}
                />
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleDocumentsComplete}
                  className="px-6 py-3 bg-gradient-to-r from-primary-500 to-violet-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-violet-700 transition-all"
                >
                  Continuer vers la validation
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Final Submission */}
          {currentStep === 4 && (
            <div className="text-center py-12">
              {!completedSteps[4] ? (
                <>
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary-500/30">
                    <Send className="text-white" size={40} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Prêt à soumettre votre candidature ?
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                    Vous avez complété toutes les étapes requises. En soumettant votre candidature, vous confirmez que
                    toutes les informations fournies sont exactes et complètes.
                  </p>

                  <div className="bg-primary-50 border border-primary-200 rounded-xl p-6 mb-8 max-w-2xl mx-auto">
                    <h4 className="font-semibold text-primary-900 mb-3">Récapitulatif</h4>
                    <div className="space-y-2 text-sm text-left">
                      <div className="flex items-center justify-between py-2 border-b border-primary-200">
                        <span className="text-gray-700">Formulaire de préinscription</span>
                        <CheckCircle className="text-emerald-600" size={18} />
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-primary-200">
                        <span className="text-gray-700">Test d'évaluation technique</span>
                        <CheckCircle className="text-emerald-600" size={18} />
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-primary-200">
                        <span className="text-gray-700">Documents administratifs</span>
                        <CheckCircle className="text-emerald-600" size={18} />
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-gray-700">Email de confirmation</span>
                        <Clock className="text-amber-600" size={18} />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleFinalSubmit}
                    className="px-8 py-4 bg-gradient-to-r from-primary-500 to-violet-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-violet-700 transition-all shadow-lg shadow-primary-500/25 inline-flex items-center gap-3"
                  >
                    <Send size={20} />
                    Soumettre ma candidature
                  </button>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/30">
                    <CheckCircle className="text-white" size={40} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Candidature soumise avec succès ! 🎉
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                    Votre dossier de candidature a été transmis à notre équipe d'admission. Vous recevrez un email de
                    confirmation dans les prochaines minutes.
                  </p>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 max-w-2xl mx-auto">
                    <h4 className="font-semibold text-emerald-900 mb-2">Prochaines étapes</h4>
                    <ul className="text-sm text-left text-emerald-800 space-y-2">
                      <li>✅ Vérifiez votre boîte email pour la confirmation</li>
                      <li>📞 Notre équipe vous contactera sous 48-72h</li>
                      <li>📅 Un entretien sera programmé si votre profil correspond</li>
                      <li>💼 Préparez vos documents (CV, diplômes, etc.)</li>
                    </ul>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-gray-600">
          <p>© 2026 AEIG - African Excellence & Innovation Group</p>
          <p className="mt-1">
            Besoin d'aide ?{' '}
            <a href="mailto:support@aeig.ci" className="text-primary-600 hover:text-primary-700 font-medium">
              support@aeig.ci
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
