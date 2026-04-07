/**
 * Seed: Create the default admission form in the Form Builder system.
 *
 * Mirrors the hard-coded AdmissionForm fields exactly:
 *   Step 1 — Identite (personal info)
 *   Step 2 — Scolarite (academic background)
 *   Step 3 — Projet (desired program)
 *   Step 4 — Referents (guardians)
 *
 * Run:  node --experimental-modules server/src/seeds/seedAdmissionForm.js
 * Or:   node server/src/seeds/seedAdmissionForm.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import Form from '../models/Form.js';

const WEST_AFRICAN_COUNTRIES = [
  'Benin', 'Burkina Faso', 'Cap-Vert', "Cote d'Ivoire", 'Gambie', 'Ghana',
  'Guinee', 'Guinee-Bissau', 'Liberia', 'Mali', 'Mauritanie', 'Niger',
  'Nigeria', 'Senegal', 'Sierra Leone', 'Togo',
];

const SPORTS = [
  'Football', 'Basket-ball', 'Volleyball', 'Tennis', 'Natation',
  'Boxe', 'Sport en salle', 'Athletisme', 'Autres',
];

function opt(label) {
  return { label, value: label.toLowerCase().replace(/[\s']+/g, '_').replace(/[^a-z0-9_]/g, ''), isCorrect: false };
}
function opts(arr) {
  return arr.map(opt);
}

const ADMISSION_FORM = {
  title: 'Formulaire de preinscription',
  description: 'Remplissez ce formulaire avec vos informations personnelles, academiques et professionnelles pour postuler a Epitech Africa.',
  mode: 'form',
  context: 'admission',
  targetRole: 'candidate',
  displayMode: 'classic',
  status: 'published',
  active: true,
  order: 1,
  required: true,
  submitButtonText: 'Soumettre ma candidature',
  successMessage: 'Votre formulaire de preinscription a ete soumis avec succes ! Vous pouvez maintenant passer aux etapes suivantes.',

  pages: [
    // ===== STEP 1: IDENTITE =====
    {
      pageId: 'identite',
      title: 'Identite',
      description: 'Informations personnelles',
      fields: [
        {
          fieldId: 'lastName',
          type: 'text',
          label: 'Nom de famille',
          placeholder: 'Votre nom de famille',
          validation: { required: true, minLength: 2 },
          width: 'half',
        },
        {
          fieldId: 'firstName',
          type: 'text',
          label: 'Prenom(s)',
          placeholder: 'Votre prenom',
          validation: { required: true, minLength: 2 },
          width: 'half',
        },
        {
          fieldId: 'preferredName',
          type: 'text',
          label: 'Nom prefere / Surnom',
          placeholder: 'Comment souhaitez-vous etre appele(e) ?',
          width: 'half',
        },
        {
          fieldId: 'dateOfBirth',
          type: 'date',
          label: 'Date de naissance',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'birthPlace',
          type: 'text',
          label: 'Lieu de naissance',
          placeholder: 'Ville de naissance',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'nationality',
          type: 'select',
          label: 'Nationalite',
          validation: { required: true },
          options: opts(WEST_AFRICAN_COUNTRIES),
          width: 'half',
        },
        {
          fieldId: 'gender',
          type: 'radio',
          label: 'Genre',
          validation: { required: true },
          options: [
            { label: 'Masculin', value: 'male', isCorrect: false },
            { label: 'Feminin', value: 'female', isCorrect: false },
            { label: 'Autre', value: 'other', isCorrect: false },
          ],
          width: 'half',
        },
        {
          fieldId: 'age',
          type: 'number',
          label: 'Age',
          placeholder: 'Votre age',
          validation: { required: true, min: 15, max: 50 },
          width: 'half',
        },
        // Section: Coordonnees
        {
          fieldId: 'section_coords',
          type: 'section_header',
          label: 'Coordonnees',
        },
        {
          fieldId: 'address',
          type: 'text',
          label: 'Adresse',
          placeholder: 'Adresse complete',
          validation: { required: true },
          width: 'full',
        },
        {
          fieldId: 'city',
          type: 'text',
          label: 'Ville',
          placeholder: 'Ville de residence',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'country',
          type: 'select',
          label: 'Pays',
          validation: { required: true },
          options: opts(WEST_AFRICAN_COUNTRIES),
          width: 'half',
        },
        {
          fieldId: 'phone',
          type: 'phone',
          label: 'Telephone',
          placeholder: '+225 XX XX XX XX XX',
          validation: { required: true },
          width: 'half',
        },
      ],
    },

    // ===== STEP 2: SCOLARITE =====
    {
      pageId: 'scolarite',
      title: 'Scolarite',
      description: 'Parcours academique',
      fields: [
        // Baccalaureat
        {
          fieldId: 'section_bac',
          type: 'section_header',
          label: 'Baccalaureat',
        },
        {
          fieldId: 'bacType',
          type: 'select',
          label: 'Type de diplome',
          validation: { required: true },
          options: opts(['Bac', 'BTS', 'Licence', 'Master', 'Autre']),
          width: 'half',
        },
        {
          fieldId: 'bacSeries',
          type: 'text',
          label: 'Serie / Filiere',
          placeholder: 'Ex: Serie C, D, A...',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'bacSpecialty',
          type: 'text',
          label: 'Specialite',
          placeholder: 'Specialite du diplome',
          width: 'half',
        },
        {
          fieldId: 'bacNumber',
          type: 'text',
          label: 'Numero du diplome',
          placeholder: 'Numero ou matricule',
          width: 'half',
        },
        {
          fieldId: 'bacYear',
          type: 'text',
          label: "Annee d'obtention",
          placeholder: 'Ex: 2024',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'bacNationality',
          type: 'select',
          label: 'Pays du diplome',
          options: opts(WEST_AFRICAN_COUNTRIES),
          width: 'half',
        },
        {
          fieldId: 'bacHighSchoolName',
          type: 'text',
          label: 'Nom du lycee',
          placeholder: 'Nom de votre etablissement',
          width: 'full',
        },
        {
          fieldId: 'bacHighSchoolCity',
          type: 'text',
          label: 'Ville du lycee',
          placeholder: 'Ville',
          width: 'half',
        },
        {
          fieldId: 'bacHighSchoolCountry',
          type: 'select',
          label: 'Pays du lycee',
          options: opts(WEST_AFRICAN_COUNTRIES),
          width: 'half',
        },
        // Etudes superieures
        {
          fieldId: 'section_higher',
          type: 'section_header',
          label: 'Etudes superieures',
        },
        {
          fieldId: 'hasHigherEducation',
          type: 'radio',
          label: "Avez-vous fait des etudes superieures ?",
          options: [
            { label: 'Oui', value: 'Oui', isCorrect: false },
            { label: 'Non', value: 'Non', isCorrect: false },
          ],
          width: 'full',
        },
        {
          fieldId: 'higherEducationProgram',
          type: 'text',
          label: 'Programme / Filiere',
          placeholder: 'Ex: Informatique, Gestion...',
          width: 'half',
          conditions: [{ fieldId: 'hasHigherEducation', operator: 'equals', value: 'Oui' }],
        },
        {
          fieldId: 'higherEducationDiploma',
          type: 'text',
          label: 'Diplome obtenu ou en cours',
          placeholder: 'Ex: Licence 2, BTS...',
          width: 'half',
          conditions: [{ fieldId: 'hasHigherEducation', operator: 'equals', value: 'Oui' }],
        },
        {
          fieldId: 'higherEducationUniversityName',
          type: 'text',
          label: "Nom de l'universite",
          placeholder: "Nom de l'etablissement",
          width: 'full',
          conditions: [{ fieldId: 'hasHigherEducation', operator: 'equals', value: 'Oui' }],
        },
        {
          fieldId: 'higherEducationUniversityCity',
          type: 'text',
          label: 'Ville',
          placeholder: 'Ville',
          width: 'half',
          conditions: [{ fieldId: 'hasHigherEducation', operator: 'equals', value: 'Oui' }],
        },
        {
          fieldId: 'higherEducationUniversityCountry',
          type: 'select',
          label: 'Pays',
          options: opts(WEST_AFRICAN_COUNTRIES),
          width: 'half',
          conditions: [{ fieldId: 'hasHigherEducation', operator: 'equals', value: 'Oui' }],
        },
        // Sante
        {
          fieldId: 'section_health',
          type: 'section_header',
          label: 'Sante et preferences',
        },
        {
          fieldId: 'allergies',
          type: 'textarea',
          label: 'Allergies ou conditions medicales',
          placeholder: 'Mentionnez toute allergie ou condition medicale importante (ou laissez vide)',
          width: 'full',
        },
        {
          fieldId: 'sportsPreference',
          type: 'select',
          label: 'Sport prefere',
          options: opts(SPORTS),
          width: 'half',
        },
      ],
    },

    // ===== STEP 3: PROJET =====
    {
      pageId: 'projet',
      title: 'Projet',
      description: 'Programme souhaite',
      fields: [
        {
          fieldId: 'desiredProgram',
          type: 'select',
          label: 'Programme souhaite',
          helpText: 'Selectionnez le programme auquel vous souhaitez postuler. Les programmes disponibles sont charges depuis la base de donnees.',
          validation: { required: true },
          options: [], // Will be populated dynamically from cursus
          width: 'full',
        },
      ],
    },

    // ===== STEP 4: REFERENTS =====
    {
      pageId: 'referents',
      title: 'Referents',
      description: 'Contacts responsables',
      fields: [
        {
          fieldId: 'section_financial',
          type: 'section_header',
          label: 'Referent financier',
        },
        {
          fieldId: 'financialGuardianLastName',
          type: 'text',
          label: 'Nom',
          placeholder: 'Nom du referent financier',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'financialGuardianFirstName',
          type: 'text',
          label: 'Prenom',
          placeholder: 'Prenom du referent financier',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'financialGuardianRelationship',
          type: 'select',
          label: 'Lien de parente',
          validation: { required: true },
          options: opts(['Pere', 'Mere', 'Tuteur', 'Oncle', 'Tante', 'Frere', 'Soeur', 'Autre']),
          width: 'half',
        },
        {
          fieldId: 'financialGuardianOccupation',
          type: 'text',
          label: 'Profession',
          placeholder: 'Profession du referent',
          width: 'half',
        },
        {
          fieldId: 'financialGuardianPhone',
          type: 'phone',
          label: 'Telephone',
          placeholder: '+225 XX XX XX XX XX',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'financialGuardianEmail',
          type: 'email',
          label: 'Email',
          placeholder: 'email@exemple.com',
          validation: { required: true },
          width: 'half',
        },
        // Legal guardian
        {
          fieldId: 'section_legal',
          type: 'section_header',
          label: 'Referent pedagogique / legal',
        },
        {
          fieldId: 'legalGuardianLastName',
          type: 'text',
          label: 'Nom',
          placeholder: 'Nom du referent legal',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'legalGuardianFirstName',
          type: 'text',
          label: 'Prenom',
          placeholder: 'Prenom du referent legal',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'legalGuardianRelationship',
          type: 'select',
          label: 'Lien de parente',
          validation: { required: true },
          options: opts(['Pere', 'Mere', 'Tuteur', 'Oncle', 'Tante', 'Frere', 'Soeur', 'Autre']),
          width: 'half',
        },
        {
          fieldId: 'legalGuardianOccupation',
          type: 'text',
          label: 'Profession',
          placeholder: 'Profession du referent',
          width: 'half',
        },
        {
          fieldId: 'legalGuardianPhone',
          type: 'phone',
          label: 'Telephone',
          placeholder: '+225 XX XX XX XX XX',
          validation: { required: true },
          width: 'half',
        },
        {
          fieldId: 'legalGuardianEmail',
          type: 'email',
          label: 'Email',
          placeholder: 'email@exemple.com',
          validation: { required: true },
          width: 'half',
        },
      ],
    },
  ],
};

async function seed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';
  console.log(`Connecting to ${mongoUri}...`);
  await mongoose.connect(mongoUri);
  console.log('Connected.');

  // Check if admission form already exists
  const existing = await Form.findOne({ context: 'admission', targetRole: 'candidate', mode: 'form' });

  if (existing) {
    console.log(`Admission form already exists: "${existing.title}" (${existing._id})`);
    console.log('Updating with latest field definitions...');
    existing.set(ADMISSION_FORM);
    await existing.save();
    console.log(`Updated: ${existing._id}`);
  } else {
    const form = new Form(ADMISSION_FORM);
    await form.save();
    console.log(`Created admission form: ${form._id}`);
    console.log(`Title: ${form.title}`);
    console.log(`Pages: ${form.pages.length}`);
    console.log(`Fields: ${form.pages.reduce((c, p) => c + p.fields.length, 0)}`);
  }

  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
