import { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Upload,
  CreditCard,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  X,
  FileText,
  Download,
  Eye,
} from 'lucide-react';

// Formulaire d'inscription multi-étapes
// Collecte toutes les données nécessaires et track la progression

const ENROLLMENT_STEPS = [
  { id: 1, name: 'Identité & Contact', progress: 20, icon: User },
  { id: 2, name: 'Informations académiques', progress: 40, icon: FileText },
  { id: 3, name: 'Documents obligatoires', progress: 60, icon: Upload },
  { id: 4, name: 'Informations financières', progress: 80, icon: CreditCard },
  { id: 5, name: 'Validation finale', progress: 100, icon: CheckCircle },
];

const REQUIRED_DOCUMENTS = [
  { id: 'id_card', label: 'Pièce d\'identité (CNI ou Passeport)', required: true },
  { id: 'photo', label: 'Photo d\'identité récente', required: true },
  { id: 'birth_certificate', label: 'Acte de naissance', required: true },
  { id: 'diploma', label: 'Diplôme ou relevé de notes', required: true },
  { id: 'medical_certificate', label: 'Certificat médical', required: false },
  { id: 'proof_address', label: 'Justificatif de domicile', required: false },
];

const ABANDONMENT_REASONS = [
  { id: 'too_complex', label: 'Formulaire trop complexe' },
  { id: 'missing_documents', label: 'Documents manquants' },
  { id: 'payment_issue', label: 'Problème de paiement' },
  { id: 'changed_mind', label: 'Changement d\'avis' },
  { id: 'technical_issue', label: 'Problème technique' },
  { id: 'accepted_elsewhere', label: 'Accepté ailleurs' },
  { id: 'financial_difficulty', label: 'Difficultés financières' },
  { id: 'other', label: 'Autre raison' },
];

