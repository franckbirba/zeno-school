/**
 * Seed: Create default surveys for student portals.
 *
 * Surveys:
 *   1. Satisfaction Piscine — anonymous, after first month
 *   2. Equipe Pedagogique — anonymous, mid-semester
 *   3. Difficultes & Accompagnement — anonymous, monthly
 *   4. Vie Campus & Ambiance — anonymous, quarterly
 *
 * Run:  node server/src/seeds/seedSurveys.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import Form from '../models/Form.js';

function opt(label, value) {
  return { label, value: value || label.toLowerCase().replace(/[\s'éèêëàâäùûüîïôö]+/g, '_').replace(/[^a-z0-9_]/g, ''), isCorrect: false };
}

const SURVEYS = [
  // ═══════════════════════════════════════════════════════════════
  // 1. PISCINE SATISFACTION
  // ═══════════════════════════════════════════════════════════════
  {
    title: 'Retour sur la Piscine',
    description: 'Partagez votre experience de la piscine (bootcamp intensif). Vos reponses sont anonymes et nous aident a ameliorer le programme.',
    mode: 'survey',
    context: 'satisfaction',
    targetRole: 'student',
    displayMode: 'typeform',
    status: 'published',
    active: true,
    order: 1,
    submitButtonText: 'Envoyer mon retour',
    successMessage: 'Merci pour votre retour ! Vos reponses nous aideront a ameliorer la prochaine piscine.',
    survey: {
      triggerType: 'after_days',
      triggerDelay: 30,
      frequencyCap: 'once',
      displayType: 'slide_in',
      allowAnonymous: true,
    },
    pages: [
      {
        pageId: 'piscine_general',
        title: 'Experience generale',
        description: '',
        fields: [
          {
            fieldId: 'piscine_rating',
            type: 'rating',
            label: 'Comment evaluez-vous la piscine dans son ensemble ?',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'piscine_difficulty',
            type: 'scale',
            label: 'Quel niveau de difficulte avez-vous ressenti ?',
            scaleMin: 1, scaleMax: 5,
            scaleMinLabel: 'Trop facile',
            scaleMaxLabel: 'Trop difficile',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'piscine_duration',
            type: 'radio',
            label: 'La duree de la piscine etait :',
            options: [
              opt('Trop courte', 'trop_courte'),
              opt('Adequate', 'adequate'),
              opt('Trop longue', 'trop_longue'),
            ],
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'piscine_prepared',
            type: 'radio',
            label: 'Vous sentez-vous mieux prepare(e) apres la piscine ?',
            options: [
              opt('Oui, beaucoup', 'oui_beaucoup'),
              opt('Oui, un peu', 'oui_un_peu'),
              opt('Pas vraiment', 'pas_vraiment'),
              opt('Non', 'non'),
            ],
            validation: { required: true },
            width: 'full',
          },
        ],
      },
      {
        pageId: 'piscine_details',
        title: 'Points specifiques',
        description: '',
        fields: [
          {
            fieldId: 'piscine_best',
            type: 'checkbox',
            label: 'Qu\'est-ce qui vous a le plus plu ? (plusieurs choix possibles)',
            options: [
              opt('Le travail en equipe', 'travail_equipe'),
              opt('Les projets pratiques', 'projets_pratiques'),
              opt('L\'ambiance et l\'entraide', 'ambiance'),
              opt('Apprendre par soi-meme', 'auto_apprentissage'),
              opt('Les challenges quotidiens', 'challenges'),
              opt('La pression positive', 'pression_positive'),
            ],
            width: 'full',
          },
          {
            fieldId: 'piscine_worst',
            type: 'checkbox',
            label: 'Qu\'est-ce qui a ete le plus difficile ?',
            options: [
              opt('Le rythme intense', 'rythme'),
              opt('Le manque de cours magistraux', 'manque_cours'),
              opt('La gestion du stress', 'stress'),
              opt('Les horaires', 'horaires'),
              opt('Le travail en groupe', 'travail_groupe'),
              opt('Le manque de sommeil', 'sommeil'),
            ],
            width: 'full',
          },
          {
            fieldId: 'piscine_suggestion',
            type: 'textarea',
            label: 'Un conseil pour ameliorer la prochaine piscine ?',
            placeholder: 'Partagez vos idees...',
            width: 'full',
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // 2. EQUIPE PEDAGOGIQUE
  // ═══════════════════════════════════════════════════════════════
  {
    title: 'Evaluation de l\'equipe pedagogique',
    description: 'Donnez votre avis sur l\'accompagnement pedagogique. Enquete 100% anonyme.',
    mode: 'survey',
    context: 'satisfaction',
    targetRole: 'student',
    displayMode: 'typeform',
    status: 'published',
    active: true,
    order: 2,
    submitButtonText: 'Envoyer',
    successMessage: 'Merci ! Vos retours sont precieux pour ameliorer l\'accompagnement.',
    survey: {
      triggerType: 'after_days',
      triggerDelay: 60,
      frequencyCap: 'once',
      displayType: 'slide_in',
      allowAnonymous: true,
    },
    pages: [
      {
        pageId: 'pedago_eval',
        title: 'Accompagnement',
        description: '',
        fields: [
          {
            fieldId: 'pedago_availability',
            type: 'rating',
            label: 'Disponibilite de l\'equipe pedagogique',
            helpText: 'Sont-ils facilement joignables quand vous avez besoin d\'aide ?',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'pedago_clarity',
            type: 'rating',
            label: 'Clarte des explications',
            helpText: 'Comprend-on facilement leurs retours et explications ?',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'pedago_support',
            type: 'rating',
            label: 'Qualite de l\'accompagnement individuel',
            helpText: 'Suivi personnalise, bienveillance, ecoute.',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'pedago_feedback',
            type: 'rating',
            label: 'Qualite des feedbacks sur vos projets',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'pedago_nps',
            type: 'scale',
            label: 'Recommanderiez-vous l\'equipe pedago a un ami ?',
            scaleMin: 0, scaleMax: 10,
            scaleMinLabel: 'Pas du tout',
            scaleMaxLabel: 'Absolument',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'pedago_improve',
            type: 'textarea',
            label: 'Que pourrait faire l\'equipe pour mieux vous accompagner ?',
            placeholder: 'Vos suggestions...',
            width: 'full',
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // 3. DIFFICULTES & ACCOMPAGNEMENT
  // ═══════════════════════════════════════════════════════════════
  {
    title: 'Difficultes et accompagnement',
    description: 'Aidez-nous a identifier les matieres et competences ou vous avez besoin de plus de soutien. Anonyme.',
    mode: 'survey',
    context: 'feedback',
    targetRole: 'student',
    displayMode: 'classic',
    status: 'published',
    active: true,
    order: 3,
    submitButtonText: 'Envoyer',
    successMessage: 'Merci ! Nous utiliserons vos retours pour adapter le programme.',
    survey: {
      triggerType: 'after_days',
      triggerDelay: 45,
      frequencyCap: 'monthly',
      displayType: 'slide_in',
      allowAnonymous: true,
    },
    pages: [
      {
        pageId: 'difficulty_areas',
        title: 'Matieres difficiles',
        description: '',
        fields: [
          {
            fieldId: 'hardest_subjects',
            type: 'checkbox',
            label: 'Quelles matieres trouvez-vous les plus difficiles ?',
            options: [
              opt('Programmation C', 'c'),
              opt('Algorithmique', 'algo'),
              opt('Mathematiques', 'maths'),
              opt('Reseaux & Systemes', 'reseaux'),
              opt('Base de donnees', 'bdd'),
              opt('Web (HTML/CSS/JS)', 'web'),
              opt('DevOps / Linux', 'devops'),
              opt('Securite informatique', 'securite'),
              opt('Gestion de projet', 'gestion_projet'),
              opt('Anglais', 'anglais'),
              opt('Communication / Soft skills', 'soft_skills'),
            ],
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'difficulty_reason',
            type: 'checkbox',
            label: 'Pourquoi ces matieres sont-elles difficiles pour vous ?',
            options: [
              opt('Manque de bases / prerequis', 'manque_bases'),
              opt('Le rythme est trop rapide', 'rythme'),
              opt('Pas assez d\'exercices pratiques', 'manque_pratique'),
              opt('Les supports ne sont pas clairs', 'supports'),
              opt('Pas assez d\'aide disponible', 'manque_aide'),
              opt('Je ne vois pas l\'utilite', 'utilite'),
            ],
            width: 'full',
          },
          {
            fieldId: 'help_needed',
            type: 'checkbox',
            label: 'Quel type d\'aide vous serait le plus utile ?',
            options: [
              opt('Tutorat entre pairs (un etudiant avance m\'aide)', 'tutorat'),
              opt('Sessions de rattrapage avec un prof', 'rattrapage'),
              opt('Plus de ressources en ligne (videos, tutoriels)', 'ressources'),
              opt('Exercices supplementaires corriges', 'exercices'),
              opt('Un mentor dedie', 'mentor'),
              opt('Groupes de travail organises', 'groupes'),
            ],
            width: 'full',
          },
          {
            fieldId: 'workload',
            type: 'scale',
            label: 'Comment evaluez-vous votre charge de travail actuelle ?',
            scaleMin: 1, scaleMax: 5,
            scaleMinLabel: 'Tres legere',
            scaleMaxLabel: 'Insoutenable',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'wellbeing',
            type: 'scale',
            label: 'Comment va votre moral / bien-etre general ?',
            scaleMin: 1, scaleMax: 5,
            scaleMinLabel: 'Tres mal',
            scaleMaxLabel: 'Tres bien',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'difficulty_comment',
            type: 'textarea',
            label: 'Autre chose a nous dire ?',
            placeholder: 'N\'hesitez pas, c\'est anonyme...',
            width: 'full',
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // 4. VIE CAMPUS & AMBIANCE
  // ═══════════════════════════════════════════════════════════════
  {
    title: 'Vie campus et ambiance',
    description: 'Comment trouvez-vous la vie sur le campus ? Anonyme et confidentiel.',
    mode: 'survey',
    context: 'campus_life',
    targetRole: 'student',
    displayMode: 'typeform',
    status: 'published',
    active: true,
    order: 4,
    submitButtonText: 'Envoyer',
    successMessage: 'Merci pour votre contribution ! Nous lisons chaque retour.',
    survey: {
      triggerType: 'after_days',
      triggerDelay: 90,
      frequencyCap: 'once',
      displayType: 'popup',
      allowAnonymous: true,
    },
    pages: [
      {
        pageId: 'campus_life',
        title: 'Votre quotidien',
        description: '',
        fields: [
          {
            fieldId: 'campus_rating',
            type: 'rating',
            label: 'Note globale pour la vie sur le campus',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'campus_best',
            type: 'checkbox',
            label: 'Ce que vous appreciez le plus sur le campus',
            options: [
              opt('L\'ambiance entre etudiants', 'ambiance'),
              opt('Les locaux et equipements', 'locaux'),
              opt('Les evenements (hackathons, JPO, soirees)', 'evenements'),
              opt('La connexion internet', 'internet'),
              opt('L\'espace de travail', 'espace_travail'),
              opt('La restauration / snacks', 'restauration'),
              opt('La localisation', 'localisation'),
            ],
            width: 'full',
          },
          {
            fieldId: 'campus_missing',
            type: 'checkbox',
            label: 'Ce qui manque sur le campus',
            options: [
              opt('Une cafeteria / cantine', 'cafeteria'),
              opt('Des espaces de detente', 'detente'),
              opt('Plus de salles de reunion', 'salles'),
              opt('Un espace sport / gym', 'sport'),
              opt('Des casiers / rangements', 'casiers'),
              opt('Des imprimantes / scanners', 'imprimantes'),
              opt('Un parking', 'parking'),
              opt('Plus d\'evenements sociaux', 'evenements'),
            ],
            width: 'full',
          },
          {
            fieldId: 'campus_safety',
            type: 'scale',
            label: 'Vous sentez-vous en securite sur le campus ?',
            scaleMin: 1, scaleMax: 5,
            scaleMinLabel: 'Pas du tout',
            scaleMaxLabel: 'Tout a fait',
            validation: { required: true },
            width: 'full',
          },
          {
            fieldId: 'campus_suggestion',
            type: 'textarea',
            label: 'Une idee pour ameliorer la vie sur le campus ?',
            placeholder: 'Soyez creatif...',
            width: 'full',
          },
        ],
      },
    ],
  },
];

async function seed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';
  console.log(`Connecting to ${mongoUri}...`);
  await mongoose.connect(mongoUri);
  console.log('Connected.');

  let created = 0, skipped = 0;

  for (const surveyData of SURVEYS) {
    const existing = await Form.findOne({ title: surveyData.title, mode: 'survey' });
    if (existing) {
      console.log(`  Skipped (exists): "${surveyData.title}" (${existing._id})`);
      skipped++;
      continue;
    }

    const form = new Form(surveyData);
    await form.save();
    const fieldCount = form.pages.reduce((c, p) => c + p.fields.length, 0);
    console.log(`  Created: "${form.title}" (${form._id}) — ${form.pages.length} page(s), ${fieldCount} field(s)`);
    created++;
  }

  await mongoose.disconnect();
  console.log(`\nDone. Created: ${created}, Skipped: ${skipped}`);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
