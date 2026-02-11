import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Save, CheckCircle, User, MapPin, GraduationCap, School, Heart, Target, CreditCard, BookOpen, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { apiUrl } from '../../../../config/api';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Alert,
  FormField,
  Input,
  Select,
  Stack,
  Flex,
  Inline,
  Grid,
  Center,
  Checkbox,
  Muted,
  Stepper,
  ChipInput,
} from '../../../../components/ui';

// Step configuration for the wizard
const FORM_STEPS = [
  { label: 'Identite', description: 'Informations personnelles' },
  { label: 'Scolarite', description: 'Parcours academique' },
  { label: 'Projet', description: 'Programme souhaite' },
  { label: 'Referents', description: 'Contacts responsables' },
];

const WEST_AFRICAN_COUNTRIES = [
  'Benin', 'Burkina Faso', 'Cap-Vert', 'Cote d\'Ivoire', 'Gambie', 'Ghana',
  'Guinee', 'Guinee-Bissau', 'Liberia', 'Mali', 'Mauritanie', 'Niger',
  'Nigeria', 'Senegal', 'Sierra Leone', 'Togo'
];

const SPORTS = [
  'Football', 'Basket-ball', 'Volleyball', 'Tennis', 'Natation',
  'Boxe', 'Sport en salle', 'Athletisme', 'Autres'
];

// Section header component using UI primitives
function SectionHeader({ icon: Icon, title, description }) {
  return (
    <CardHeader>
      <Inline gap={3} align="start">
        <Center className="p-2 bg-primary-500/10 rounded-xl">
          <Icon size={20} strokeWidth={1.75} className="text-primary-600" />
        </Center>
        <Stack gap={0}>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </Stack>
      </Inline>
    </CardHeader>
  );
}

// Radio button group using UI styling
function RadioGroup({ label, value, onChange, options }) {
  return (
    <Stack gap={2}>
      <Muted className="text-sm font-medium">{label}</Muted>
      <Inline gap={6}>
        {options.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
        ))}
      </Inline>
    </Stack>
  );
}

