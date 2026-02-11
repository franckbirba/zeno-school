import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import CareerData from '../src/models/CareerData.js';

/**
 * Seed data for career module
 * Contains French data with proper accents (é, è, ê, ô, etc.)
 * The search still works without accents thanks to NFD normalization
 */
const SEED_DATA = {
  // Secteurs d'activité courants
  sector: [
    'Tech / Startups',
    'Finance / Banque',
    'Télécom',
    'E-commerce',
    'Énergie',
    'Conseil / Audit',
    'Éducation',
    'Santé',
    'Agroalimentaire',
    'Logistique / Transport',
    'Immobilier',
    'Assurance',
    'ONG / Humanitaire',
    'Administration publique',
    'Média / Communication',
    'Industrie',
    'BTP / Construction',
    'Commerce / Distribution',
    'Tourisme / Hôtellerie',
  ],

  // Titres de postes courants
  jobTitle: [
    'Développeur Full Stack',
    'Développeur Frontend',
    'Développeur Backend',
    'Développeur Mobile',
    'Développeur Web',
    'Ingénieur Logiciel',
    'Ingénieur DevOps',
    'Ingénieur Cloud',
    'Ingénieur Système',
    'Ingénieur Réseau',
    'Ingénieur Sécurité',
    'Ingénieur Data',
    'Ingénieur IA / Machine Learning',
    'Analyste de données',
    'Scientifique des données',
    'Architecte Logiciel',
    'Chef de projet IT',
    'Chef de projet Digital',
    'Chef de produit',
    'Responsable technique',
    'Directeur technique (CTO)',
    'Directeur général (CEO)',
    'Designer UX/UI',
    'Consultant IT',
    'Consultant Digital',
    'Administrateur système',
    'Administrateur base de données',
    'Analyste fonctionnel',
    'Testeur QA',
    'Scrum Master',
    'Product Owner',
    'Développeur Blockchain',
    'Technicien support',
    'Formateur IT',
    'Entrepreneur',
    'Freelance',
  ],

  // Pays avec codes
  country: [
    { value: "Côte d'Ivoire", metadata: { code: 'CI' } },
    { value: 'Bénin', metadata: { code: 'BJ' } },
    { value: 'Sénégal', metadata: { code: 'SN' } },
    { value: 'Togo', metadata: { code: 'TG' } },
    { value: 'Burkina Faso', metadata: { code: 'BF' } },
    { value: 'Mali', metadata: { code: 'ML' } },
    { value: 'Niger', metadata: { code: 'NE' } },
    { value: 'Cameroun', metadata: { code: 'CM' } },
    { value: 'Gabon', metadata: { code: 'GA' } },
    { value: 'Congo', metadata: { code: 'CG' } },
    { value: 'Guinée', metadata: { code: 'GN' } },
    { value: 'Tchad', metadata: { code: 'TD' } },
    { value: 'Maroc', metadata: { code: 'MA' } },
    { value: 'France', metadata: { code: 'FR' } },
    { value: 'Canada', metadata: { code: 'CA' } },
    { value: 'États-Unis', metadata: { code: 'US' } },
    { value: 'Royaume-Uni', metadata: { code: 'GB' } },
    { value: 'Émirats Arabes Unis', metadata: { code: 'AE' } },
  ],

  // Nationalités
  nationality: [
    'Ivoirienne',
    'Béninoise',
    'Sénégalaise',
    'Togolaise',
    'Burkinabè',
    'Malienne',
    'Nigérienne',
    'Camerounaise',
    'Gabonaise',
    'Congolaise',
    'Guinéenne',
    'Tchadienne',
    'Marocaine',
    'Française',
    'Canadienne',
    'Américaine',
    'Britannique',
    'Émiratie',
    'Nigériane',
    'Ghanéenne',
  ],

  // Villes principales
  city: [
    { value: 'Abidjan', metadata: { country: 'CI' } },
    { value: 'Cotonou', metadata: { country: 'BJ' } },
    { value: 'Dakar', metadata: { country: 'SN' } },
    { value: 'Lomé', metadata: { country: 'TG' } },
    { value: 'Ouagadougou', metadata: { country: 'BF' } },
    { value: 'Bamako', metadata: { country: 'ML' } },
    { value: 'Niamey', metadata: { country: 'NE' } },
    { value: 'Douala', metadata: { country: 'CM' } },
    { value: 'Yaoundé', metadata: { country: 'CM' } },
    { value: 'Libreville', metadata: { country: 'GA' } },
    { value: 'Brazzaville', metadata: { country: 'CG' } },
    { value: 'Conakry', metadata: { country: 'GN' } },
    { value: 'Casablanca', metadata: { country: 'MA' } },
    { value: 'Paris', metadata: { country: 'FR' } },
    { value: 'Montréal', metadata: { country: 'CA' } },
    { value: 'Dubaï', metadata: { country: 'AE' } },
    { value: 'Lagos', metadata: { country: 'NG' } },
    { value: 'Accra', metadata: { country: 'GH' } },
  ],

  // Entreprises connues en Afrique et internationales
  company: [
    // Télécom
    { value: 'Orange', metadata: { sector: 'Télécom' } },
    { value: 'MTN', metadata: { sector: 'Télécom' } },
    { value: 'Moov Africa', metadata: { sector: 'Télécom' } },
    { value: 'Airtel', metadata: { sector: 'Télécom' } },
    // Finance / Banque
    { value: 'Wave', metadata: { sector: 'Finance / Banque' } },
    { value: 'Flutterwave', metadata: { sector: 'Finance / Banque' } },
    { value: 'Société Générale', metadata: { sector: 'Finance / Banque' } },
    { value: 'Ecobank', metadata: { sector: 'Finance / Banque' } },
    { value: 'BICICI', metadata: { sector: 'Finance / Banque' } },
    { value: 'BIAO', metadata: { sector: 'Finance / Banque' } },
    { value: 'Coris Bank', metadata: { sector: 'Finance / Banque' } },
    { value: 'UBA', metadata: { sector: 'Finance / Banque' } },
    { value: 'BOA', metadata: { sector: 'Finance / Banque' } },
    { value: 'Orange Money', metadata: { sector: 'Finance / Banque' } },
    { value: 'MTN Mobile Money', metadata: { sector: 'Finance / Banque' } },
    // E-commerce
    { value: 'Jumia', metadata: { sector: 'E-commerce' } },
    { value: 'Glovo', metadata: { sector: 'E-commerce' } },
    { value: 'Yango', metadata: { sector: 'E-commerce' } },
    { value: 'Bolt', metadata: { sector: 'E-commerce' } },
    // Tech / Startups
    { value: 'Andela', metadata: { sector: 'Tech / Startups' } },
    { value: 'Microsoft', metadata: { sector: 'Tech / Startups' } },
    { value: 'Google', metadata: { sector: 'Tech / Startups' } },
    { value: 'Amazon', metadata: { sector: 'Tech / Startups' } },
    { value: 'Meta', metadata: { sector: 'Tech / Startups' } },
    { value: 'IBM', metadata: { sector: 'Tech / Startups' } },
    { value: 'Oracle', metadata: { sector: 'Tech / Startups' } },
    { value: 'SAP', metadata: { sector: 'Tech / Startups' } },
    { value: 'Huawei', metadata: { sector: 'Tech / Startups' } },
    // Conseil / Audit
    { value: 'Capgemini', metadata: { sector: 'Conseil / Audit' } },
    { value: 'Accenture', metadata: { sector: 'Conseil / Audit' } },
    { value: 'Deloitte', metadata: { sector: 'Conseil / Audit' } },
    { value: 'PWC', metadata: { sector: 'Conseil / Audit' } },
    { value: 'KPMG', metadata: { sector: 'Conseil / Audit' } },
    { value: 'EY', metadata: { sector: 'Conseil / Audit' } },
    { value: 'McKinsey', metadata: { sector: 'Conseil / Audit' } },
    { value: 'BCG', metadata: { sector: 'Conseil / Audit' } },
    // Assurance
    { value: 'NSIA', metadata: { sector: 'Assurance' } },
    { value: 'Allianz', metadata: { sector: 'Assurance' } },
    { value: 'AXA', metadata: { sector: 'Assurance' } },
    { value: 'Sanlam', metadata: { sector: 'Assurance' } },
    // Éducation
    { value: 'Epitech', metadata: { sector: 'Éducation' } },
    { value: 'Holberton School', metadata: { sector: 'Éducation' } },
    // Énergie
    { value: 'CIE', metadata: { sector: 'Énergie' } },
    { value: 'SODECI', metadata: { sector: 'Énergie' } },
    { value: 'Total Energies', metadata: { sector: 'Énergie' } },
    // Agroalimentaire
    { value: 'Nestlé', metadata: { sector: 'Agroalimentaire' } },
    { value: 'SIFCA', metadata: { sector: 'Agroalimentaire' } },
    { value: 'Cemoi', metadata: { sector: 'Agroalimentaire' } },
    // Indépendant
    { value: 'Freelance / Indépendant', metadata: { sector: 'Tech / Startups' } },
    { value: 'Startup personnelle', metadata: { sector: 'Tech / Startups' } },
  ],
};

