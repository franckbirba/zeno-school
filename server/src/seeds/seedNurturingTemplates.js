/* global process */
/**
 * Seed: Create default nurturing automation templates.
 *
 * These are shipped as draft — staff activates them per campaign.
 *
 * Run:  node server/src/seeds/seedNurturingTemplates.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import Automation from '../models/Automation.js';

const TEMPLATES = [
  // ── 1. Welcome Sequence (New Lead) ──────────────────────────────
  {
    name: '[Template] Séquence Bienvenue — Nouveau Lead',
    description: 'Envoi automatique après capture d\'un lead. Email de bienvenue + relances J+3 et J+7 si pas de formulaire complété.',
    status: 'draft',
    trigger: {
      type: 'status_change',
      config: { toStatus: 'lead' },
    },
    entityType: 'candidate',
    tags: ['template', 'nurturing', 'welcome'],
    actions: [
      {
        type: 'send_email',
        name: 'Email bienvenue',
        order: 0,
        delay: 0,
        config: {
          subject: 'Bienvenue {firstName} ! Votre parcours commence ici',
          templateId: 'welcome_lead',
        },
      },
      {
        type: 'add_tag',
        name: 'Tag nurturing',
        order: 1,
        delay: 0,
        config: { tag: 'nurturing_welcome' },
      },
      {
        type: 'wait',
        name: 'Attente 3 jours',
        order: 2,
        delay: 4320, // 3 days in minutes
        config: { duration: 3, unit: 'days' },
      },
      {
        type: 'condition',
        name: 'Toujours lead ?',
        order: 3,
        delay: 0,
        config: { field: 'stage', operator: 'eq', value: 'lead' },
      },
      {
        type: 'send_email',
        name: 'Relance J+3',
        order: 4,
        delay: 0,
        config: {
          subject: '{firstName}, complétez votre candidature',
          templateId: 'relance_formulaire',
        },
      },
      {
        type: 'wait',
        name: 'Attente 4 jours',
        order: 5,
        delay: 5760, // 4 days
        config: { duration: 4, unit: 'days' },
      },
      {
        type: 'condition',
        name: 'Toujours lead ?',
        order: 6,
        delay: 0,
        config: { field: 'stage', operator: 'eq', value: 'lead' },
      },
      {
        type: 'send_whatsapp',
        name: 'WhatsApp J+7',
        order: 7,
        delay: 0,
        config: {
          templateName: 'relance_candidature',
          languageCode: 'fr',
          parameters: ['{firstName}'],
        },
      },
    ],
  },

  // ── 2. Form Completed → Push to Tests ───────────────────────────
  {
    name: '[Template] Relance Tests — Formulaire complété',
    description: 'Après complétion du formulaire, guide le candidat vers les tests d\'admission.',
    status: 'draft',
    trigger: {
      type: 'status_change',
      config: { toStatus: 'form-completed' },
    },
    entityType: 'candidate',
    tags: ['template', 'nurturing', 'tests'],
    actions: [
      {
        type: 'send_email',
        name: 'Bravo + prochaine étape',
        order: 0,
        delay: 0,
        config: {
          subject: 'Bravo {firstName} ! Prochaine étape : les tests',
          templateId: 'bravo_formulaire',
        },
      },
      {
        type: 'wait',
        name: 'Attente 2 jours',
        order: 1,
        delay: 2880,
        config: { duration: 2, unit: 'days' },
      },
      {
        type: 'condition',
        name: 'Pas encore passé les tests ?',
        order: 2,
        delay: 0,
        config: { field: 'stage', operator: 'eq', value: 'form-completed' },
      },
      {
        type: 'send_email',
        name: 'Rappel tests J+2',
        order: 3,
        delay: 0,
        config: {
          subject: 'Vos tests vous attendent, {firstName}',
          templateId: 'rappel_tests',
        },
      },
      {
        type: 'wait',
        name: 'Attente 5 jours',
        order: 4,
        delay: 7200,
        config: { duration: 5, unit: 'days' },
      },
      {
        type: 'condition',
        name: 'Toujours bloqué ?',
        order: 5,
        delay: 0,
        config: { field: 'stage', operator: 'eq', value: 'form-completed' },
      },
      {
        type: 'notify_team',
        name: 'Alerte équipe',
        order: 6,
        delay: 0,
        config: {
          message: 'Candidat {firstName} {lastName} n\'a pas commencé ses tests après 7 jours',
          channel: 'in_app',
        },
      },
    ],
  },

  // ── 3. Tests Passed → Interview ─────────────────────────────────
  {
    name: '[Template] Post-Tests Réussis — Planifier entretien',
    description: 'Félicitations + invitation à prendre RDV entretien après réussite des tests.',
    status: 'draft',
    trigger: {
      type: 'status_change',
      config: { toStatus: 'tests_passed' },
    },
    entityType: 'candidate',
    tags: ['template', 'nurturing', 'interview'],
    actions: [
      {
        type: 'send_email',
        name: 'Félicitations tests',
        order: 0,
        delay: 0,
        config: {
          subject: 'Félicitations {firstName} ! Prochaine étape : l\'entretien',
          templateId: 'felicitations_tests',
        },
      },
      {
        type: 'add_tag',
        name: 'Tag tests passed',
        order: 1,
        delay: 0,
        config: { tag: 'tests_passed_nurturing' },
      },
      {
        type: 'wait',
        name: 'Attente 3 jours',
        order: 2,
        delay: 4320,
        config: { duration: 3, unit: 'days' },
      },
      {
        type: 'condition',
        name: 'Entretien non planifié ?',
        order: 3,
        delay: 0,
        config: { field: 'interviewSlotsAvailable', operator: 'eq', value: false },
      },
      {
        type: 'send_whatsapp',
        name: 'WhatsApp rappel entretien',
        order: 4,
        delay: 0,
        config: {
          templateName: 'rappel_entretien',
          languageCode: 'fr',
          parameters: ['{firstName}'],
        },
      },
    ],
  },

  // ── 4. Admitted → Enrollment Push ───────────────────────────────
  {
    name: '[Template] Admis — Pousser inscription',
    description: 'Séquence post-admission pour accompagner vers l\'inscription finale.',
    status: 'draft',
    trigger: {
      type: 'status_change',
      config: { toStatus: 'admitted' },
    },
    entityType: 'candidate',
    tags: ['template', 'nurturing', 'enrollment'],
    actions: [
      {
        type: 'send_email',
        name: 'Admission acceptée',
        order: 0,
        delay: 0,
        config: {
          subject: '{firstName}, vous êtes admis(e) !',
          templateId: 'admission_acceptee',
        },
      },
      {
        type: 'send_whatsapp',
        name: 'WhatsApp admission',
        order: 1,
        delay: 0,
        config: {
          templateName: 'admission_acceptee',
          languageCode: 'fr',
          parameters: ['{firstName}'],
        },
      },
      {
        type: 'wait',
        name: 'Attente 5 jours',
        order: 2,
        delay: 7200,
        config: { duration: 5, unit: 'days' },
      },
      {
        type: 'condition',
        name: 'Toujours admis (pas inscrit) ?',
        order: 3,
        delay: 0,
        config: { field: 'stage', operator: 'eq', value: 'admitted' },
      },
      {
        type: 'send_email',
        name: 'Relance inscription J+5',
        order: 4,
        delay: 0,
        config: {
          subject: '{firstName}, finalisez votre inscription',
          templateId: 'relance_inscription',
        },
      },
      {
        type: 'wait',
        name: 'Attente 7 jours',
        order: 5,
        delay: 10080,
        config: { duration: 7, unit: 'days' },
      },
      {
        type: 'condition',
        name: 'Toujours pas inscrit ?',
        order: 6,
        delay: 0,
        config: { field: 'stage', operator: 'eq', value: 'admitted' },
      },
      {
        type: 'notify_team',
        name: 'Alerte équipe admission',
        order: 7,
        delay: 0,
        config: {
          message: 'Candidat admis {firstName} {lastName} n\'a pas commencé son inscription après 12 jours',
          channel: 'in_app',
        },
      },
    ],
  },

  // ── 5. Stale Lead Re-engagement ─────────────────────────────────
  {
    name: '[Template] Réactivation Lead Inactif (J+14)',
    description: 'Relance automatique des leads inactifs depuis 14 jours.',
    status: 'draft',
    trigger: {
      type: 'date_reached',
      config: { dateField: 'createdAt', offsetDays: 14 },
    },
    entityType: 'candidate',
    tags: ['template', 'nurturing', 'reactivation'],
    actions: [
      {
        type: 'condition',
        name: 'Toujours lead ?',
        order: 0,
        delay: 0,
        config: { field: 'stage', operator: 'eq', value: 'lead' },
      },
      {
        type: 'send_email',
        name: 'Email réactivation',
        order: 1,
        delay: 0,
        config: {
          subject: '{firstName}, votre place vous attend',
          templateId: 'reactivation_lead',
        },
      },
      {
        type: 'add_tag',
        name: 'Tag réactivation',
        order: 2,
        delay: 0,
        config: { tag: 'reactivation_sent' },
      },
    ],
  },
];

async function seed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';
  console.log(`Connecting to ${mongoUri}...`);
  await mongoose.connect(mongoUri);
  console.log('Connected.');

  let created = 0;
  let updated = 0;

  for (const template of TEMPLATES) {
    const existing = await Automation.findOne({ name: template.name });

    if (existing) {
      // Only update if still in draft (don't overwrite user customizations)
      if (existing.status === 'draft') {
        existing.set(template);
        await existing.save();
        updated++;
        console.log(`  Updated: "${template.name}"`);
      } else {
        console.log(`  Skipped (not draft): "${template.name}"`);
      }
    } else {
      await Automation.create(template);
      created++;
      console.log(`  Created: "${template.name}"`);
    }
  }

  console.log(`\nNurturing templates: ${created} created, ${updated} updated.`);
  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
