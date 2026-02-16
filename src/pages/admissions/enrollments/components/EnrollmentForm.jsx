import { useState, useEffect } from 'react';
import {
  User,
  Upload,
  CreditCard,
  CheckCircle,
  FileText,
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
  Radio,
  ChipInput,
  Card,
  Stack,
  Flex,
  Inline,
  Grid,
  Center,
  ProgressBar,
  Title,
  Description,
  Muted,
  LabelValue,
  ContentGrid,
  TextLink,
  Label,
  Text,
} from '../../../../components/ui';
import { FormLayout } from '../../../../components/layouts';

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

  const submitLabel = currentStep < 5 ? 'Suivant' : 'Valider mon inscription';

  const handleFormSubmit = () => {
    if (currentStep < 5) {
      nextStep();
    } else {
      handleComplete();
    }
  };

  return (
    <FormLayout
      title="Inscription Epitech Africa"
      subtitle={`${candidate?.firstName} ${candidate?.lastName} - ${candidate?.program}`}
      backPath="/admissions/enrollments"
      onSubmit={handleFormSubmit}
      submitLabel={submitLabel}
      cancelLabel="Precedent"
      onCancel={currentStep === 1 ? undefined : previousStep}
      isValid={isStepValid(currentStep)}
      breadcrumbItems={[
        { label: 'Inscriptions', path: '/admissions/enrollments' },
        { label: 'Formulaire d\'inscription' },
      ]}
      additionalActions={
        <Button
          type="button"
          variant="danger"
          onClick={() => setShowAbandonModal(true)}
        >
          Abandonner
        </Button>
      }
    >
      {/* Progress bar */}
      <Stack gap={4}>
        <ProgressBar
          value={ENROLLMENT_STEPS[currentStep - 1].progress}
          max={100}
          size="md"
          color="primary"
        />
        <Flex justify="between">
          {ENROLLMENT_STEPS.map((step) => {
            const Icon = step.icon;
            const isCompleted = formData.completedSteps.includes(step.id);
            const isCurrent = step.id === currentStep;

            return (
              <Stack key={step.id} gap={2} className="items-center">
                <Center className={`w-10 h-10 rounded-full ${
                  isCurrent ? 'bg-primary-500/10 text-primary-600' :
                  isCompleted ? 'bg-emerald-500/10 text-emerald-600' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  <Icon size={18} strokeWidth={1.75} />
                </Center>
                <Muted className={`text-center max-w-[80px] ${
                  isCurrent ? 'text-primary-600' :
                  isCompleted ? 'text-emerald-600' : ''
                }`}>
                  {step.name}
                </Muted>
              </Stack>
            );
          })}
        </Flex>
      </Stack>

      {/* Etape 1 : Identite & Contact */}
      {currentStep === 1 && (
        <Stack gap={6}>
          <Title className="text-xl font-bold">Informations personnelles</Title>

          <Grid columns={2} gap={4}>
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
          </Grid>

          <Grid columns={2} gap={4}>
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
          </Grid>

          <Grid columns={2} gap={4}>
            <FormField label="Genre" required>
              <Select
                value={formData.gender}
                onChange={(val) => handleInputChange('gender', val)}
                fullWidth
                options={[
                  { value: '', label: 'Selectionner' },
                  { value: 'M', label: 'Masculin' },
                  { value: 'F', label: 'Feminin' },
                  { value: 'Other', label: 'Autre' },
                ]}
              />
            </FormField>

            <FormField label="Nationalite" required>
              <Input
                type="text"
                value={formData.nationality}
                onChange={(e) => handleInputChange('nationality', e.target.value)}
              />
            </FormField>
          </Grid>

          <Grid columns={2} gap={4}>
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
          </Grid>

          <FormField label="Adresse complete" required>
            <Input
              type="text"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Rue, quartier..."
            />
          </FormField>

          <Grid columns={2} gap={4}>
            <FormField label="Ville" required>
              <ChipInput
                dataType="city"
                singleValue
                value={formData.city}
                onChange={(val) => handleInputChange('city', val)}
                placeholder="Rechercher une ville..."
                metadata={{ country: formData.country }}
              />
            </FormField>

            <FormField label="Pays" required>
              <ChipInput
                dataType="country"
                singleValue
                value={formData.country}
                onChange={(val) => handleInputChange('country', val)}
                placeholder="Rechercher un pays..."
              />
            </FormField>
          </Grid>
        </Stack>
      )}

      {/* Etape 2 : Informations academiques */}
      {currentStep === 2 && (
        <Stack gap={6}>
          <Title className="text-xl font-bold">Parcours academique</Title>

          <FormField label="Dernier diplome obtenu" required>
            <Select
              value={formData.lastDiploma}
              onChange={(val) => handleInputChange('lastDiploma', val)}
              fullWidth
              options={[
                { value: '', label: 'Selectionner' },
                { value: 'BAC', label: 'Baccalaureat' },
                { value: 'BAC+2', label: 'BAC+2 (BTS, DUT, Licence 2)' },
                { value: 'BAC+3', label: 'BAC+3 (Licence)' },
                { value: 'BAC+4', label: 'BAC+4 (Master 1)' },
                { value: 'BAC+5', label: 'BAC+5 (Master 2)' },
              ]}
            />
          </FormField>

          <Grid columns={2} gap={4}>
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
          </Grid>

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
              onChange={(val) => handleInputChange('englishLevel', val)}
              fullWidth
              options={[
                { value: '', label: 'Selectionner' },
                { value: 'A1', label: 'Debutant (A1)' },
                { value: 'A2', label: 'Elementaire (A2)' },
                { value: 'B1', label: 'Intermediaire (B1)' },
                { value: 'B2', label: 'Intermediaire superieur (B2)' },
                { value: 'C1', label: 'Avance (C1)' },
                { value: 'C2', label: 'Maitrise (C2)' },
              ]}
            />
          </FormField>
        </Stack>
      )}

      {/* Etape 3 : Documents */}
      {currentStep === 3 && (
        <Stack gap={6}>
          <Stack gap={2}>
            <Title className="text-xl font-bold">Documents requis</Title>
            <Description>
              Telechargez les documents suivants au format PDF, JPG ou PNG (max 5MB par fichier)
            </Description>
          </Stack>

          <Stack gap={3}>
            {REQUIRED_DOCUMENTS.map((doc) => (
              <Card key={doc.id} bordered className="p-4">
                <Flex justify="between" align="center">
                  <Stack gap={1}>
                    <Title>
                      {doc.label}
                      {doc.required && <Text className="text-red-500 ml-1">*</Text>}
                    </Title>
                    {formData.documents[doc.id] && (
                      <Inline gap={1}>
                        <Check size={14} strokeWidth={2} className="text-emerald-600" />
                        <Muted className="text-emerald-600">{formData.documents[doc.id].fileName}</Muted>
                      </Inline>
                    )}
                  </Stack>
                  <Label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload(doc.id, e.target.files[0])}
                      className="hidden"
                    />
                    <Inline gap={2} className="px-4 py-2 bg-primary-500/10 text-primary-600 rounded-xl hover:bg-primary-500/20 transition-colors text-sm font-medium">
                      <Upload size={16} strokeWidth={1.75} />
                      <Text>{formData.documents[doc.id] ? 'Remplacer' : 'Telecharger'}</Text>
                    </Inline>
                  </Label>
                </Flex>
              </Card>
            ))}
          </Stack>
        </Stack>
      )}

      {/* Etape 4 : Informations financieres */}
      {currentStep === 4 && (
        <Stack gap={6}>
          <Title className="text-xl font-bold">Informations financieres</Title>

          <Stack gap={3}>
            <FormField label="Plan de paiement" required />
            <Grid columns={2} gap={4}>
              <Button
                type="button"
                variant={formData.paymentPlan === 'full' ? 'primary' : 'secondary'}
                onClick={() => handleInputChange('paymentPlan', 'full')}
                className={`p-4 rounded-xl h-auto flex-col items-start ${
                  formData.paymentPlan === 'full'
                    ? 'bg-primary-500/10 ring-2 ring-primary-500'
                    : 'bg-white hover:bg-gray-100'
                }`}
              >
                <Title className="font-semibold">Paiement integral</Title>
                <Muted>-5% de reduction</Muted>
              </Button>
              <Button
                type="button"
                variant={formData.paymentPlan === 'installments' ? 'primary' : 'secondary'}
                onClick={() => handleInputChange('paymentPlan', 'installments')}
                className={`p-4 rounded-xl h-auto flex-col items-start ${
                  formData.paymentPlan === 'installments'
                    ? 'bg-primary-500/10 ring-2 ring-primary-500'
                    : 'bg-white hover:bg-gray-100'
                }`}
              >
                <Title className="font-semibold">Paiement echelonne</Title>
                <Muted>3 a 6 mensualites</Muted>
              </Button>
            </Grid>
          </Stack>

          <Stack gap={4} className="pt-6">
            <Title className="font-semibold">Informations du tuteur legal / Responsable financier</Title>

            <Grid columns={2} gap={4}>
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
            </Grid>

            <Grid columns={2} gap={4}>
              <FormField label="Lien de parente" required>
                <Select
                  value={formData.guardianRelation}
                  onChange={(val) => handleInputChange('guardianRelation', val)}
                  fullWidth
                  options={[
                    { value: '', label: 'Selectionner' },
                    { value: 'parent', label: 'Parent' },
                    { value: 'sibling', label: 'Frere/Soeur' },
                    { value: 'grandparent', label: 'Grand-parent' },
                    { value: 'uncle_aunt', label: 'Oncle/Tante' },
                    { value: 'sponsor', label: 'Parrain/Sponsor' },
                    { value: 'self', label: 'Moi-meme' },
                    { value: 'other', label: 'Autre' },
                  ]}
                />
              </FormField>

              <FormField label="Profession">
                <Input
                  type="text"
                  value={formData.guardianOccupation}
                  onChange={(e) => handleInputChange('guardianOccupation', e.target.value)}
                  placeholder="Profession du tuteur"
                />
              </FormField>
            </Grid>
          </Stack>
        </Stack>
      )}

      {/* Etape 5 : Validation finale */}
      {currentStep === 5 && (
        <Stack gap={6}>
          <Title className="text-xl font-bold">Validation de votre inscription</Title>

          <Alert variant="success" title="Felicitations !">
            Vous avez complete toutes les etapes de l'inscription.
          </Alert>

          <Card className="p-6">
            <Stack gap={4}>
              <Title className="font-semibold">Recapitulatif</Title>

              <ContentGrid columns={2}>
                <LabelValue label="Nom complet" value={`${formData.firstName} ${formData.lastName}`} />
                <LabelValue label="Email" value={formData.email} />
                <LabelValue label="Programme" value={candidate?.program} />
                <LabelValue label="Dernier diplome" value={formData.lastDiploma} />
                <LabelValue label="Documents fournis" value={`${Object.keys(formData.documents).length} fichiers`} />
                <LabelValue label="Plan de paiement" value={formData.paymentPlan === 'full' ? 'Integral' : 'Echelonne'} />
              </ContentGrid>
            </Stack>
          </Card>

          <Alert variant="info">
            En validant votre inscription, vous confirmez l'exactitude des informations fournies
            et acceptez les conditions generales d'Epitech Africa.
          </Alert>

          <Checkbox
            id="terms"
            label={
              <Text>
                J'ai lu et j'accepte les{' '}
                <TextLink href="#">
                  conditions generales
                </TextLink>
              </Text>
            }
          />
        </Stack>
      )}

      {/* Auto-save indicator */}
      {formData.lastSavedAt && (
        <Center>
          <Muted>
            Derniere sauvegarde : {new Date(formData.lastSavedAt).toLocaleTimeString('fr-FR')}
          </Muted>
        </Center>
      )}

      {/* Modal d'abandon */}
      {showAbandonModal && (
        <AbandonModal
          onConfirm={handleAbandon}
          onCancel={() => setShowAbandonModal(false)}
          currentStep={currentStep}
        />
      )}
    </FormLayout>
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
      <Stack gap={4}>
        <Description>
          Pour nous aider a ameliorer le processus, pouvez-vous nous dire pourquoi ?
        </Description>

        <Stack gap={2}>
          {ABANDONMENT_REASONS.map((reason) => (
            <Card
              key={reason.id}
              hover
              onClick={() => setSelectedReason(reason.id)}
              className={`p-3 rounded-xl cursor-pointer transition-colors ${
                selectedReason === reason.id
                  ? 'bg-primary-500/10'
                  : 'bg-white hover:bg-gray-100'
              }`}
            >
              <Inline gap={3}>
                <Radio
                  checked={selectedReason === reason.id}
                  onChange={() => setSelectedReason(reason.id)}
                />
                <Description className="text-gray-700">{reason.label}</Description>
              </Inline>
            </Card>
          ))}
        </Stack>

        <Textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Details supplementaires (optionnel)"
          rows={3}
        />
      </Stack>
    </Modal>
  );
}
