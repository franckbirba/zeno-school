import { useState, useEffect, useCallback } from 'react';
import { apiUrl } from '../../../config/api';
import { FORM_STEPS, INITIAL_FORM_DATA } from './admissionFormConstants';

// Calculate age from a birth date string
function calculateAge(birthDate) {
  if (!birthDate) return 0;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// Validate phone number (Ivoirian + international formats)
function validatePhone(phone) {
  const phoneRegex = /^\+?225?\s?\d{10}$|^\+?225?\s?\d{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?\d{2}$/;
  const internationalRegex = /^\+\d{1,4}\s?\d{6,14}$/;
  return phoneRegex.test(phone.replace(/\s/g, '')) || internationalRegex.test(phone.replace(/\s/g, ''));
}

// Normalize legacy gender values to canonical M/F
function normalizeGender(value) {
  if (!value) return '';
  const v = value.toLowerCase();
  if (v === 'masculin' || v === 'm') return 'M';
  if (v === 'féminin' || v === 'feminin' || v === 'f') return 'F';
  return value;
}

// Check if a step has all required data filled (without showing errors)
function isStepDataComplete(step, data, isAdult) {
  if (step === 0) {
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
    return !!data.desiredProgram;
  }

  if (step === 3) {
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
}

/**
 * Custom hook encapsulating all AdmissionForm state and logic.
 *
 * Returns everything the orchestrator component and step components need:
 * state values, handlers, navigation, and imperative handle methods.
 */
export default function useAdmissionForm({ userId, userEmail, initialData, onComplete, onStepChange }) {
  const [formData, setFormData] = useState({ ...INITIAL_FORM_DATA });
  const [availableCursus, setAvailableCursus] = useState([]);
  const [loadingCursus, setLoadingCursus] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isMajor, setIsMajor] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState({});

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

  // Fetch available cursus from API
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

  // Pre-fill form with initial data
  useEffect(() => {
    if (initialData) {
      const newFormData = {
        lastName: initialData.lastName || '',
        firstName: initialData.firstName || '',
        preferredName: initialData.preferredName || '',
        dateOfBirth: initialData.dateOfBirth ? initialData.dateOfBirth.split('T')[0] : '',
        birthPlace: initialData.birthPlace || '',
        nationality: initialData.nationality || '',
        gender: normalizeGender(initialData.gender),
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

      // Calculate majority status from initial data
      let isAdult = false;
      if (initialData.dateOfBirth) {
        const age = calculateAge(initialData.dateOfBirth);
        setIsMajor(age >= 18);
        isAdult = age >= 18;
      }

      // Mark steps that are already complete based on initial data
      const newCompletedSteps = {};
      for (let step = 0; step < FORM_STEPS.length; step++) {
        if (isStepDataComplete(step, newFormData, isAdult)) {
          newCompletedSteps[step] = true;
        }
      }
      setCompletedSteps(newCompletedSteps);
    }
  }, [initialData]);

  // Detect majority when date of birth changes
  useEffect(() => {
    if (formData.dateOfBirth) {
      const age = calculateAge(formData.dateOfBirth);
      setFormData(prev => ({ ...prev, age: age.toString() }));
      setIsMajor(age >= 18);
    }
  }, [formData.dateOfBirth]);

  // --- Validation ---

  const validateForm = useCallback(() => {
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
  }, [formData, isMajor]);

  // Step-specific validation
  const validateStep = useCallback((step) => {
    const newErrors = {};

    if (step === 0) {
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
      if (!formData.bacSeries) newErrors.bacSeries = 'Serie du bac requise';
      if (!formData.bacYear) newErrors.bacYear = 'Annee du bac requise';
      if (!formData.bacNationality) newErrors.bacNationality = 'Nationalite du bac requise';
      if (!formData.bacHighSchoolName.trim()) newErrors.bacHighSchoolName = 'Nom du lycee requis';
      if (!formData.bacHighSchoolCity.trim()) newErrors.bacHighSchoolCity = 'Ville du lycee requise';
      if (!formData.bacHighSchoolCountry.trim()) newErrors.bacHighSchoolCountry = 'Pays du lycee requis';
    }

    if (step === 2) {
      if (!formData.desiredProgram) newErrors.desiredProgram = 'Programme requis';
    }

    if (step === 3) {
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
  }, [formData, isMajor]);

  // --- Navigation ---

  const handleNextStep = useCallback((e) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (validateStep(currentStep)) {
      setCompletedSteps(prev => ({ ...prev, [currentStep]: true }));
      setCurrentStep(prev => Math.min(prev + 1, FORM_STEPS.length - 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep, validateStep]);

  const handlePrevStep = useCallback((e) => {
    e?.preventDefault();
    e?.stopPropagation();

    setCurrentStep(prev => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Prevent form submission on Enter key unless on last step
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && currentStep < FORM_STEPS.length - 1) {
      e.preventDefault();
    }
  }, [currentStep]);

  // --- Submission ---

  const handleSubmit = useCallback(async (e) => {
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

      // Prepare data matching the Candidate model
      const candidateData = {
        userId,
        email: userEmail,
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

        financialGuardian: {
          firstName: formData.financialGuardianFirstName,
          lastName: formData.financialGuardianLastName,
          name: `${formData.financialGuardianFirstName} ${formData.financialGuardianLastName}`,
          relationship: formData.financialGuardianRelationship,
          occupation: formData.financialGuardianOccupation,
          phone: formData.financialGuardianPhone,
          email: formData.financialGuardianEmail,
        },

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

      // Include auth token if candidate is logged in
      const authStorage = localStorage.getItem('auth-storage');
      const token = authStorage ? JSON.parse(authStorage)?.state?.token : null;

      const response = await fetch(apiUrl('candidates/admission-form'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(candidateData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const message = errorData?.error || 'Erreur lors de la sauvegarde';
        throw new Error(message);
      }

      setSuccess(true);
      setTimeout(() => {
        if (onComplete) onComplete(candidateData);
      }, 2000);

    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({ submit: error.message || 'Erreur lors de la soumission. Veuillez reessayer.' });
    } finally {
      setSubmitting(false);
    }
  }, [currentStep, formData, userId, userEmail, onComplete, validateForm]);

  // --- Field change handler ---

  const handleChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => {
      if (prev[field]) {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      }
      return prev;
    });
  }, []);

  // --- Methods exposed via useImperativeHandle ---

  const imperativeMethods = {
    goNext: () => handleNextStep(),
    goPrev: () => handlePrevStep(),
    submit: () => handleSubmit(),
    getCurrentStep: () => currentStep,
    getTotalSteps: () => FORM_STEPS.length,
    isLastStep: () => currentStep === FORM_STEPS.length - 1,
    isFirstStep: () => currentStep === 0,
    isSubmitting: () => submitting,
  };

  return {
    // State
    formData,
    availableCursus,
    loadingCursus,
    errors,
    submitting,
    success,
    isMajor,
    currentStep,
    completedSteps,

    // Handlers
    handleChange,
    handleNextStep,
    handlePrevStep,
    handleKeyDown,
    handleSubmit,

    // Navigation (for Stepper click)
    setCurrentStep,

    // For useImperativeHandle in the orchestrator
    imperativeMethods,
  };
}
