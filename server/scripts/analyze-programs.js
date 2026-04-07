/**
 * Analyze unique program values in the database
 *
 * Run with: node scripts/analyze-programs.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Define schemas
const promotionSchema = new mongoose.Schema({
  name: String,
  program: String,
  cursusId: mongoose.Schema.Types.ObjectId,
  year: Number,
  status: String,
}, { strict: false });

const candidateSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  program: String,
  programs: [String],
  stage: String,
}, { strict: false });

const studentSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  promoName: String,
  promotionId: String,
}, { strict: false });

const cursusSchema = new mongoose.Schema({
  name: String,
  description: String,
  level: String,
  status: String,
}, { strict: false });

const Promotion = mongoose.model('Promotion', promotionSchema);
const Candidate = mongoose.model('Candidate', candidateSchema);
const Student = mongoose.model('Student', studentSchema);
const Cursus = mongoose.model('Cursus', cursusSchema);

async function analyze() {
  console.log('🔍 Analyse des programmes et spécialités');
  console.log('=' .repeat(60));

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';
    console.log('📡 Connexion à MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✅ Connecté\n');

    // 1. Analyze Cursus
    console.log('📚 CURSUS EXISTANTS:');
    const allCursus = await Cursus.find({});
    console.log(`   Total: ${allCursus.length}`);
    for (const c of allCursus) {
      console.log(`   - ${c.name} (${c.level || 'N/A'}) [${c.status || 'active'}]`);
    }

    // 2. Analyze Promotions - unique program values
    console.log('\n📋 PROGRAMMES DANS LES PROMOTIONS:');
    const promotions = await Promotion.find({});
    const promoPrograms = new Map(); // program -> count
    const promoWithCursus = [];
    const promoWithoutCursus = [];

    for (const p of promotions) {
      if (p.program) {
        const key = p.program.trim();
        promoPrograms.set(key, (promoPrograms.get(key) || 0) + 1);
      }
      if (p.cursusId) {
        promoWithCursus.push(p);
      } else {
        promoWithoutCursus.push(p);
      }
    }

    console.log(`   Total promotions: ${promotions.length}`);
    console.log(`   Avec cursusId: ${promoWithCursus.length}`);
    console.log(`   Sans cursusId: ${promoWithoutCursus.length}`);
    console.log('\n   Valeurs uniques de "program":');
    for (const [program, count] of Array.from(promoPrograms.entries()).sort()) {
      console.log(`   - "${program}": ${count} promotion(s)`);
    }

    // 3. Analyze Candidates - unique program values
    console.log('\n👥 PROGRAMMES DANS LES CANDIDATS:');
    const candidates = await Candidate.find({});
    const candPrograms = new Map();
    const candProgramsArray = new Map();

    for (const c of candidates) {
      if (c.program) {
        const key = c.program.trim();
        candPrograms.set(key, (candPrograms.get(key) || 0) + 1);
      }
      if (c.programs && c.programs.length > 0) {
        for (const prog of c.programs) {
          candProgramsArray.set(prog, (candProgramsArray.get(prog) || 0) + 1);
        }
      }
    }

    console.log(`   Total candidats: ${candidates.length}`);
    console.log('\n   Valeurs uniques de "program":');
    for (const [program, count] of Array.from(candPrograms.entries()).sort()) {
      console.log(`   - "${program}": ${count} candidat(s)`);
    }

    if (candProgramsArray.size > 0) {
      console.log('\n   Valeurs uniques dans "programs[]":');
      for (const [program, count] of Array.from(candProgramsArray.entries()).sort()) {
        console.log(`   - "${program}": ${count} candidat(s)`);
      }
    }

    // 4. Analyze Students - unique promoName values
    console.log('\n🎓 NOMS DE PROMO DANS LES ÉTUDIANTS:');
    const students = await Student.find({});
    const studentPromos = new Map();

    for (const s of students) {
      if (s.promoName) {
        const key = s.promoName.trim();
        studentPromos.set(key, (studentPromos.get(key) || 0) + 1);
      }
    }

    console.log(`   Total étudiants: ${students.length}`);
    console.log('\n   Valeurs uniques de "promoName":');
    for (const [promo, count] of Array.from(studentPromos.entries()).sort()) {
      console.log(`   - "${promo}": ${count} étudiant(s)`);
    }

    // 5. Summary & Recommendations
    console.log('\n' + '=' .repeat(60));
    console.log('📊 RÉSUMÉ ET RECOMMANDATIONS:');
    console.log('=' .repeat(60));

    const allPrograms = new Set([
      ...promoPrograms.keys(),
      ...candPrograms.keys(),
      ...candProgramsArray.keys(),
    ]);

    console.log('\n   Tous les programmes identifiés:');
    for (const prog of Array.from(allPrograms).sort()) {
      console.log(`   - "${prog}"`);
    }

    console.log('\n   Pour créer des cursus par spécialité:');
    console.log('   1. Identifier les spécialités dans chaque programme (Coding, MSc Pro)');
    console.log('   2. Créer un cursus par spécialité');
    console.log('   3. Lier les promotions/candidats aux bons cursus');

  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n📡 Déconnecté de MongoDB');
  }
}

analyze();
