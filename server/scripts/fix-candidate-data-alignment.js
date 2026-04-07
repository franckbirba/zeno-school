/**
 * Script to fix candidate data alignment issues:
 * 1. Link TestResult IDs to candidate.quizResults
 * 2. Sync interview-slots to candidate.interviews
 * 3. Clean up unused completedSteps field
 */

import mongoose from 'mongoose';
import Candidate from '../src/models/Candidate.js';
import TestResult from '../src/models/TestResult.js';
import InterviewSlot from '../src/models/InterviewSlot.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://admin:admin_password@localhost:27018/epitech_school?authSource=admin';

async function fixCandidateDataAlignment() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // ==================== FIX 1: Link TestResult IDs to quizResults ====================
    console.log('\n📝 Fix 1: Linking TestResult IDs to candidate.quizResults...');

    const candidates = await Candidate.find({
      quizResults: { $exists: true, $ne: [] }
    });

    let quizResultsFixed = 0;

    for (const candidate of candidates) {
      let modified = false;

      for (const qr of candidate.quizResults) {
        // Si le resultId n'existe pas, chercher le TestResult correspondant
        if (!qr.data?.resultId) {
          const testResult = await TestResult.findOne({
            candidate: candidate._id,
            quiz: qr.quizId,
            completedAt: qr.completedAt,
          }).sort({ completedAt: -1 });

          if (testResult) {
            // Ajouter le resultId pour pouvoir retrouver les réponses détaillées
            if (!qr.data) qr.data = {};
            qr.data.resultId = testResult._id.toString();
            modified = true;
            quizResultsFixed++;
            console.log(`  ✓ Linked TestResult ${testResult._id} to ${candidate.email}`);
          }
        }
      }

      if (modified) {
        await candidate.save();
      }
    }

    console.log(`✅ Fixed ${quizResultsFixed} quiz results`);

    // ==================== FIX 2: Sync interview-slots to candidate.interviews ====================
    console.log('\n📅 Fix 2: Syncing interview-slots to candidate.interviews...');

    const interviewSlots = await InterviewSlot.find({
      status: { $in: ['booked', 'completed', 'confirmed'] },
    });

    let interviewsSynced = 0;

    for (const slot of interviewSlots) {
      // Find candidate by either ObjectId or email
      let candidate = null;

      if (slot.candidate) {
        candidate = await Candidate.findById(slot.candidate);
      } else if (slot.candidateEmail) {
        candidate = await Candidate.findOne({ email: slot.candidateEmail });
      }

      if (!candidate) {
        console.log(`  ⚠️ Candidate not found for slot ${slot._id}`);
        continue;
      }

      // Vérifier si cet entretien existe déjà
      const existingInterview = candidate.interviews?.find(
        i => i.slotId && i.slotId.toString() === slot._id.toString()
      );

      if (!existingInterview) {
        // Créer l'entrée d'entretien dans le candidat
        const interviewData = {
          type: 'motivation', // Type par défaut
          date: slot.date,
          time: slot.timeSlot,
          location: slot.location || 'À définir',
          interviewer: slot.interviewer?.name || slot.interviewer || 'Non défini',
          status: slot.status === 'completed' ? 'completed' :
                  slot.status === 'confirmed' ? 'confirmed' : 'scheduled',
          slotId: slot._id,
          notes: slot.interviewNotes || {},
          scheduledAt: slot.bookedAt || slot.createdAt,
        };

        if (!candidate.interviews) {
          candidate.interviews = [];
        }

        candidate.interviews.push(interviewData);
        await candidate.save();

        interviewsSynced++;
        console.log(`  ✓ Synced interview for ${candidate.email} (slot ${slot._id})`);
      }
    }

    console.log(`✅ Synced ${interviewsSynced} interviews`);

    // ==================== FIX 3: Remove unused completedSteps field ====================
    console.log('\n🗑️  Fix 3: Removing unused completedSteps field...');

    const result = await Candidate.updateMany(
      { completedSteps: { $exists: true } },
      { $unset: { completedSteps: 1 } }
    );

    console.log(`✅ Removed completedSteps from ${result.modifiedCount} candidates`);

    // ==================== STATS ====================
    console.log('\n📊 Final Statistics:');

    const candidatesWithQuizResults = await Candidate.countDocuments({
      quizResults: { $exists: true, $ne: [] }
    });

    const candidatesWithInterviews = await Candidate.countDocuments({
      interviews: { $exists: true, $ne: [] }
    });

    const totalTestResults = await TestResult.countDocuments();
    const totalInterviewSlots = await InterviewSlot.countDocuments({
      status: { $in: ['booked', 'completed', 'confirmed'] }
    });

    console.log(`  Candidates with quiz results: ${candidatesWithQuizResults}`);
    console.log(`  Candidates with interviews: ${candidatesWithInterviews}`);
    console.log(`  Total TestResults in DB: ${totalTestResults}`);
    console.log(`  Total InterviewSlots booked: ${totalInterviewSlots}`);

    console.log('\n✅ Data alignment complete!');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

fixCandidateDataAlignment();