export default function EnrollmentForm({ candidate, onComplete, onAbandon, onSaveProgress }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showAbandonModal, setShowAbandonModal] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    // Étape 1 : Identité & Contact
    firstName: candidate?.firstName || '',
    lastName: candidate?.lastName || '',
    email: candidate?.email || '',
    phone: candidate?.phone || '',
    birthDate: '',
    birthPlace: '',
    gender: '',
    nationality: 'Ivoirienne',
    address: '',
    city: '',
    country: 'Côte d\'Ivoire',

    // Étape 2 : Informations académiques
    lastDiploma: '',
    lastSchool: '',
    graduationYear: '',
    specialization: '',
    englishLevel: '',

    // Étape 3 : Documents (fichiers)
    documents: {},

    // Étape 4 : Informations financières
    paymentPlan: '', // full, installments
    guardianName: '',
    guardianPhone: '',
    guardianRelation: '',
    guardianOccupation: '',

    // Métadonnées
    startedAt: new Date().toISOString(),
    lastSavedAt: null,
    completedSteps: [],
  });

  // Auto-save progression toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      saveProgress();
    }, 30000);

    return () => clearInterval(interval);
  }, [formData]);

  const saveProgress = () => {
    const progress = {
      ...formData,
      currentStep,
      lastSavedAt: new Date().toISOString(),
      progressPercentage: ENROLLMENT_STEPS[currentStep - 1].progress,
    };
    onSaveProgress?.(progress);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFileUpload = (documentId, file) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [documentId]: {
          file,
          fileName: file.name,
          uploadedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const isStepValid = (step) => {
    switch(step) {
      case 1:
        return formData.firstName && formData.lastName && formData.email &&
               formData.phone && formData.birthDate && formData.address;
      case 2:
        return formData.lastDiploma && formData.lastSchool && formData.graduationYear;
      case 3:
        const requiredDocs = REQUIRED_DOCUMENTS.filter(d => d.required);
        return requiredDocs.every(doc => formData.documents[doc.id]);
      case 4:
        return formData.paymentPlan && formData.guardianName && formData.guardianPhone;
      case 5:
        return true; // Validation finale
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (isStepValid(currentStep)) {
      setFormData(prev => ({
        ...prev,
        completedSteps: [...prev.completedSteps, currentStep],
      }));
      saveProgress();

      if (currentStep < 5) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const previousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    const finalData = {
      ...formData,
      completedAt: new Date().toISOString(),
      progressPercentage: 100,
    };
    onComplete(finalData);
  };

  const handleAbandon = (reason, details) => {
    const abandonmentData = {
      candidateId: candidate.id,
      abandonedAt: new Date().toISOString(),
      currentStep,
      progressPercentage: ENROLLMENT_STEPS[currentStep - 1].progress,
      reason,
      details,
      timeSpent: calculateTimeSpent(),
      completedSteps: formData.completedSteps,
    };
    onAbandon(abandonmentData);
  };

  const calculateTimeSpent = () => {
    const start = new Date(formData.startedAt);
    const now = new Date();
    return Math.floor((now - start) / 1000 / 60); // minutes
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header avec progression */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Inscription Epitech Africa</h1>
              <p className="text-gray-500 mt-1">
                {candidate?.firstName} {candidate?.lastName} • {candidate?.program}
              </p>
            </div>
            <button
              onClick={() => setShowAbandonModal(true)}
              className="text-gray-500 hover:text-red-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Progress bar */}
          <div className="relative">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                style={{ width: `${ENROLLMENT_STEPS[currentStep - 1].progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-4">
              {ENROLLMENT_STEPS.map((step) => {
                const Icon = step.icon;
                const isCompleted = formData.completedSteps.includes(step.id);
                const isCurrent = step.id === currentStep;

                return (
                  <div
                    key={step.id}
                    className={`flex flex-col items-center ${
                      isCurrent ? 'text-indigo-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                      isCurrent ? 'bg-indigo-100' : isCompleted ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      <Icon size={20} />
                    </div>
                    <p className="text-xs text-center max-w-[80px]">{step.name}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Form content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {/* Étape 1 : Identité & Contact */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informations personnelles</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prénom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Votre prénom"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Votre nom"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de naissance <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => handleInputChange('birthDate', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lieu de naissance <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.birthPlace}
                    onChange={(e) => handleInputChange('birthPlace', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ville, Pays"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Genre <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Sélectionner</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                    <option value="Other">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nationalité <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="votre.email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Téléphone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="+225 XX XX XX XX XX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse complète <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Rue, quartier..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ville <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Abidjan, Bouaké..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pays <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Étape 2 : Informations académiques */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Parcours académique</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dernier diplôme obtenu <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.lastDiploma}
                  onChange={(e) => handleInputChange('lastDiploma', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Sélectionner</option>
                  <option value="BAC">Baccalauréat</option>
                  <option value="BAC+2">BAC+2 (BTS, DUT, Licence 2)</option>
                  <option value="BAC+3">BAC+3 (Licence)</option>
                  <option value="BAC+4">BAC+4 (Master 1)</option>
                  <option value="BAC+5">BAC+5 (Master 2)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Établissement <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.lastSchool}
                    onChange={(e) => handleInputChange('lastSchool', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nom de l'école/université"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Année d'obtention <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.graduationYear}
                    onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="2024"
                    min="1950"
                    max="2030"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Spécialisation / Filière
                </label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => handleInputChange('specialization', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Sciences, Techniques, Économie..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Niveau d'anglais
                </label>
                <select
                  value={formData.englishLevel}
                  onChange={(e) => handleInputChange('englishLevel', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Sélectionner</option>
                  <option value="A1">Débutant (A1)</option>
                  <option value="A2">Élémentaire (A2)</option>
                  <option value="B1">Intermédiaire (B1)</option>
                  <option value="B2">Intermédiaire supérieur (B2)</option>
                  <option value="C1">Avancé (C1)</option>
                  <option value="C2">Maîtrise (C2)</option>
                </select>
              </div>
            </div>
          )}

          {/* Étape 3 : Documents */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Documents requis</h2>
              <p className="text-gray-600 mb-6">
                Téléchargez les documents suivants au format PDF, JPG ou PNG (max 5MB par fichier)
              </p>

              {REQUIRED_DOCUMENTS.map((doc) => (
                <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-gray-900">
                        {doc.label}
                        {doc.required && <span className="text-red-500 ml-1">*</span>}
                      </p>
                      {formData.documents[doc.id] && (
                        <p className="text-sm text-green-600 mt-1">
                          ✓ {formData.documents[doc.id].fileName}
                        </p>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => handleFileUpload(doc.id, e.target.files[0])}
                        className="hidden"
                      />
                      <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors">
                        <Upload size={16} />
                        {formData.documents[doc.id] ? 'Remplacer' : 'Télécharger'}
                      </div>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Étape 4 : Informations financières */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informations financières</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Plan de paiement <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleInputChange('paymentPlan', 'full')}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      formData.paymentPlan === 'full'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="font-semibold">Paiement intégral</p>
                    <p className="text-sm text-gray-600 mt-1">-5% de réduction</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('paymentPlan', 'installments')}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      formData.paymentPlan === 'installments'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="font-semibold">Paiement échelonné</p>
                    <p className="text-sm text-gray-600 mt-1">3 à 6 mensualités</p>
                  </button>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Informations du tuteur légal / Responsable financier</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom complet <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.guardianName}
                      onChange={(e) => handleInputChange('guardianName', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Nom du tuteur"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Téléphone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.guardianPhone}
                      onChange={(e) => handleInputChange('guardianPhone', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="+225 XX XX XX XX XX"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lien de parenté <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.guardianRelation}
                      onChange={(e) => handleInputChange('guardianRelation', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Sélectionner</option>
                      <option value="parent">Parent</option>
                      <option value="sibling">Frère/Sœur</option>
                      <option value="grandparent">Grand-parent</option>
                      <option value="uncle_aunt">Oncle/Tante</option>
                      <option value="sponsor">Parrain/Sponsor</option>
                      <option value="self">Moi-même</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Profession
                    </label>
                    <input
                      type="text"
                      value={formData.guardianOccupation}
                      onChange={(e) => handleInputChange('guardianOccupation', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Profession du tuteur"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Étape 5 : Validation finale */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Validation de votre inscription</h2>

              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
                  <div>
                    <p className="font-semibold text-green-900">Félicitations !</p>
                    <p className="text-green-700 mt-1">
                      Vous avez complété toutes les étapes de l'inscription.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-gray-900">Récapitulatif</h3>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Nom complet</p>
                    <p className="font-medium">{formData.firstName} {formData.lastName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Email</p>
                    <p className="font-medium">{formData.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Programme</p>
                    <p className="font-medium">{candidate?.program}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Dernier diplôme</p>
                    <p className="font-medium">{formData.lastDiploma}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Documents fournis</p>
                    <p className="font-medium">{Object.keys(formData.documents).length} fichiers</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Plan de paiement</p>
                    <p className="font-medium">
                      {formData.paymentPlan === 'full' ? 'Intégral' : 'Échelonné'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="text-indigo-600 flex-shrink-0" size={20} />
                  <p className="text-sm text-indigo-900">
                    En validant votre inscription, vous confirmez l'exactitude des informations fournies
                    et acceptez les conditions générales d'Epitech Africa.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <label htmlFor="terms" className="text-sm text-gray-700">
                  J'ai lu et j'accepte les{' '}
                  <a href="#" className="text-indigo-600 hover:underline">
                    conditions générales
                  </a>
                </label>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <button
              onClick={previousStep}
              disabled={currentStep === 1}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                currentStep === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft size={20} />
              Précédent
            </button>

            {currentStep < 5 ? (
              <button
                onClick={nextStep}
                disabled={!isStepValid(currentStep)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                  isStepValid(currentStep)
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Suivant
                <ArrowRight size={20} />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                <CheckCircle size={20} />
                Valider mon inscription
              </button>
            )}
          </div>
        </div>

        {/* Auto-save indicator */}
        {formData.lastSavedAt && (
          <p className="text-center text-sm text-gray-500 mt-4">
            Dernière sauvegarde : {new Date(formData.lastSavedAt).toLocaleTimeString('fr-FR')}
          </p>
        )}
      </div>

      {/* Modal d'abandon */}
      {showAbandonModal && (
        <AbandonModal
          onConfirm={handleAbandon}
          onCancel={() => setShowAbandonModal(false)}
          currentStep={currentStep}
        />
      )}
    </div>
  );
}

// Modal pour capturer les raisons d'abandon
function AbandonModal({ onConfirm, onCancel, currentStep }) {
  const [selectedReason, setSelectedReason] = useState('');
  const [details, setDetails] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Abandonner l'inscription ?</h2>

        <p className="text-gray-600 mb-6">
          Vous êtes sur le point d'abandonner votre inscription à l'étape {currentStep}/5.
          Pour nous aider à améliorer le processus, pouvez-vous nous dire pourquoi ?
        </p>

        <div className="space-y-2 mb-4">
          {ABANDONMENT_REASONS.map((reason) => (
            <label
              key={reason.id}
              className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <input
                type="radio"
                name="reason"
                value={reason.id}
                checked={selectedReason === reason.id}
                onChange={(e) => setSelectedReason(e.target.value)}
                className="w-4 h-4 text-indigo-600"
              />
              <span className="text-sm text-gray-700">{reason.label}</span>
            </label>
          ))}
        </div>

        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Détails supplémentaires (optionnel)"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 resize-none"
          rows="3"
        />

        <div className="flex gap-3 mt-6">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Continuer l'inscription
          </button>
          <button
            onClick={() => onConfirm(selectedReason, details)}
            disabled={!selectedReason}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedReason
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            Confirmer l'abandon
          </button>
        </div>
      </div>
    </div>
  );
}