async function seedCareerData() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error('❌ MONGODB_URI is not set in environment');
    process.exit(1);
  }

  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB');

    const results = { created: 0, skipped: 0, errors: [] };

    for (const [type, entries] of Object.entries(SEED_DATA)) {
      console.log(`\n📦 Seeding ${type}...`);

      for (const entry of entries) {
        try {
          const value = typeof entry === 'string' ? entry : entry.value;
          const metadata = typeof entry === 'string' ? {} : entry.metadata || {};

          // Check if already exists
          const normalizedValue = value
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');

          const existing = await CareerData.findOne({ type, normalizedValue });

          if (existing) {
            results.skipped++;
          } else {
            await CareerData.create({
              type,
              value: value.trim(),
              normalizedValue,
              metadata,
              usageCount: 1,
              isActive: true,
            });
            results.created++;
            process.stdout.write('.');
          }
        } catch (err) {
          results.errors.push({ type, entry, error: err.message });
          process.stdout.write('x');
        }
      }
    }

    console.log('\n');
    console.log('═══════════════════════════════════════════');
    console.log('✅ Career data seeding completed!');
    console.log('═══════════════════════════════════════════');
    console.log(`   Created: ${results.created}`);
    console.log(`   Skipped (already exist): ${results.skipped}`);
    if (results.errors.length > 0) {
      console.log(`   Errors: ${results.errors.length}`);
      results.errors.forEach((e) => {
        console.log(`     - ${e.type}: ${JSON.stringify(e.entry)} - ${e.error}`);
      });
    }
    console.log('═══════════════════════════════════════════');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding career data:', error);
    process.exit(1);
  }
}

seedCareerData();
