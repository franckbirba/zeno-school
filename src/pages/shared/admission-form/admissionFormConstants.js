// Admission form wizard step configuration and option constants

export const FORM_STEPS = [
  { label: 'Identite', description: 'Informations personnelles' },
  { label: 'Scolarite', description: 'Parcours academique' },
  { label: 'Projet', description: 'Programme souhaite' },
  { label: 'Referents', description: 'Contacts responsables' },
];

export const WEST_AFRICAN_COUNTRIES = [
  'Benin', 'Burkina Faso', 'Cap-Vert', 'Cote d\'Ivoire', 'Gambie', 'Ghana',
  'Guinee', 'Guinee-Bissau', 'Liberia', 'Mali', 'Mauritanie', 'Niger',
  'Nigeria', 'Senegal', 'Sierra Leone', 'Togo'
];

export const SPORTS = [
  'Football', 'Basket-ball', 'Volleyball', 'Tennis', 'Natation',
  'Boxe', 'Sport en salle', 'Athletisme', 'Autres'
];

// Initial form data with all fields defaulted
export const INITIAL_FORM_DATA = {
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
};
