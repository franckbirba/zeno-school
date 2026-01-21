import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, CheckCircle } from 'lucide-react';
import { getApiUrl } from '../config/api';

const WEST_AFRICAN_COUNTRIES = [
  'Bénin', 'Burkina Faso', 'Cap-Vert', 'Côte d\'Ivoire', 'Gambie', 'Ghana',
  'Guinée', 'Guinée-Bissau', 'Liberia', 'Mali', 'Mauritanie', 'Niger',
  'Nigeria', 'Sénégal', 'Sierra Leone', 'Togo'
];

const SPORTS = [
  'Football', 'Basket-ball', 'Volleyball', 'Tennis', 'Natation',
  'Boxe', 'Sport en salle', 'Athlétisme', 'Autres'
];

export default function AdmissionForm({ userId, userEmail, initialData, onComplete }) {
  const [formData, setFormData] = useState({
    // Identité (email pré-rempli depuis Google)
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
    country: 'Côte d\'Ivoire',
    phone: '',

    // Baccalauréat
    bacType: 'Bac',
    bacSeries: '',
    bacSpecialty: '',
    bacNumber: '',
    bacYear: '',
    bacNationality: '',
    bacHighSchoolName: '',
    bacHighSchoolCity: '',
    bacHighSchoolCountry: '',

    // Études supérieures
    hasHigherEducation: 'Non',
    higherEducationProgram: '',
    higherEducationDiploma: '',
    higherEducationUniversityName: '',
    higherEducationUniversityCity: '',
    higherEducationUniversityCountry: '',

    // Santé et préférences
    allergies: '',
    sportsPreference: '',

    // Programme désiré
    desiredProgram: '',

    // Référent financier
    financialGuardianFirstName: '',
    financialGuardianLastName: '',
    financialGuardianRelationship: '',
    financialGuardianOccupation: '',
    financialGuardianPhone: '',
    financialGuardianEmail: '',

    // Référent pédagogique/légal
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
        const response = await fetch(`${getApiUrl()}/api/cursus/public`);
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

  // Pré-remplir le formulaire avec les données existantes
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
        country: initialData.country || 'Côte d\'Ivoire',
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

      // Calculer si majeur lors du chargement des données initiales
      if (initialData.dateOfBirth) {
        const age = calculateAge(initialData.dateOfBirth);
        setIsMajor(age >= 18);
      }
    }
  }, [initialData]);

  // Calculer l'âge à partir de la date de naissance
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

  // Détecter si majeur quand la date de naissance change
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

    // Champs obligatoires - Identité
    if (!formData.lastName.trim()) newErrors.lastName = 'Nom requis';
    if (!formData.firstName.trim()) newErrors.firstName = 'Prénom requis';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date de naissance requise';
    if (!formData.birthPlace.trim()) newErrors.birthPlace = 'Lieu de naissance requis';
    if (!formData.nationality) newErrors.nationality = 'Nationalité requise';
    if (!formData.gender) newErrors.gender = 'Genre requis';

    // Adresse
    if (!formData.address.trim()) newErrors.address = 'Adresse requise';
    if (!formData.city.trim()) newErrors.city = 'Ville requise';
    if (!formData.phone.trim()) {
      newErrors.phone = 'Téléphone requis';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Format de téléphone invalide';
    }

    // Baccalauréat
    if (!formData.bacSeries) newErrors.bacSeries = 'Série du bac requise';
    if (!formData.bacYear) newErrors.bacYear = 'Année du bac requise';
    if (!formData.bacNationality) newErrors.bacNationality = 'Nationalité du bac requise';
    if (!formData.bacHighSchoolName.trim()) newErrors.bacHighSchoolName = 'Nom du lycée requis';
    if (!formData.bacHighSchoolCity.trim()) newErrors.bacHighSchoolCity = 'Ville du lycée requise';
    if (!formData.bacHighSchoolCountry.trim()) newErrors.bacHighSchoolCountry = 'Pays du lycée requis';

    // Programme désiré
    if (!formData.desiredProgram) newErrors.desiredProgram = 'Programme requis';

    // Référent financier (optionnel - valider seulement si des champs sont remplis)
    const hasFinancialGuardianData =
      formData.financialGuardianFirstName.trim() ||
      formData.financialGuardianLastName.trim() ||
      formData.financialGuardianPhone.trim() ||
      formData.financialGuardianEmail.trim();

    if (hasFinancialGuardianData) {
      if (!formData.financialGuardianFirstName.trim()) newErrors.financialGuardianFirstName = 'Prénom requis';
      if (!formData.financialGuardianLastName.trim()) newErrors.financialGuardianLastName = 'Nom requis';
      if (!formData.financialGuardianRelationship.trim()) newErrors.financialGuardianRelationship = 'Relation requise';
      if (!formData.financialGuardianOccupation.trim()) newErrors.financialGuardianOccupation = 'Emploi requis';
      if (!formData.financialGuardianPhone.trim()) {
        newErrors.financialGuardianPhone = 'Téléphone requis';
      } else if (!validatePhone(formData.financialGuardianPhone)) {
        newErrors.financialGuardianPhone = 'Format invalide';
      }
      if (!formData.financialGuardianEmail.trim()) {
        newErrors.financialGuardianEmail = 'Email requis';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.financialGuardianEmail)) {
        newErrors.financialGuardianEmail = 'Email invalide';
      }
    }

    // Référent pédagogique (obligatoire seulement si mineur)
    if (!isMajor) {
      if (!formData.legalGuardianFirstName.trim()) newErrors.legalGuardianFirstName = 'Prénom requis';
      if (!formData.legalGuardianLastName.trim()) newErrors.legalGuardianLastName = 'Nom requis';
      if (!formData.legalGuardianRelationship.trim()) newErrors.legalGuardianRelationship = 'Relation requise';
      if (!formData.legalGuardianOccupation.trim()) newErrors.legalGuardianOccupation = 'Emploi requis';
      if (!formData.legalGuardianPhone.trim()) {
        newErrors.legalGuardianPhone = 'Téléphone requis';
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

      // Préparer les données au format du modèle Candidate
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

      const response = await fetch(`${getApiUrl()}/api/candidates/admission-form`, {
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
      setErrors({ submit: 'Erreur lors de la soumission. Veuillez réessayer.' });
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
      <div className="bg-green-50 border-2 border-green-200 rounded-xl p-8 text-center">
        <CheckCircle className="mx-auto text-green-600 mb-4" size={48} />
        <h3 className="text-xl font-bold text-green-900 mb-2">Formulaire complété !</h3>
        <p className="text-green-700">
          Vos informations ont été enregistrées avec succès.
          Vous allez être redirigé vers l'étape suivante...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <p className="text-red-900 text-sm">{errors.submit}</p>
        </div>
      )}

      {/* 1. IDENTITÉ */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">👤 Identité</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.lastName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prénom(s) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.firstName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prénom préféré
            </label>
            <input
              type="text"
              value={formData.preferredName}
              onChange={(e) => handleChange('preferredName', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="Comment voulez-vous être appelé(e) ?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de naissance <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => handleChange('dateOfBirth', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.dateOfBirth && <p className="text-red-500 text-xs mt-1">{errors.dateOfBirth}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lieu de naissance <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.birthPlace}
              onChange={(e) => handleChange('birthPlace', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.birthPlace ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.birthPlace && <p className="text-red-500 text-xs mt-1">{errors.birthPlace}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nationalité <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.nationality}
              onChange={(e) => handleChange('nationality', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.nationality ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Sélectionner</option>
              {WEST_AFRICAN_COUNTRIES.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
            {errors.nationality && <p className="text-red-500 text-xs mt-1">{errors.nationality}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Genre <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.gender ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Sélectionner</option>
              <option value="Masculin">Masculin</option>
              <option value="Féminin">Féminin</option>
            </select>
            {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Âge à l'inscription
            </label>
            <input
              type="text"
              value={formData.age ? `${formData.age} ans${isMajor ? ' (majeur)' : ' (mineur)'}` : ''}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
              placeholder="Sera calculé automatiquement"
            />
            <p className="text-xs text-gray-500 mt-1">Calculé à partir de votre date de naissance</p>
          </div>
        </div>
      </div>

      {/* 2. ADRESSE ET CONTACT */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">📍 Adresse et contact</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse de résidence <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.address ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ville <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pays de résidence
            </label>
            <input
              type="text"
              value={formData.country}
              onChange={(e) => handleChange('country', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Numéro de téléphone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="+225 XX XX XX XX XX"
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={userEmail}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
            />
            <p className="text-xs text-gray-500 mt-1">Email de connexion Google</p>
          </div>
        </div>
      </div>

      {/* 3. BACCALAURÉAT */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">🎓 Baccalauréat ou équivalent</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Série <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.bacSeries}
              onChange={(e) => handleChange('bacSeries', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.bacSeries ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Sélectionner</option>
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="C">C</option>
              <option value="D">D</option>
              <option value="E">E</option>
              <option value="GÉNÉRALE">Générale</option>
              <option value="Autre">Autre</option>
            </select>
            {errors.bacSeries && <p className="text-red-500 text-xs mt-1">{errors.bacSeries}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Spécialité (si applicable)
            </label>
            <input
              type="text"
              value={formData.bacSpecialty}
              onChange={(e) => handleChange('bacSpecialty', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Numéro de table/inscription
            </label>
            <input
              type="text"
              value={formData.bacNumber}
              onChange={(e) => handleChange('bacNumber', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Année d'obtention <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.bacYear}
              onChange={(e) => handleChange('bacYear', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.bacYear ? 'border-red-500' : 'border-gray-300'}`}
              min="2000"
              max="2030"
            />
            {errors.bacYear && <p className="text-red-500 text-xs mt-1">{errors.bacYear}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nationalité du Bac <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.bacNationality}
              onChange={(e) => handleChange('bacNationality', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.bacNationality ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="Ex: Ivoirienne, Française..."
            />
            {errors.bacNationality && <p className="text-red-500 text-xs mt-1">{errors.bacNationality}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du lycée <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.bacHighSchoolName}
              onChange={(e) => handleChange('bacHighSchoolName', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.bacHighSchoolName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.bacHighSchoolName && <p className="text-red-500 text-xs mt-1">{errors.bacHighSchoolName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ville du lycée <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.bacHighSchoolCity}
              onChange={(e) => handleChange('bacHighSchoolCity', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.bacHighSchoolCity ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.bacHighSchoolCity && <p className="text-red-500 text-xs mt-1">{errors.bacHighSchoolCity}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pays du lycée <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.bacHighSchoolCountry}
              onChange={(e) => handleChange('bacHighSchoolCountry', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.bacHighSchoolCountry ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.bacHighSchoolCountry && <p className="text-red-500 text-xs mt-1">{errors.bacHighSchoolCountry}</p>}
          </div>
        </div>
      </div>

      {/* 4. ÉTUDES SUPÉRIEURES */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">🏫 Études supérieures</h3>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Avez-vous suivi des études supérieures après le baccalauréat ?
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="Oui"
                checked={formData.hasHigherEducation === 'Oui'}
                onChange={(e) => handleChange('hasHigherEducation', e.target.value)}
                className="mr-2"
              />
              Oui
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="Non"
                checked={formData.hasHigherEducation === 'Non'}
                onChange={(e) => handleChange('hasHigherEducation', e.target.value)}
                className="mr-2"
              />
              Non
            </label>
          </div>
        </div>

        {formData.hasHigherEducation === 'Oui' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dénomination de la formation
              </label>
              <input
                type="text"
                value={formData.higherEducationProgram}
                onChange={(e) => handleChange('higherEducationProgram', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Diplôme obtenu
              </label>
              <input
                type="text"
                value={formData.higherEducationDiploma}
                onChange={(e) => handleChange('higherEducationDiploma', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom de l'université
              </label>
              <input
                type="text"
                value={formData.higherEducationUniversityName}
                onChange={(e) => handleChange('higherEducationUniversityName', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ville
              </label>
              <input
                type="text"
                value={formData.higherEducationUniversityCity}
                onChange={(e) => handleChange('higherEducationUniversityCity', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pays
              </label>
              <input
                type="text"
                value={formData.higherEducationUniversityCountry}
                onChange={(e) => handleChange('higherEducationUniversityCountry', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. SANTÉ ET PRÉFÉRENCES */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">⚕️ Santé et préférences</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Souffrez-vous d'une allergie particulière ?
            </label>
            <input
              type="text"
              value={formData.allergies}
              onChange={(e) => handleChange('allergies', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="RAS si aucune"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Préférence pour les activités sportives
            </label>
            <select
              value={formData.sportsPreference}
              onChange={(e) => handleChange('sportsPreference', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Sélectionner</option>
              {SPORTS.map(sport => (
                <option key={sport} value={sport}>{sport}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 6. PROGRAMME DÉSIRÉ */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">🎯 Programme désiré</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Programme <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.desiredProgram}
            onChange={(e) => handleChange('desiredProgram', e.target.value)}
            disabled={loadingCursus}
            className={`w-full px-4 py-2 border rounded-lg ${errors.desiredProgram ? 'border-red-500' : 'border-gray-300'} ${loadingCursus ? 'opacity-50' : ''}`}
          >
            <option value="">{loadingCursus ? 'Chargement...' : 'Sélectionner un programme'}</option>
            {availableCursus.map((cursus) => (
              <option key={cursus._id} value={cursus.name}>
                {cursus.name} {cursus.duration ? `(${cursus.duration})` : ''}
              </option>
            ))}
          </select>
          {errors.desiredProgram && <p className="text-red-500 text-xs mt-1">{errors.desiredProgram}</p>}
        </div>
      </div>

      {/* 7. RÉFÉRENT FINANCIER */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-2">💳 Référent financier</h3>
        <p className="text-sm text-gray-500 mb-4">
          Optionnel - Remplissez cette section si quelqu'un d'autre finance vos études
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prénom
            </label>
            <input
              type="text"
              value={formData.financialGuardianFirstName}
              onChange={(e) => handleChange('financialGuardianFirstName', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.financialGuardianFirstName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.financialGuardianFirstName && <p className="text-red-500 text-xs mt-1">{errors.financialGuardianFirstName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom
            </label>
            <input
              type="text"
              value={formData.financialGuardianLastName}
              onChange={(e) => handleChange('financialGuardianLastName', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.financialGuardianLastName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.financialGuardianLastName && <p className="text-red-500 text-xs mt-1">{errors.financialGuardianLastName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Relation avec l'étudiant(e)
            </label>
            <input
              type="text"
              value={formData.financialGuardianRelationship}
              onChange={(e) => handleChange('financialGuardianRelationship', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.financialGuardianRelationship ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="Ex: Père, Mère, Tuteur..."
            />
            {errors.financialGuardianRelationship && <p className="text-red-500 text-xs mt-1">{errors.financialGuardianRelationship}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emploi/Fonction
            </label>
            <input
              type="text"
              value={formData.financialGuardianOccupation}
              onChange={(e) => handleChange('financialGuardianOccupation', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.financialGuardianOccupation ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.financialGuardianOccupation && <p className="text-red-500 text-xs mt-1">{errors.financialGuardianOccupation}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone
            </label>
            <input
              type="tel"
              value={formData.financialGuardianPhone}
              onChange={(e) => handleChange('financialGuardianPhone', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.financialGuardianPhone ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="+225 XX XX XX XX XX"
            />
            {errors.financialGuardianPhone && <p className="text-red-500 text-xs mt-1">{errors.financialGuardianPhone}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.financialGuardianEmail}
              onChange={(e) => handleChange('financialGuardianEmail', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.financialGuardianEmail ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.financialGuardianEmail && <p className="text-red-500 text-xs mt-1">{errors.financialGuardianEmail}</p>}
          </div>
        </div>
      </div>

      {/* 8. RÉFÉRENT PÉDAGOGIQUE (seulement si mineur) */}
      {!isMajor && (
        <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
          <h3 className="font-bold text-lg text-gray-900 mb-2">📚 Référent pédagogique</h3>
          <p className="text-sm text-gray-500 mb-4">
            Obligatoire pour les mineurs (moins de 18 ans)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prénom <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.legalGuardianFirstName}
              onChange={(e) => handleChange('legalGuardianFirstName', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.legalGuardianFirstName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.legalGuardianFirstName && <p className="text-red-500 text-xs mt-1">{errors.legalGuardianFirstName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.legalGuardianLastName}
              onChange={(e) => handleChange('legalGuardianLastName', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.legalGuardianLastName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.legalGuardianLastName && <p className="text-red-500 text-xs mt-1">{errors.legalGuardianLastName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Relation avec l'étudiant(e) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.legalGuardianRelationship}
              onChange={(e) => handleChange('legalGuardianRelationship', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.legalGuardianRelationship ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="Ex: Père, Mère, Tuteur..."
            />
            {errors.legalGuardianRelationship && <p className="text-red-500 text-xs mt-1">{errors.legalGuardianRelationship}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emploi/Fonction <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.legalGuardianOccupation}
              onChange={(e) => handleChange('legalGuardianOccupation', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.legalGuardianOccupation ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.legalGuardianOccupation && <p className="text-red-500 text-xs mt-1">{errors.legalGuardianOccupation}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.legalGuardianPhone}
              onChange={(e) => handleChange('legalGuardianPhone', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.legalGuardianPhone ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="+225 XX XX XX XX XX"
            />
            {errors.legalGuardianPhone && <p className="text-red-500 text-xs mt-1">{errors.legalGuardianPhone}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={formData.legalGuardianEmail}
              onChange={(e) => handleChange('legalGuardianEmail', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg ${errors.legalGuardianEmail ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.legalGuardianEmail && <p className="text-red-500 text-xs mt-1">{errors.legalGuardianEmail}</p>}
          </div>
        </div>
      </div>
      )}

      {isMajor && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
          <p className="text-blue-900 text-sm">
            ✓ Vous êtes majeur(e), aucun référent pédagogique n'est requis.
          </p>
        </div>
      )}

      {/* SUBMIT */}
      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-violet-700 transition-all shadow-lg disabled:opacity-50"
        >
          <Save size={20} />
          {submitting ? 'Enregistrement...' : 'Enregistrer et continuer'}
        </button>
      </div>
    </form>
  );
}
