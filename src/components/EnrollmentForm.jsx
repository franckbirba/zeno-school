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
  Check,
} from 'lucide-react';
import {
  Modal,
  Button,
  Alert,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Card,
} from './ui';

// Formulaire d'inscription multi-etapes
// Collecte toutes les donnees necessaires et track la progression

const ENROLLMENT_STEPS = [
  { id: 1, name: 'Identite & Contact', progress: 20, icon: User },
  { id: 2, name: 'Informations academiques', progress: 40, icon: FileText },
  { id: 3, name: 'Documents obligatoires', progress: 60, icon: Upload },
  { id: 4, name: 'Informations financieres', progress: 80, icon: CreditCard },
  { id: 5, name: 'Validation finale', progress: 100, icon: CheckCircle },
];

const REQUIRED_DOCUMENTS = [
  { id: 'id_card', label: 'Piece d\'identite (CNI ou Passeport)', required: true },
  { id: 'photo', label: 'Photo d\'identite recente', required: true },
  { id: 'birth_certificate', label: 'Acte de naissance', required: true },
  { id: 'diploma', label: 'Diplome ou releve de notes', required: true },
  { id: 'medical_certificate', label: 'Certificat medical', required: false },
  { id: 'proof_address', label: 'Justificatif de domicile', required: false },
];

const ABANDONMENT_REASONS = [
  { id: 'too_complex', label: 'Formulaire trop complexe' },
  { id: 'missing_documents', label: 'Documents manquants' },
  { id: 'payment_issue', label: 'Probleme de paiement' },
  { id: 'changed_mind', label: 'Changement d\'avis' },
  { id: 'technical_issue', label: 'Probleme technique' },
  { id: 'accepted_elsewhere', label: 'Accepte ailleurs' },
  { id: 'financial_difficulty', label: 'Difficultes financieres' },
  { id: 'other', label: 'Autre raison' },
];

