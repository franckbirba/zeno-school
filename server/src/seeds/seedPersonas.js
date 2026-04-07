/**
 * Seed: Create default personas with engagement sequences.
 *
 * Run:  node server/src/seeds/seedPersonas.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import Persona from '../models/Persona.js';

const PERSONAS = [
  {
    name: 'Etudiant',
    description: 'Lyceen ou etudiant en reorientation, 17-24 ans',
    icon: 'GraduationCap',
    color: 'primary',
    personaField: 'student',
    targetRole: 'candidate',
    channels: ['Instagram', 'TikTok', 'Google', 'Salons', 'Parcoursup', 'JPO'],
    painPoints: [
      'Manque de visibilite sur les debouches',
      'Cout de la formation percu comme eleve',
      'Pedagogie traditionnelle jugee ennuyeuse',
      'Hesitation entre plusieurs ecoles',
    ],
    triggers: [
      'Temoignage video d\'un ancien etudiant',
      'Classement / ranking ecole',
      'Demo projet ou hackathon',
      'Garantie de stage en entreprise',
    ],
    sequences: [
      { day: 'J+0', delayDays: 0, action: 'Email de bienvenue', actionType: 'send_email', automatable: true },
      { day: 'J+3', delayDays: 3, action: 'Video temoignage etudiant', actionType: 'send_email', automatable: true },
      { day: 'J+7', delayDays: 4, action: 'Invitation JPO', actionType: 'send_email', automatable: true },
      { day: 'J+14', delayDays: 7, action: 'SMS relance', actionType: 'send_sms', automatable: true },
      { day: 'J+21', delayDays: 7, action: 'Appel telephonique', actionType: 'schedule_meeting', automatable: false, notes: 'Appel manuel par un conseiller' },
    ],
  },
  {
    name: 'Parent',
    description: 'Parent d\'un candidat, decideur financier',
    icon: 'Users',
    color: 'emerald',
    personaField: 'parent',
    targetRole: 'parent',
    channels: ['Email', 'Google', 'JPO', 'LinkedIn', 'Bouche a oreille'],
    painPoints: [
      'Securite du campus et encadrement',
      'ROI de l\'investissement formation',
      'Reconnaissance du diplome',
    ],
    triggers: [
      'Statistiques d\'emploi post-diplome',
      'Temoignage d\'un parent alumni',
    ],
    sequences: [
      { day: 'J+0', delayDays: 0, action: 'Envoi brochure PDF', actionType: 'send_document', automatable: true },
      { day: 'J+5', delayDays: 5, action: 'Email stats emploi', actionType: 'send_email', automatable: true },
      { day: 'J+15', delayDays: 10, action: 'Invitation JPO', actionType: 'send_email', automatable: true },
      { day: 'J+20', delayDays: 5, action: 'Temoignage parent alumni', actionType: 'send_email', automatable: true },
      { day: 'J+30', delayDays: 10, action: 'Appel conseiller dedie', actionType: 'schedule_meeting', automatable: false, notes: 'Appel manuel' },
    ],
  },
  {
    name: 'Entreprise B2B',
    description: 'DRH, responsable recrutement, CTO',
    icon: 'Building2',
    color: 'violet',
    personaField: 'b2b',
    targetRole: 'b2b',
    channels: ['LinkedIn', 'Webinaires', 'Salons RH', 'Email B2B', 'Site carrieres'],
    painPoints: [
      'Penurie de talents tech',
      'Cout du recrutement externe',
      'Adequation des competences',
    ],
    triggers: [
      'Case study entreprise partenaire',
      'Presentation ROI recrutement',
      'Webinaire sectoriel',
      'Rapport competences secteur',
    ],
    sequences: [
      { day: 'J+0', delayDays: 0, action: 'Envoi case study', actionType: 'send_email', automatable: true },
      { day: 'J+7', delayDays: 7, action: 'InMail LinkedIn personnalise', actionType: 'send_email', automatable: true, notes: 'Via LinkedIn Sales Navigator' },
      { day: 'J+14', delayDays: 7, action: 'Invitation webinaire', actionType: 'send_email', automatable: true },
      { day: 'J+30', delayDays: 16, action: 'Appel commercial', actionType: 'schedule_meeting', automatable: false },
      { day: 'J+45', delayDays: 15, action: 'Relance + case study complementaire', actionType: 'send_email', automatable: true },
    ],
  },
  {
    name: 'Partenaire',
    description: 'Universite, institution, ONG, organisme public',
    icon: 'Handshake',
    color: 'amber',
    personaField: 'partner',
    targetRole: 'partner',
    channels: ['LinkedIn', 'Email', 'Events networking', 'Site carrieres'],
    painPoints: [
      'Alignement des objectifs pedagogiques',
      'Visibilite reciproque',
      'Complexite administrative',
    ],
    triggers: [
      'Invitation evenement co-brande',
      'Proposition de co-diplomation',
      'Programme de mobilite etudiante',
    ],
    sequences: [
      { day: 'J+0', delayDays: 0, action: 'Email de presentation', actionType: 'send_email', automatable: true },
      { day: 'J+14', delayDays: 14, action: 'Invitation evenement', actionType: 'send_email', automatable: true },
      { day: 'J+30', delayDays: 16, action: 'Presentation programme conjoint', actionType: 'send_document', automatable: true },
      { day: 'J+60', delayDays: 30, action: 'Negociation convention', actionType: 'schedule_meeting', automatable: false, notes: 'Reunion en personne' },
    ],
  },
];

async function seed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';
  console.log(`Connecting to ${mongoUri}...`);
  await mongoose.connect(mongoUri);
  console.log('Connected.');

  for (const personaData of PERSONAS) {
    const existing = await Persona.findOne({ personaField: personaData.personaField });

    if (existing) {
      console.log(`Updating persona "${personaData.name}" (personaField: ${personaData.personaField})...`);
      existing.set(personaData);
      await existing.save();
      console.log(`  Updated: ${existing._id}`);
    } else {
      const persona = new Persona(personaData);
      await persona.save();
      console.log(`Created persona "${persona.name}" (${persona._id})`);
    }
  }

  console.log(`\nSeeded ${PERSONAS.length} personas.`);
  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
