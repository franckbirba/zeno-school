import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import CareerData from '../models/CareerData.js';

dotenv.config();

// Human-readable labels — what users see and type in ChipInputs
const REFERENCE_DATA = {
  eventType: [
    'Kickoff', 'Bootcamp', 'Cours', 'TP', 'Soutenance', 'Examen',
    'Reunion', 'Periode', 'En ligne', 'Recrutement', 'Masterclass',
    'Intervention', 'Campagne admission', 'Entretien admission',
    'Meetup', 'Hackathon', 'Demo Day', 'Association etudiante',
    'Workshop', 'Conference', 'Autre',
  ],
  eventStatus: [
    'Brouillon', 'Provisoire', 'Confirme', 'Annule', 'Termine',
  ],
  deliveryMode: [
    'Presentiel', 'En ligne', 'Hybride',
  ],
};

async function seedReferenceData() {
  try {
    await connectDB();
    console.log('Connected to database');

    // Clear old entries for these types
    for (const type of Object.keys(REFERENCE_DATA)) {
      const deleted = await CareerData.deleteMany({ type });
      if (deleted.deletedCount > 0) {
        console.log(`  Cleared ${deleted.deletedCount} old ${type} entries`);
      }
    }

    let created = 0;
    for (const [type, values] of Object.entries(REFERENCE_DATA)) {
      for (const value of values) {
        try {
          await CareerData.getOrCreate(type, value);
          created++;
        } catch (err) {
          console.error(`Error seeding ${type}/${value}:`, err.message);
        }
      }
      console.log(`  ${type}: ${values.length} entries seeded`);
    }

    console.log(`\nDone: ${created} entries created`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seedReferenceData();