export default function EnrollmentForm({ candidate, onComplete, onAbandon, onSaveProgress }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showAbandonModal, setShowAbandonModal] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    // Etape 1 : Identite & Contact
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
    country: 'Cote d\'Ivoire',

    // Etape 2 : Informations academiques
    lastDiploma: '',
    lastSchool: '',
    graduationYear: '',
    specialization: '',
    englishLevel: '',

    // Etape 3 : Documents (fichiers)
    documents: {},

    // Etape 4 : Informations financieres
    paymentPlan: '', // full, installments
    guardianName: '',
    guardianPhone: '',
    guardianRelation: '',
    guardianOccupation: '',

    // Metadonnees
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
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header avec progression */}
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Inscription Epitech Africa</h1>
              <p className="text-gray-500 mt-1">
                {candidate?.firstName} {candidate?.lastName} - {candidate?.program}
              </p>
            </div>
            <button
              onClick={() => setShowAbandonModal(true)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <X size={20} strokeWidth={1.75} className="text-gray-500" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="relative">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-500"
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
                      isCurrent ? 'text-primary-600' : isCompleted ? 'text-emerald-600' : 'text-gray-400'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                      isCurrent ? 'bg-primary-500/10' : isCompleted ? 'bg-emerald-500/10' : 'bg-gray-100'
                    }`}>
                      <Icon size={18} strokeWidth={1.75} />
                    </div>
                    <p className="text-xs text-center max-w-[80px]">{step.name}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Form content */}
        <Card>
          {/* Etape 1 : Identite & Contact */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informations personnelles</h2>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Prenom" required>
                  <Input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Votre prenom"
                  />
                </FormField>

                <FormField label="Nom" required>
                  <Input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Votre nom"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Date de naissance" required>
                  <Input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => handleInputChange('birthDate', e.target.value)}
                  />
                </FormField>

                <FormField label="Lieu de naissance" required>
                  <Input
                    type="text"
                    value={formData.birthPlace}
                    onChange={(e) => handleInputChange('birthPlace', e.target.value)}
                    placeholder="Ville, Pays"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Genre" required>
                  <Select
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                  >
                    <option value="">Selectionner</option>
                    <option value="M">Masculin</option>
                    <option value="F">Feminin</option>
                    <option value="Other">Autre</option>
                  </Select>
                </FormField>

                <FormField label="Nationalite" required>
                  <Input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Email" required>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="votre.email@example.com"
                  />
                </FormField>

                <FormField label="Telephone" required>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+225 XX XX XX XX XX"
                  />
                </FormField>
              </div>

              <FormField label="Adresse complete" required>
                <Input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Rue, quartier..."
                />
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Ville" required>
                  <Input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder="Abidjan, Bouake..."
                  />
                </FormField>

                <FormField label="Pays" required>
                  <Input
                    type="text"
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                  />
                </FormField>
              </div>
            </div>
          )}

          {/* Etape 2 : Informations academiques */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Parcours academique</h2>

              <FormField label="Dernier diplome obtenu" required>
                <Select
                  value={formData.lastDiploma}
                  onChange={(e) => handleInputChange('lastDiploma', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  <option value="BAC">Baccalaureat</option>
                  <option value="BAC+2">BAC+2 (BTS, DUT, Licence 2)</option>
                  <option value="BAC+3">BAC+3 (Licence)</option>
                  <option value="BAC+4">BAC+4 (Master 1)</option>
                  <option value="BAC+5">BAC+5 (Master 2)</option>
                </Select>
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Etablissement" required>
                  <Input
                    type="text"
                    value={formData.lastSchool}
                    onChange={(e) => handleInputChange('lastSchool', e.target.value)}
                    placeholder="Nom de l'ecole/universite"
                  />
                </FormField>

                <FormField label="Annee d'obtention" required>
                  <Input
                    type="number"
                    value={formData.graduationYear}
                    onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                    placeholder="2024"
                    min="1950"
                    max="2030"
                  />
                </FormField>
              </div>

              <FormField label="Specialisation / Filiere">
                <Input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => handleInputChange('specialization', e.target.value)}
                  placeholder="Sciences, Techniques, Economie..."
                />
              </FormField>

              <FormField label="Niveau d'anglais">
                <Select
                  value={formData.englishLevel}
                  onChange={(e) => handleInputChange('englishLevel', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  <option value="A1">Debutant (A1)</option>
                  <option value="A2">Elementaire (A2)</option>
                  <option value="B1">Intermediaire (B1)</option>
                  <option value="B2">Intermediaire superieur (B2)</option>
                  <option value="C1">Avance (C1)</option>
                  <option value="C2">Maitrise (C2)</option>
                </Select>
              </FormField>
            </div>
          )}

          {/* Etape 3 : Documents */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Documents requis</h2>
              <p className="text-gray-500 mb-6">
                Telechargez les documents suivants au format PDF, JPG ou PNG (max 5MB par fichier)
              </p>

              {REQUIRED_DOCUMENTS.map((doc) => (
                <div key={doc.id} className="bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {doc.label}
                        {doc.required && <span className="text-red-500 ml-1">*</span>}
                      </p>
                      {formData.documents[doc.id] && (
                        <div className="flex items-center gap-1.5 text-sm text-emerald-600 mt-1">
                          <Check size={14} strokeWidth={2} />
                          <span>{formData.documents[doc.id].fileName}</span>
                        </div>
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => handleFileUpload(doc.id, e.target.files[0])}
                        className="hidden"
                      />
                      <div className="flex items-center gap-2 px-4 py-2 bg-primary-500/10 text-primary-600 rounded-xl hover:bg-primary-500/20 transition-colors text-sm font-medium">
                        <Upload size={16} strokeWidth={1.75} />
                        {formData.documents[doc.id] ? 'Remplacer' : 'Telecharger'}
                      </div>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Etape 4 : Informations financieres */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informations financieres</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Plan de paiement <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleInputChange('paymentPlan', 'full')}
                    className={`p-4 rounded-xl transition-all ${
                      formData.paymentPlan === 'full'
                        ? 'bg-primary-500/10 ring-2 ring-primary-500'
                        : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    <p className="font-semibold text-gray-900">Paiement integral</p>
                    <p className="text-sm text-gray-500 mt-1">-5% de reduction</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('paymentPlan', 'installments')}
                    className={`p-4 rounded-xl transition-all ${
                      formData.paymentPlan === 'installments'
                        ? 'bg-primary-500/10 ring-2 ring-primary-500'
                        : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    <p className="font-semibold text-gray-900">Paiement echelonne</p>
                    <p className="text-sm text-gray-500 mt-1">3 a 6 mensualites</p>
                  </button>
                </div>
              </div>

              <div className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Informations du tuteur legal / Responsable financier</h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Nom complet" required>
                    <Input
                      type="text"
                      value={formData.guardianName}
                      onChange={(e) => handleInputChange('guardianName', e.target.value)}
                      placeholder="Nom du tuteur"
                    />
                  </FormField>

                  <FormField label="Telephone" required>
                    <Input
                      type="tel"
                      value={formData.guardianPhone}
                      onChange={(e) => handleInputChange('guardianPhone', e.target.value)}
                      placeholder="+225 XX XX XX XX XX"
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <FormField label="Lien de parente" required>
                    <Select
                      value={formData.guardianRelation}
                      onChange={(e) => handleInputChange('guardianRelation', e.target.value)}
                    >
                      <option value="">Selectionner</option>
                      <option value="parent">Parent</option>
                      <option value="sibling">Frere/Soeur</option>
                      <option value="grandparent">Grand-parent</option>
                      <option value="uncle_aunt">Oncle/Tante</option>
                      <option value="sponsor">Parrain/Sponsor</option>
                      <option value="self">Moi-meme</option>
                      <option value="other">Autre</option>
                    </Select>
                  </FormField>

                  <FormField label="Profession">
                    <Input
                      type="text"
                      value={formData.guardianOccupation}
                      onChange={(e) => handleInputChange('guardianOccupation', e.target.value)}
                      placeholder="Profession du tuteur"
                    />
                  </FormField>
                </div>
              </div>
            </div>
          )}

          {/* Etape 5 : Validation finale */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Validation de votre inscription</h2>

              <Alert variant="success" title="Felicitations !">
                Vous avez complete toutes les etapes de l'inscription.
              </Alert>

              <div className="bg-white rounded-xl p-6 space-y-4">
                <h3 className="font-semibold text-gray-900">Recapitulatif</h3>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Nom complet</p>
                    <p className="font-medium text-gray-900">{formData.firstName} {formData.lastName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Email</p>
                    <p className="font-medium text-gray-900">{formData.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Programme</p>
                    <p className="font-medium text-gray-900">{candidate?.program}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Dernier diplome</p>
                    <p className="font-medium text-gray-900">{formData.lastDiploma}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Documents fournis</p>
                    <p className="font-medium text-gray-900">{Object.keys(formData.documents).length} fichiers</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Plan de paiement</p>
                    <p className="font-medium text-gray-900">
                      {formData.paymentPlan === 'full' ? 'Integral' : 'Echelonne'}
                    </p>
                  </div>
                </div>
              </div>

              <Alert variant="info">
                En validant votre inscription, vous confirmez l'exactitude des informations fournies
                et acceptez les conditions generales d'Epitech Africa.
              </Alert>

              <Checkbox
                id="terms"
                label={
                  <span>
                    J'ai lu et j'accepte les{' '}
                    <a href="#" className="text-primary-600 hover:underline">
                      conditions generales
                    </a>
                  </span>
                }
              />
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-8 pt-6">
            <Button
              variant="ghost"
              onClick={previousStep}
              disabled={currentStep === 1}
              icon={ArrowLeft}
            >
              Precedent
            </Button>

            {currentStep < 5 ? (
              <Button
                variant={isStepValid(currentStep) ? 'primary' : 'secondary'}
                onClick={nextStep}
                disabled={!isStepValid(currentStep)}
                icon={ArrowRight}
                iconPosition="right"
              >
                Suivant
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleComplete}
                icon={CheckCircle}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                Valider mon inscription
              </Button>
            )}
          </div>
        </Card>

        {/* Auto-save indicator */}
        {formData.lastSavedAt && (
          <p className="text-center text-sm text-gray-500 mt-4">
            Derniere sauvegarde : {new Date(formData.lastSavedAt).toLocaleTimeString('fr-FR')}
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
    <Modal
      isOpen={true}
      onClose={onCancel}
      title="Abandonner l'inscription ?"
      subtitle={`Vous etes sur le point d'abandonner votre inscription a l'etape ${currentStep}/5.`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Continuer l'inscription
          </Button>
          <Button
            variant="danger"
            onClick={() => onConfirm(selectedReason, details)}
            disabled={!selectedReason}
          >
            Confirmer l'abandon
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-gray-500">
          Pour nous aider a ameliorer le processus, pouvez-vous nous dire pourquoi ?
        </p>

        <div className="space-y-2">
          {ABANDONMENT_REASONS.map((reason) => (
            <label
              key={reason.id}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                selectedReason === reason.id
                  ? 'bg-primary-500/10'
                  : 'bg-white hover:bg-gray-100'
              }`}
            >
              <input
                type="radio"
                name="reason"
                value={reason.id}
                checked={selectedReason === reason.id}
                onChange={(e) => setSelectedReason(e.target.value)}
                className="w-4 h-4 text-primary-500 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">{reason.label}</span>
            </label>
          ))}
        </div>

        <Textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Details supplementaires (optionnel)"
          rows={3}
        />
      </div>
    </Modal>
  );
}