const AdmissionForm = forwardRef(function AdmissionForm({ userId, userEmail, initialData, onComplete, onStepChange }, ref) {
  const [formData, setFormData] = useState({
    // Identite (email pre-rempli depuis Google)
    lastName: '',
    firstName: '',
    preferredName: '',
    dateOfBirth: '',
    birthPlace: '',
    nationality: '',
    gender: '',
    age: '',

    // Adresse
    address: '',
    city: '',
    country: 'Cote d\'Ivoire',
    phone: '',

    // Baccalaureat
    bacType: 'Bac',
    bacSeries: '',
    bacSpecialty: '',
    bacNumber: '',
    bacYear: '',
    bacNationality: '',
    bacHighSchoolName: '',
    bacHighSchoolCity: '',
    bacHighSchoolCountry: '',

    // Etudes superieures
    hasHigherEducation: 'Non',
    higherEducationProgram: '',
    higherEducationDiploma: '',
    higherEducationUniversityName: '',
    higherEducationUniversityCity: '',
    higherEducationUniversityCountry: '',

    // Sante et preferences
    allergies: '',
    sportsPreference: '',

    // Programme desire
    desiredProgram: '',

    // Referent financier
    financialGuardianFirstName: '',
    financialGuardianLastName: '',
    financialGuardianRelationship: '',
    financialGuardianOccupation: '',
    financialGuardianPhone: '',
    financialGuardianEmail: '',

    // Referent pedagogique/legal
    legalGuardianFirstName: '',
    legalGuardianLastName: '',
    legalGuardianRelationship: '',
    legalGuardianOccupation: '',
    legalGuardianPhone: '',
    legalGuardianEmail: '',
  });

  const [availableCursus, setAvailableCursus] = useState([]);
  const [loadingCursus, setLoadingCursus] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isMajor, setIsMajor] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState({});

  // Expose navigation methods to parent via ref
  useImperativeHandle(ref, () => ({
    goNext: () => handleNextStep(),
    goPrev: () => handlePrevStep(),
    submit: () => handleSubmit(),
    getCurrentStep: () => currentStep,
    getTotalSteps: () => FORM_STEPS.length,
    isLastStep: () => currentStep === FORM_STEPS.length - 1,
    isFirstStep: () => currentStep === 0,
    isSubmitting: () => submitting,
  }));

  // Notify parent of step changes
  useEffect(() => {
    if (onStepChange) {
      onStepChange({
        currentStep,
        totalSteps: FORM_STEPS.length,
        isFirstStep: currentStep === 0,
        isLastStep: currentStep === FORM_STEPS.length - 1,
        submitting,
      });
    }
  }, [currentStep, submitting, onStepChange]);

  // Charger les cursus disponibles
  useEffect(() => {
    const fetchCursus = async () => {
      try {
        const response = await fetch(apiUrl('cursus/public'));
        if (response.ok) {
          const data = await response.json();
          setAvailableCursus(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching cursus:', error);
      } finally {
        setLoadingCursus(false);
      }
    };
    fetchCursus();
  }, []);

  // Verifier si une etape est complete (sans afficher d'erreurs)
  const isStepDataComplete = (step, data, isAdult) => {
    if (step === 0) {
      // Step 1: Identite + Contact
      return !!(
        data.lastName?.trim() &&
        data.firstName?.trim() &&
        data.dateOfBirth &&
        data.birthPlace?.trim() &&
        data.nationality &&
        data.gender &&
        data.address?.trim() &&
        data.city?.trim() &&
        data.phone?.trim()
      );
    }

    if (step === 1) {
      // Step 2: Scolarite (Bac)
      return !!(
        data.bacSeries &&
        data.bacYear &&
        data.bacNationality &&
        data.bacHighSchoolName?.trim() &&
        data.bacHighSchoolCity?.trim() &&
        data.bacHighSchoolCountry?.trim()
      );
    }

    if (step === 2) {
      // Step 3: Projet (Program)
      return !!data.desiredProgram;
    }

    if (step === 3) {
      // Step 4: Referents - majeur = toujours valide, mineur = referent obligatoire
      if (isAdult) return true;
      return !!(
        data.legalGuardianFirstName?.trim() &&
        data.legalGuardianLastName?.trim() &&
        data.legalGuardianRelationship?.trim() &&
        data.legalGuardianPhone?.trim() &&
        data.legalGuardianEmail?.trim()
      );
    }

    return false;
  };

  // Pre-remplir le formulaire avec les donnees existantes
  useEffect(() => {
    if (initialData) {
      const newFormData = {
        lastName: initialData.lastName || '',
        firstName: initialData.firstName || '',
        preferredName: initialData.preferredName || '',
        dateOfBirth: initialData.dateOfBirth ? initialData.dateOfBirth.split('T')[0] : '',
        birthPlace: initialData.birthPlace || '',
        nationality: initialData.nationality || '',
        gender: initialData.gender || '',
        age: initialData.age || '',
        address: initialData.address || '',
        city: initialData.city || '',
        country: initialData.country || 'Cote d\'Ivoire',
        phone: initialData.phone || '',

        bacType: initialData.bac?.bacType || 'Bac',
        bacSeries: initialData.bac?.series || '',
        bacSpecialty: initialData.bac?.specialty || '',
        bacNumber: initialData.bac?.number || '',
        bacYear: initialData.bac?.year || '',
        bacNationality: initialData.bac?.nationality || '',
        bacHighSchoolName: initialData.bac?.highSchool?.name || '',
        bacHighSchoolCity: initialData.bac?.highSchool?.city || '',
        bacHighSchoolCountry: initialData.bac?.highSchool?.country || '',

        hasHigherEducation: initialData.higherEducation?.hasStudies ? 'Oui' : 'Non',
        higherEducationProgram: initialData.higherEducation?.program || '',
        higherEducationDiploma: initialData.higherEducation?.diploma || '',
        higherEducationUniversityName: initialData.higherEducation?.university?.name || '',
        higherEducationUniversityCity: initialData.higherEducation?.university?.city || '',
        higherEducationUniversityCountry: initialData.higherEducation?.university?.country || '',

        allergies: initialData.allergies || '',
        sportsPreference: initialData.sportsPreference || '',
        desiredProgram: initialData.program || '',

        financialGuardianFirstName: initialData.financialGuardian?.firstName || '',
        financialGuardianLastName: initialData.financialGuardian?.lastName || '',
        financialGuardianRelationship: initialData.financialGuardian?.relationship || '',
        financialGuardianOccupation: initialData.financialGuardian?.occupation || '',
        financialGuardianPhone: initialData.financialGuardian?.phone || '',
        financialGuardianEmail: initialData.financialGuardian?.email || '',

        legalGuardianFirstName: initialData.legalGuardian?.firstName || '',
        legalGuardianLastName: initialData.legalGuardian?.lastName || '',
        legalGuardianRelationship: initialData.legalGuardian?.relationship || '',
        legalGuardianOccupation: initialData.legalGuardian?.occupation || '',
        legalGuardianPhone: initialData.legalGuardian?.phone || '',
        legalGuardianEmail: initialData.legalGuardian?.email || '',
      };

      setFormData(newFormData);

      // Calculer si majeur lors du chargement des donnees initiales
      let isAdult = false;
      if (initialData.dateOfBirth) {
        const age = calculateAge(initialData.dateOfBirth);
        setIsMajor(age >= 18);
        isAdult = age >= 18;
      }

      // Marquer les etapes completees selon les donnees initiales
      const newCompletedSteps = {};
      for (let step = 0; step < FORM_STEPS.length; step++) {
        if (isStepDataComplete(step, newFormData, isAdult)) {
          newCompletedSteps[step] = true;
        }
      }
      setCompletedSteps(newCompletedSteps);
    }
  }, [initialData]);

  // Calculer l'age a partir de la date de naissance
  const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Detecter si majeur quand la date de naissance change
  useEffect(() => {
    if (formData.dateOfBirth) {
      const age = calculateAge(formData.dateOfBirth);
      setFormData(prev => ({ ...prev, age: age.toString() }));
      setIsMajor(age >= 18);
    }
  }, [formData.dateOfBirth]);

  const validatePhone = (phone) => {
    // Format ivoirien: +225 XX XX XX XX XX ou variantes
    const phoneRegex = /^\+?225?\s?\d{10}$|^\+?225?\s?\d{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?\d{2}$/;
    const internationalRegex = /^\+\d{1,4}\s?\d{6,14}$/;
    return phoneRegex.test(phone.replace(/\s/g, '')) || internationalRegex.test(phone.replace(/\s/g, ''));
  };

  const validateForm = () => {
    const newErrors = {};

    // Champs obligatoires - Identite
    if (!formData.lastName.trim()) newErrors.lastName = 'Nom requis';
    if (!formData.firstName.trim()) newErrors.firstName = 'Prenom requis';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date de naissance requise';
    if (!formData.birthPlace.trim()) newErrors.birthPlace = 'Lieu de naissance requis';
    if (!formData.nationality) newErrors.nationality = 'Nationalite requise';
    if (!formData.gender) newErrors.gender = 'Genre requis';

    // Adresse
    if (!formData.address.trim()) newErrors.address = 'Adresse requise';
    if (!formData.city.trim()) newErrors.city = 'Ville requise';
    if (!formData.phone.trim()) {
      newErrors.phone = 'Telephone requis';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Format de telephone invalide';
    }

    // Baccalaureat
    if (!formData.bacSeries) newErrors.bacSeries = 'Serie du bac requise';
    if (!formData.bacYear) newErrors.bacYear = 'Annee du bac requise';
    if (!formData.bacNationality) newErrors.bacNationality = 'Nationalite du bac requise';
    if (!formData.bacHighSchoolName.trim()) newErrors.bacHighSchoolName = 'Nom du lycee requis';
    if (!formData.bacHighSchoolCity.trim()) newErrors.bacHighSchoolCity = 'Ville du lycee requise';
    if (!formData.bacHighSchoolCountry.trim()) newErrors.bacHighSchoolCountry = 'Pays du lycee requis';

    // Programme desire
    if (!formData.desiredProgram) newErrors.desiredProgram = 'Programme requis';

    // Referent financier (optionnel - valider seulement si des champs sont remplis)
    const hasFinancialGuardianData =
      formData.financialGuardianFirstName.trim() ||
      formData.financialGuardianLastName.trim() ||
      formData.financialGuardianPhone.trim() ||
      formData.financialGuardianEmail.trim();

    if (hasFinancialGuardianData) {
      if (!formData.financialGuardianFirstName.trim()) newErrors.financialGuardianFirstName = 'Prenom requis';
      if (!formData.financialGuardianLastName.trim()) newErrors.financialGuardianLastName = 'Nom requis';
      if (!formData.financialGuardianRelationship.trim()) newErrors.financialGuardianRelationship = 'Relation requise';
      if (!formData.financialGuardianOccupation.trim()) newErrors.financialGuardianOccupation = 'Emploi requis';
      if (!formData.financialGuardianPhone.trim()) {
        newErrors.financialGuardianPhone = 'Telephone requis';
      } else if (!validatePhone(formData.financialGuardianPhone)) {
        newErrors.financialGuardianPhone = 'Format invalide';
      }
      if (!formData.financialGuardianEmail.trim()) {
        newErrors.financialGuardianEmail = 'Email requis';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.financialGuardianEmail)) {
        newErrors.financialGuardianEmail = 'Email invalide';
      }
    }

    // Referent pedagogique (obligatoire seulement si mineur)
    if (!isMajor) {
      if (!formData.legalGuardianFirstName.trim()) newErrors.legalGuardianFirstName = 'Prenom requis';
      if (!formData.legalGuardianLastName.trim()) newErrors.legalGuardianLastName = 'Nom requis';
      if (!formData.legalGuardianRelationship.trim()) newErrors.legalGuardianRelationship = 'Relation requise';
      if (!formData.legalGuardianOccupation.trim()) newErrors.legalGuardianOccupation = 'Emploi requis';
      if (!formData.legalGuardianPhone.trim()) {
        newErrors.legalGuardianPhone = 'Telephone requis';
      } else if (!validatePhone(formData.legalGuardianPhone)) {
        newErrors.legalGuardianPhone = 'Format invalide';
      }
      if (!formData.legalGuardianEmail.trim()) {
        newErrors.legalGuardianEmail = 'Email requis';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.legalGuardianEmail)) {
        newErrors.legalGuardianEmail = 'Email invalide';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step-specific validation
  const validateStep = (step) => {
    const newErrors = {};

    if (step === 0) {
      // Step 1: Identite + Contact
      if (!formData.lastName.trim()) newErrors.lastName = 'Nom requis';
      if (!formData.firstName.trim()) newErrors.firstName = 'Prenom requis';
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date de naissance requise';
      if (!formData.birthPlace.trim()) newErrors.birthPlace = 'Lieu de naissance requis';
      if (!formData.nationality) newErrors.nationality = 'Nationalite requise';
      if (!formData.gender) newErrors.gender = 'Genre requis';
      if (!formData.address.trim()) newErrors.address = 'Adresse requise';
      if (!formData.city.trim()) newErrors.city = 'Ville requise';
      if (!formData.phone.trim()) {
        newErrors.phone = 'Telephone requis';
      } else if (!validatePhone(formData.phone)) {
        newErrors.phone = 'Format de telephone invalide';
      }
    }

    if (step === 1) {
      // Step 2: Scolarite (Bac + Higher education)
      if (!formData.bacSeries) newErrors.bacSeries = 'Serie du bac requise';
      if (!formData.bacYear) newErrors.bacYear = 'Annee du bac requise';
      if (!formData.bacNationality) newErrors.bacNationality = 'Nationalite du bac requise';
      if (!formData.bacHighSchoolName.trim()) newErrors.bacHighSchoolName = 'Nom du lycee requis';
      if (!formData.bacHighSchoolCity.trim()) newErrors.bacHighSchoolCity = 'Ville du lycee requise';
      if (!formData.bacHighSchoolCountry.trim()) newErrors.bacHighSchoolCountry = 'Pays du lycee requis';
    }

    if (step === 2) {
      // Step 3: Projet (Program)
      if (!formData.desiredProgram) newErrors.desiredProgram = 'Programme requis';
    }

    if (step === 3) {
      // Step 4: Referents
      if (!isMajor) {
        if (!formData.legalGuardianFirstName.trim()) newErrors.legalGuardianFirstName = 'Prenom requis';
        if (!formData.legalGuardianLastName.trim()) newErrors.legalGuardianLastName = 'Nom requis';
        if (!formData.legalGuardianRelationship.trim()) newErrors.legalGuardianRelationship = 'Relation requise';
        if (!formData.legalGuardianPhone.trim()) {
          newErrors.legalGuardianPhone = 'Telephone requis';
        } else if (!validatePhone(formData.legalGuardianPhone)) {
          newErrors.legalGuardianPhone = 'Format invalide';
        }
        if (!formData.legalGuardianEmail.trim()) {
          newErrors.legalGuardianEmail = 'Email requis';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.legalGuardianEmail)) {
          newErrors.legalGuardianEmail = 'Email invalide';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = (e) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (validateStep(currentStep)) {
      setCompletedSteps(prev => ({ ...prev, [currentStep]: true }));
      setCurrentStep(prev => Math.min(prev + 1, FORM_STEPS.length - 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = (e) => {
    e?.preventDefault();
    e?.stopPropagation();

    setCurrentStep(prev => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Prevent form submission on Enter key unless on last step
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && currentStep < FORM_STEPS.length - 1) {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();

    // Only allow submission on the last step
    if (currentStep !== FORM_STEPS.length - 1) {
      return;
    }

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setSubmitting(true);

      // Preparer les donnees au format du modele Candidate
      const candidateData = {
        userId,
        email: userEmail, // Email depuis Google OAuth
        lastName: formData.lastName,
        firstName: formData.firstName,
        preferredName: formData.preferredName,
        dateOfBirth: formData.dateOfBirth,
        birthPlace: formData.birthPlace,
        nationality: formData.nationality,
        gender: formData.gender,
        age: formData.age ? parseInt(formData.age) : undefined,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        phone: formData.phone,

        // Bac structure
        bac: {
          bacType: formData.bacType,
          series: formData.bacSeries,
          specialty: formData.bacSpecialty,
          number: formData.bacNumber,
          year: formData.bacYear,
          nationality: formData.bacNationality,
          highSchool: {
            name: formData.bacHighSchoolName,
            city: formData.bacHighSchoolCity,
            country: formData.bacHighSchoolCountry,
          },
        },

        // Higher education
        higherEducation: {
          hasStudies: formData.hasHigherEducation === 'Oui',
          program: formData.higherEducationProgram,
          diploma: formData.higherEducationDiploma,
          university: formData.hasHigherEducation === 'Oui' ? {
            name: formData.higherEducationUniversityName,
            city: formData.higherEducationUniversityCity,
            country: formData.higherEducationUniversityCountry,
          } : undefined,
        },

        allergies: formData.allergies,
        sportsPreference: formData.sportsPreference,
        program: formData.desiredProgram,

        // Financial guardian
        financialGuardian: {
          firstName: formData.financialGuardianFirstName,
          lastName: formData.financialGuardianLastName,
          name: `${formData.financialGuardianFirstName} ${formData.financialGuardianLastName}`,
          relationship: formData.financialGuardianRelationship,
          occupation: formData.financialGuardianOccupation,
          phone: formData.financialGuardianPhone,
          email: formData.financialGuardianEmail,
        },

        // Legal guardian
        legalGuardian: {
          firstName: formData.legalGuardianFirstName,
          lastName: formData.legalGuardianLastName,
          name: `${formData.legalGuardianFirstName} ${formData.legalGuardianLastName}`,
          relationship: formData.legalGuardianRelationship,
          occupation: formData.legalGuardianOccupation,
          phone: formData.legalGuardianPhone,
          email: formData.legalGuardianEmail,
        },
      };

      const response = await fetch(apiUrl('candidates/admission-form'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidateData),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde');
      }

      setSuccess(true);
      setTimeout(() => {
        if (onComplete) onComplete(candidateData);
      }, 2000);

    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({ submit: 'Erreur lors de la soumission. Veuillez reessayer.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  if (success) {
    return (
      <Card className="text-center py-8">
        <Stack gap={4} className="items-center">
          <Center className="p-4 bg-emerald-500/10 rounded-full">
            <CheckCircle size={48} strokeWidth={1.75} className="text-emerald-600" />
          </Center>
          <Stack gap={2} className="items-center">
            <CardTitle className="text-xl">Formulaire complete</CardTitle>
            <Muted>
              Vos informations ont ete enregistrees avec succes.
              Vous allez etre redirige vers l'etape suivante...
            </Muted>
          </Stack>
        </Stack>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="flex flex-col h-full">
      {/* Stepper - cliquable pour naviguer entre les étapes complétées */}
      <div className="flex-shrink-0 mb-4">
        <Stepper
          steps={FORM_STEPS}
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={(stepIndex) => {
            // Permettre de naviguer vers les étapes complétées ou précédentes
            if (completedSteps[stepIndex] || stepIndex < currentStep) {
              setCurrentStep(stepIndex);
            }
          }}
        />
      </div>

      {errors.submit && (
        <Alert variant="error" className="flex-shrink-0 mb-4">
          {errors.submit}
        </Alert>
      )}

      {/* Step content container - scrollable area */}
      <div className="flex-1 overflow-y-auto min-h-0">
          {/* STEP 0: IDENTITE + CONTACT */}
          {currentStep === 0 && (
            <Stack gap={4}>
              {/* 1. IDENTITE */}
              <Card bordered={false}>
              <SectionHeader icon={User} title="Identite" />
          <CardContent>
            <Grid columns={2} gap={4}>
              <FormField label="Nom" required error={errors.lastName}>
                <Input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                />
              </FormField>

              <FormField label="Prenom(s)" required error={errors.firstName}>
                <Input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                />
              </FormField>

              <FormField label="Prenom prefere">
                <Input
                  type="text"
                  value={formData.preferredName}
                  onChange={(e) => handleChange('preferredName', e.target.value)}
                  placeholder="Comment voulez-vous etre appele(e) ?"
                />
              </FormField>

              <FormField label="Date de naissance" required error={errors.dateOfBirth}>
                <Input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                />
              </FormField>

              <FormField label="Lieu de naissance" required error={errors.birthPlace}>
                <Input
                  type="text"
                  value={formData.birthPlace}
                  onChange={(e) => handleChange('birthPlace', e.target.value)}
                />
              </FormField>

              <FormField label="Nationalite" required error={errors.nationality}>
                <Select
                  fullWidth
                  value={formData.nationality}
                  onChange={(e) => handleChange('nationality', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  {WEST_AFRICAN_COUNTRIES.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Genre" required error={errors.gender}>
                <Select
                  fullWidth
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  <option value="Masculin">Masculin</option>
                  <option value="Feminin">Feminin</option>
                </Select>
              </FormField>

              <FormField label="Age a l'inscription">
                <Input
                  type="text"
                  value={formData.age ? `${formData.age} ans${isMajor ? ' (majeur)' : ' (mineur)'}` : ''}
                  disabled
                  placeholder="Sera calcule automatiquement"
                />
              </FormField>
            </Grid>
            <Muted className="mt-2 text-xs">Calcule a partir de votre date de naissance</Muted>
          </CardContent>
        </Card>

        {/* 2. ADRESSE ET CONTACT */}
        <Card bordered={false}>
          <SectionHeader icon={MapPin} title="Adresse et contact" />
          <CardContent>
            <Grid columns={2} gap={4}>
              <FormField label="Adresse de residence" required error={errors.address} className="md:col-span-2">
                <Input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                />
              </FormField>

              <FormField label="Ville" required error={errors.city}>
                <ChipInput
                  dataType="city"
                  singleValue
                  value={formData.city}
                  onChange={(val) => handleChange('city', val)}
                  placeholder="Rechercher une ville..."
                  metadata={{ country: formData.country }}
                />
              </FormField>

              <FormField label="Pays de residence">
                <ChipInput
                  dataType="country"
                  singleValue
                  value={formData.country}
                  onChange={(val) => handleChange('country', val)}
                  placeholder="Rechercher un pays..."
                />
              </FormField>

              <FormField label="Numero de telephone" required error={errors.phone}>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+225 XX XX XX XX XX"
                />
              </FormField>

              <FormField label="Email">
                <Input
                  type="email"
                  value={userEmail}
                  disabled
                  className="bg-gray-100 text-gray-500 cursor-not-allowed"
                />
                <Muted className="mt-1 text-xs">Email de connexion Google</Muted>
              </FormField>
            </Grid>
            </CardContent>
          </Card>
            </Stack>
          )}

          {/* STEP 1: SCOLARITE (BAC + HIGHER EDUCATION) */}
          {currentStep === 1 && (
            <Stack gap={4}>
          {/* 3. BACCALAUREAT */}
          <Card bordered={false}>
          <SectionHeader icon={GraduationCap} title="Baccalaureat ou equivalent" />
          <CardContent>
            <Grid columns={2} gap={4}>
              <FormField label="Serie" required error={errors.bacSeries}>
                <Select
                  fullWidth
                  value={formData.bacSeries}
                  onChange={(e) => handleChange('bacSeries', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                  <option value="E">E</option>
                  <option value="GENERALE">Generale</option>
                  <option value="Autre">Autre</option>
                </Select>
              </FormField>

              <FormField label="Specialite (si applicable)">
                <Input
                  type="text"
                  value={formData.bacSpecialty}
                  onChange={(e) => handleChange('bacSpecialty', e.target.value)}
                />
              </FormField>

              <FormField label="Numero de table/inscription">
                <Input
                  type="text"
                  value={formData.bacNumber}
                  onChange={(e) => handleChange('bacNumber', e.target.value)}
                />
              </FormField>

              <FormField label="Annee d'obtention" required error={errors.bacYear}>
                <Input
                  type="number"
                  value={formData.bacYear}
                  onChange={(e) => handleChange('bacYear', e.target.value)}
                  min="2000"
                  max="2030"
                />
              </FormField>

              <FormField label="Nationalite du Bac" required error={errors.bacNationality}>
                <Input
                  type="text"
                  value={formData.bacNationality}
                  onChange={(e) => handleChange('bacNationality', e.target.value)}
                  placeholder="Ex: Ivoirienne, Francaise..."
                />
              </FormField>

              <FormField label="Nom du lycee" required error={errors.bacHighSchoolName}>
                <Input
                  type="text"
                  value={formData.bacHighSchoolName}
                  onChange={(e) => handleChange('bacHighSchoolName', e.target.value)}
                />
              </FormField>

              <FormField label="Ville du lycee" required error={errors.bacHighSchoolCity}>
                <ChipInput
                  dataType="city"
                  singleValue
                  value={formData.bacHighSchoolCity}
                  onChange={(val) => handleChange('bacHighSchoolCity', val)}
                  placeholder="Rechercher une ville..."
                  metadata={{ country: formData.bacHighSchoolCountry }}
                />
              </FormField>

              <FormField label="Pays du lycee" required error={errors.bacHighSchoolCountry}>
                <ChipInput
                  dataType="country"
                  singleValue
                  value={formData.bacHighSchoolCountry}
                  onChange={(val) => handleChange('bacHighSchoolCountry', val)}
                  placeholder="Rechercher un pays..."
                />
              </FormField>
            </Grid>
          </CardContent>
        </Card>

        {/* 4. ETUDES SUPERIEURES */}
        <Card bordered={false}>
          <SectionHeader icon={School} title="Etudes superieures" />
          <CardContent>
            <Stack gap={4}>
              <RadioGroup
                label="Avez-vous suivi des etudes superieures apres le baccalaureat ?"
                value={formData.hasHigherEducation}
                onChange={(value) => handleChange('hasHigherEducation', value)}
                options={[
                  { value: 'Oui', label: 'Oui' },
                  { value: 'Non', label: 'Non' }
                ]}
              />

              {formData.hasHigherEducation === 'Oui' && (
                <Grid columns={2} gap={4} className="pt-4 border-t border-gray-200">
                  <FormField label="Denomination de la formation">
                    <Input
                      type="text"
                      value={formData.higherEducationProgram}
                      onChange={(e) => handleChange('higherEducationProgram', e.target.value)}
                    />
                  </FormField>

                  <FormField label="Diplome obtenu">
                    <Input
                      type="text"
                      value={formData.higherEducationDiploma}
                      onChange={(e) => handleChange('higherEducationDiploma', e.target.value)}
                    />
                  </FormField>

                  <FormField label="Nom de l'universite">
                    <Input
                      type="text"
                      value={formData.higherEducationUniversityName}
                      onChange={(e) => handleChange('higherEducationUniversityName', e.target.value)}
                    />
                  </FormField>

                  <FormField label="Ville">
                    <ChipInput
                      dataType="city"
                      singleValue
                      value={formData.higherEducationUniversityCity}
                      onChange={(val) => handleChange('higherEducationUniversityCity', val)}
                      placeholder="Rechercher une ville..."
                      metadata={{ country: formData.higherEducationUniversityCountry }}
                    />
                  </FormField>

                  <FormField label="Pays">
                    <ChipInput
                      dataType="country"
                      singleValue
                      value={formData.higherEducationUniversityCountry}
                      onChange={(val) => handleChange('higherEducationUniversityCountry', val)}
                      placeholder="Rechercher un pays..."
                    />
                  </FormField>
                </Grid>
              )}
              </Stack>
            </CardContent>
          </Card>
            </Stack>
          )}

          {/* STEP 2: PROJET (SANTE + PROGRAMME) */}
          {currentStep === 2 && (
            <Stack gap={4}>
          {/* 5. SANTE ET PREFERENCES */}
          <Card bordered={false}>
          <SectionHeader icon={Heart} title="Sante et preferences" />
          <CardContent>
            <Grid columns={2} gap={4}>
              <FormField label="Souffrez-vous d'une allergie particuliere ?">
                <Input
                  type="text"
                  value={formData.allergies}
                  onChange={(e) => handleChange('allergies', e.target.value)}
                  placeholder="RAS si aucune"
                />
              </FormField>

              <FormField label="Preference pour les activites sportives">
                <Select
                  fullWidth
                  value={formData.sportsPreference}
                  onChange={(e) => handleChange('sportsPreference', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  {SPORTS.map(sport => (
                    <option key={sport} value={sport}>{sport}</option>
                  ))}
                </Select>
              </FormField>
            </Grid>
          </CardContent>
        </Card>

        {/* 6. PROGRAMME DESIRE */}
        <Card bordered={false}>
          <SectionHeader icon={Target} title="Programme desire" />
          <CardContent>
            <FormField label="Programme" required error={errors.desiredProgram}>
              <Select
                fullWidth
                value={formData.desiredProgram}
                onChange={(e) => handleChange('desiredProgram', e.target.value)}
                disabled={loadingCursus}
              >
                <option value="">{loadingCursus ? 'Chargement...' : 'Selectionner un programme'}</option>
                {availableCursus.map((cursus) => (
                  <option key={cursus._id} value={cursus.name}>
                    {cursus.name} {cursus.duration ? `(${cursus.duration})` : ''}
                  </option>
                ))}
              </Select>
            </FormField>
            </CardContent>
          </Card>
            </Stack>
          )}

          {/* STEP 3: REFERENTS */}
          {currentStep === 3 && (
            <Stack gap={4}>
          {/* 7. REFERENT FINANCIER */}
          <Card bordered={false}>
          <SectionHeader
            icon={CreditCard}
            title="Referent financier"
            description="Optionnel - Remplissez cette section si quelqu'un d'autre finance vos etudes"
          />
          <CardContent>
            <Grid columns={2} gap={4}>
              <FormField label="Prenom" error={errors.financialGuardianFirstName}>
                <Input
                  type="text"
                  value={formData.financialGuardianFirstName}
                  onChange={(e) => handleChange('financialGuardianFirstName', e.target.value)}
                />
              </FormField>

              <FormField label="Nom" error={errors.financialGuardianLastName}>
                <Input
                  type="text"
                  value={formData.financialGuardianLastName}
                  onChange={(e) => handleChange('financialGuardianLastName', e.target.value)}
                />
              </FormField>

              <FormField label="Relation avec l'etudiant(e)" error={errors.financialGuardianRelationship}>
                <Input
                  type="text"
                  value={formData.financialGuardianRelationship}
                  onChange={(e) => handleChange('financialGuardianRelationship', e.target.value)}
                  placeholder="Ex: Pere, Mere, Tuteur..."
                />
              </FormField>

              <FormField label="Emploi/Fonction" error={errors.financialGuardianOccupation}>
                <Input
                  type="text"
                  value={formData.financialGuardianOccupation}
                  onChange={(e) => handleChange('financialGuardianOccupation', e.target.value)}
                />
              </FormField>

              <FormField label="Telephone" error={errors.financialGuardianPhone}>
                <Input
                  type="tel"
                  value={formData.financialGuardianPhone}
                  onChange={(e) => handleChange('financialGuardianPhone', e.target.value)}
                  placeholder="+225 XX XX XX XX XX"
                />
              </FormField>

              <FormField label="Email" error={errors.financialGuardianEmail}>
                <Input
                  type="email"
                  value={formData.financialGuardianEmail}
                  onChange={(e) => handleChange('financialGuardianEmail', e.target.value)}
                />
              </FormField>
            </Grid>
          </CardContent>
        </Card>

        {/* 8. REFERENT PEDAGOGIQUE (seulement si mineur) */}
        {!isMajor && (
          <Card bordered={false}>
            <SectionHeader
              icon={BookOpen}
              title="Referent pedagogique"
              description="Obligatoire pour les mineurs (moins de 18 ans)"
            />
            <CardContent>
              <Grid columns={2} gap={4}>
                <FormField label="Prenom" required error={errors.legalGuardianFirstName}>
                  <Input
                    type="text"
                    value={formData.legalGuardianFirstName}
                    onChange={(e) => handleChange('legalGuardianFirstName', e.target.value)}
                  />
                </FormField>

                <FormField label="Nom" required error={errors.legalGuardianLastName}>
                  <Input
                    type="text"
                    value={formData.legalGuardianLastName}
                    onChange={(e) => handleChange('legalGuardianLastName', e.target.value)}
                  />
                </FormField>

                <FormField label="Relation avec l'etudiant(e)" required error={errors.legalGuardianRelationship}>
                  <Input
                    type="text"
                    value={formData.legalGuardianRelationship}
                    onChange={(e) => handleChange('legalGuardianRelationship', e.target.value)}
                    placeholder="Ex: Pere, Mere, Tuteur..."
                  />
                </FormField>

                <FormField label="Emploi/Fonction" required error={errors.legalGuardianOccupation}>
                  <Input
                    type="text"
                    value={formData.legalGuardianOccupation}
                    onChange={(e) => handleChange('legalGuardianOccupation', e.target.value)}
                  />
                </FormField>

                <FormField label="Telephone" required error={errors.legalGuardianPhone}>
                  <Input
                    type="tel"
                    value={formData.legalGuardianPhone}
                    onChange={(e) => handleChange('legalGuardianPhone', e.target.value)}
                    placeholder="+225 XX XX XX XX XX"
                  />
                </FormField>

                <FormField label="Email" required error={errors.legalGuardianEmail}>
                  <Input
                    type="email"
                    value={formData.legalGuardianEmail}
                    onChange={(e) => handleChange('legalGuardianEmail', e.target.value)}
                  />
                </FormField>
              </Grid>
            </CardContent>
          </Card>
        )}

          {isMajor && (
            <Alert variant="info">
              Vous etes majeur(e), aucun referent pedagogique n'est requis.
            </Alert>
          )}
            </Stack>
          )}
      </div>
    </form>
  );
});

export default AdmissionForm;
