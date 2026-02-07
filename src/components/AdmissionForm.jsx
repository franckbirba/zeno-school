import React, { useState, useEffect } from 'react';
import { Save, CheckCircle, User, MapPin, GraduationCap, School, Heart, Target, CreditCard, BookOpen } from 'lucide-react';
import { apiUrl } from '../config/api';
import { Card, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Alert } from './ui/Alert';

const WEST_AFRICAN_COUNTRIES = [
  'Benin', 'Burkina Faso', 'Cap-Vert', 'Cote d\'Ivoire', 'Gambie', 'Ghana',
  'Guinee', 'Guinee-Bissau', 'Liberia', 'Mali', 'Mauritanie', 'Niger',
  'Nigeria', 'Senegal', 'Sierra Leone', 'Togo'
];

const SPORTS = [
  'Football', 'Basket-ball', 'Volleyball', 'Tennis', 'Natation',
  'Boxe', 'Sport en salle', 'Athletisme', 'Autres'
];

// Reusable input component following Zeno design system
function FormInput({ label, required, error, disabled, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        disabled={disabled}
        className={`w-full px-4 py-2.5 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-500 transition-all text-gray-900 placeholder:text-gray-400 ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${error ? 'ring-2 ring-red-500' : ''}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

// Reusable select component following Zeno design system
function FormSelect({ label, required, error, disabled, children, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        disabled={disabled}
        className={`w-full px-4 py-2.5 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-500 transition-all text-gray-900 ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${error ? 'ring-2 ring-red-500' : ''}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

// Section header component
function SectionHeader({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="p-2 bg-primary-500/10 rounded-xl">
        <Icon size={20} strokeWidth={1.75} className="text-primary-600" />
      </div>
      <div>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </div>
    </div>
  );
}

export default function AdmissionForm({ userId, userEmail, initialData, onComplete }) {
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

  // Pre-remplir le formulaire avec les donnees existantes
  useEffect(() => {
    if (initialData) {
      setFormData({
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
      });

      // Calculer si majeur lors du chargement des donnees initiales
      if (initialData.dateOfBirth) {
        const age = calculateAge(initialData.dateOfBirth);
        setIsMajor(age >= 18);
      }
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

  const handleSubmit = async (e) => {
    e.preventDefault();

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
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-emerald-500/10 rounded-full">
            <CheckCircle size={48} strokeWidth={1.75} className="text-emerald-600" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Formulaire complete</h3>
            <p className="text-gray-500">
              Vos informations ont ete enregistrees avec succes.
              Vous allez etre redirige vers l'etape suivante...
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.submit && (
        <Alert variant="error">
          {errors.submit}
        </Alert>
      )}

      {/* 1. IDENTITE */}
      <Card>
        <SectionHeader icon={User} title="Identite" />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Nom"
              required
              type="text"
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              error={errors.lastName}
            />

            <FormInput
              label="Prenom(s)"
              required
              type="text"
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              error={errors.firstName}
            />

            <FormInput
              label="Prenom prefere"
              type="text"
              value={formData.preferredName}
              onChange={(e) => handleChange('preferredName', e.target.value)}
              placeholder="Comment voulez-vous etre appele(e) ?"
            />

            <FormInput
              label="Date de naissance"
              required
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => handleChange('dateOfBirth', e.target.value)}
              error={errors.dateOfBirth}
            />

            <FormInput
              label="Lieu de naissance"
              required
              type="text"
              value={formData.birthPlace}
              onChange={(e) => handleChange('birthPlace', e.target.value)}
              error={errors.birthPlace}
            />

            <FormSelect
              label="Nationalite"
              required
              value={formData.nationality}
              onChange={(e) => handleChange('nationality', e.target.value)}
              error={errors.nationality}
            >
              <option value="">Selectionner</option>
              {WEST_AFRICAN_COUNTRIES.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </FormSelect>

            <FormSelect
              label="Genre"
              required
              value={formData.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              error={errors.gender}
            >
              <option value="">Selectionner</option>
              <option value="Masculin">Masculin</option>
              <option value="Feminin">Feminin</option>
            </FormSelect>

            <FormInput
              label="Age a l'inscription"
              type="text"
              value={formData.age ? `${formData.age} ans${isMajor ? ' (majeur)' : ' (mineur)'}` : ''}
              disabled
              placeholder="Sera calcule automatiquement"
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">Calcule a partir de votre date de naissance</p>
        </CardContent>
      </Card>

      {/* 2. ADRESSE ET CONTACT */}
      <Card>
        <SectionHeader icon={MapPin} title="Adresse et contact" />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Adresse de residence"
              required
              type="text"
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              error={errors.address}
              className="md:col-span-2"
            />

            <FormInput
              label="Ville"
              required
              type="text"
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
              error={errors.city}
            />

            <FormInput
              label="Pays de residence"
              type="text"
              value={formData.country}
              onChange={(e) => handleChange('country', e.target.value)}
            />

            <FormInput
              label="Numero de telephone"
              required
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              error={errors.phone}
              placeholder="+225 XX XX XX XX XX"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={userEmail}
                disabled
                className="w-full px-4 py-2.5 bg-gray-100 rounded-xl border-0 text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">Email de connexion Google</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. BACCALAUREAT */}
      <Card>
        <SectionHeader icon={GraduationCap} title="Baccalaureat ou equivalent" />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormSelect
              label="Serie"
              required
              value={formData.bacSeries}
              onChange={(e) => handleChange('bacSeries', e.target.value)}
              error={errors.bacSeries}
            >
              <option value="">Selectionner</option>
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="C">C</option>
              <option value="D">D</option>
              <option value="E">E</option>
              <option value="GENERALE">Generale</option>
              <option value="Autre">Autre</option>
            </FormSelect>

            <FormInput
              label="Specialite (si applicable)"
              type="text"
              value={formData.bacSpecialty}
              onChange={(e) => handleChange('bacSpecialty', e.target.value)}
            />

            <FormInput
              label="Numero de table/inscription"
              type="text"
              value={formData.bacNumber}
              onChange={(e) => handleChange('bacNumber', e.target.value)}
            />

            <FormInput
              label="Annee d'obtention"
              required
              type="number"
              value={formData.bacYear}
              onChange={(e) => handleChange('bacYear', e.target.value)}
              error={errors.bacYear}
              min="2000"
              max="2030"
            />

            <FormInput
              label="Nationalite du Bac"
              required
              type="text"
              value={formData.bacNationality}
              onChange={(e) => handleChange('bacNationality', e.target.value)}
              error={errors.bacNationality}
              placeholder="Ex: Ivoirienne, Francaise..."
            />

            <FormInput
              label="Nom du lycee"
              required
              type="text"
              value={formData.bacHighSchoolName}
              onChange={(e) => handleChange('bacHighSchoolName', e.target.value)}
              error={errors.bacHighSchoolName}
            />

            <FormInput
              label="Ville du lycee"
              required
              type="text"
              value={formData.bacHighSchoolCity}
              onChange={(e) => handleChange('bacHighSchoolCity', e.target.value)}
              error={errors.bacHighSchoolCity}
            />

            <FormInput
              label="Pays du lycee"
              required
              type="text"
              value={formData.bacHighSchoolCountry}
              onChange={(e) => handleChange('bacHighSchoolCountry', e.target.value)}
              error={errors.bacHighSchoolCountry}
            />
          </div>
        </CardContent>
      </Card>

      {/* 4. ETUDES SUPERIEURES */}
      <Card>
        <SectionHeader icon={School} title="Etudes superieures" />
        <CardContent>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Avez-vous suivi des etudes superieures apres le baccalaureat ?
            </label>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="Oui"
                  checked={formData.hasHigherEducation === 'Oui'}
                  onChange={(e) => handleChange('hasHigherEducation', e.target.value)}
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <span className="text-gray-700">Oui</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="Non"
                  checked={formData.hasHigherEducation === 'Non'}
                  onChange={(e) => handleChange('hasHigherEducation', e.target.value)}
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <span className="text-gray-700">Non</span>
              </label>
            </div>
          </div>

          {formData.hasHigherEducation === 'Oui' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <FormInput
                label="Denomination de la formation"
                type="text"
                value={formData.higherEducationProgram}
                onChange={(e) => handleChange('higherEducationProgram', e.target.value)}
              />

              <FormInput
                label="Diplome obtenu"
                type="text"
                value={formData.higherEducationDiploma}
                onChange={(e) => handleChange('higherEducationDiploma', e.target.value)}
              />

              <FormInput
                label="Nom de l'universite"
                type="text"
                value={formData.higherEducationUniversityName}
                onChange={(e) => handleChange('higherEducationUniversityName', e.target.value)}
              />

              <FormInput
                label="Ville"
                type="text"
                value={formData.higherEducationUniversityCity}
                onChange={(e) => handleChange('higherEducationUniversityCity', e.target.value)}
              />

              <FormInput
                label="Pays"
                type="text"
                value={formData.higherEducationUniversityCountry}
                onChange={(e) => handleChange('higherEducationUniversityCountry', e.target.value)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. SANTE ET PREFERENCES */}
      <Card>
        <SectionHeader icon={Heart} title="Sante et preferences" />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Souffrez-vous d'une allergie particuliere ?"
              type="text"
              value={formData.allergies}
              onChange={(e) => handleChange('allergies', e.target.value)}
              placeholder="RAS si aucune"
            />

            <FormSelect
              label="Preference pour les activites sportives"
              value={formData.sportsPreference}
              onChange={(e) => handleChange('sportsPreference', e.target.value)}
            >
              <option value="">Selectionner</option>
              {SPORTS.map(sport => (
                <option key={sport} value={sport}>{sport}</option>
              ))}
            </FormSelect>
          </div>
        </CardContent>
      </Card>

      {/* 6. PROGRAMME DESIRE */}
      <Card>
        <SectionHeader icon={Target} title="Programme desire" />
        <CardContent>
          <FormSelect
            label="Programme"
            required
            value={formData.desiredProgram}
            onChange={(e) => handleChange('desiredProgram', e.target.value)}
            disabled={loadingCursus}
            error={errors.desiredProgram}
          >
            <option value="">{loadingCursus ? 'Chargement...' : 'Selectionner un programme'}</option>
            {availableCursus.map((cursus) => (
              <option key={cursus._id} value={cursus.name}>
                {cursus.name} {cursus.duration ? `(${cursus.duration})` : ''}
              </option>
            ))}
          </FormSelect>
        </CardContent>
      </Card>

      {/* 7. REFERENT FINANCIER */}
      <Card>
        <SectionHeader
          icon={CreditCard}
          title="Referent financier"
          description="Optionnel - Remplissez cette section si quelqu'un d'autre finance vos etudes"
        />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Prenom"
              type="text"
              value={formData.financialGuardianFirstName}
              onChange={(e) => handleChange('financialGuardianFirstName', e.target.value)}
              error={errors.financialGuardianFirstName}
            />

            <FormInput
              label="Nom"
              type="text"
              value={formData.financialGuardianLastName}
              onChange={(e) => handleChange('financialGuardianLastName', e.target.value)}
              error={errors.financialGuardianLastName}
            />

            <FormInput
              label="Relation avec l'etudiant(e)"
              type="text"
              value={formData.financialGuardianRelationship}
              onChange={(e) => handleChange('financialGuardianRelationship', e.target.value)}
              error={errors.financialGuardianRelationship}
              placeholder="Ex: Pere, Mere, Tuteur..."
            />

            <FormInput
              label="Emploi/Fonction"
              type="text"
              value={formData.financialGuardianOccupation}
              onChange={(e) => handleChange('financialGuardianOccupation', e.target.value)}
              error={errors.financialGuardianOccupation}
            />

            <FormInput
              label="Telephone"
              type="tel"
              value={formData.financialGuardianPhone}
              onChange={(e) => handleChange('financialGuardianPhone', e.target.value)}
              error={errors.financialGuardianPhone}
              placeholder="+225 XX XX XX XX XX"
            />

            <FormInput
              label="Email"
              type="email"
              value={formData.financialGuardianEmail}
              onChange={(e) => handleChange('financialGuardianEmail', e.target.value)}
              error={errors.financialGuardianEmail}
            />
          </div>
        </CardContent>
      </Card>

      {/* 8. REFERENT PEDAGOGIQUE (seulement si mineur) */}
      {!isMajor && (
        <Card>
          <SectionHeader
            icon={BookOpen}
            title="Referent pedagogique"
            description="Obligatoire pour les mineurs (moins de 18 ans)"
          />
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Prenom"
                required
                type="text"
                value={formData.legalGuardianFirstName}
                onChange={(e) => handleChange('legalGuardianFirstName', e.target.value)}
                error={errors.legalGuardianFirstName}
              />

              <FormInput
                label="Nom"
                required
                type="text"
                value={formData.legalGuardianLastName}
                onChange={(e) => handleChange('legalGuardianLastName', e.target.value)}
                error={errors.legalGuardianLastName}
              />

              <FormInput
                label="Relation avec l'etudiant(e)"
                required
                type="text"
                value={formData.legalGuardianRelationship}
                onChange={(e) => handleChange('legalGuardianRelationship', e.target.value)}
                error={errors.legalGuardianRelationship}
                placeholder="Ex: Pere, Mere, Tuteur..."
              />

              <FormInput
                label="Emploi/Fonction"
                required
                type="text"
                value={formData.legalGuardianOccupation}
                onChange={(e) => handleChange('legalGuardianOccupation', e.target.value)}
                error={errors.legalGuardianOccupation}
              />

              <FormInput
                label="Telephone"
                required
                type="tel"
                value={formData.legalGuardianPhone}
                onChange={(e) => handleChange('legalGuardianPhone', e.target.value)}
                error={errors.legalGuardianPhone}
                placeholder="+225 XX XX XX XX XX"
              />

              <FormInput
                label="Email"
                required
                type="email"
                value={formData.legalGuardianEmail}
                onChange={(e) => handleChange('legalGuardianEmail', e.target.value)}
                error={errors.legalGuardianEmail}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {isMajor && (
        <Alert variant="info">
          Vous etes majeur(e), aucun referent pedagogique n'est requis.
        </Alert>
      )}

      {/* SUBMIT */}
      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          icon={Save}
          loading={submitting}
          size="lg"
        >
          {submitting ? 'Enregistrement...' : 'Enregistrer et continuer'}
        </Button>
      </div>
    </form>
  );
}
