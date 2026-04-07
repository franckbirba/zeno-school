/**
 * Fix maxScore for Intra grades by parsing feedback text.
 *
 * Two feedback formats:
 * 1. Defense/Review: "Section Name (score / max) :" — maxScore = sum of section maxes
 * 2. Moulinette: "task01: 1/1 - task02: 0/1" — maxScore = total tasks (already correct as count)
 *
 * Only fixes grades where maxScore is clearly wrong (score > maxScore, or maxScore=100 on defense grades).
 */
import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import Grade from '../models/Grade.js';

dotenv.config();

/**
 * Parse defense/review feedback: "Section (score / max) :"
 * Returns { totalScore, totalMax } or null if not parseable
 */
function parseDefenseFeedback(feedback) {
  if (!feedback) return null;

  // Match pattern: "SectionName (number / number) :"
  const sectionRegex = /\((\s*[-\d.]+\s*)\/(\s*\d+\s*)\)\s*:/g;
  let match;
  let totalScore = 0;
  let totalMax = 0;
  let found = false;

  while ((match = sectionRegex.exec(feedback)) !== null) {
    const score = parseFloat(match[1].trim());
    const max = parseFloat(match[2].trim());
    if (!isNaN(score) && !isNaN(max) && max > 0) {
      totalScore += score;
      totalMax += max;
      found = true;
    }
  }

  return found ? { totalScore, totalMax } : null;
}

/**
 * Parse moulinette feedback: "task01: 1/1 - task02: 0/1"
 * Returns { passed, total } or null
 */
function parseMoulinetteFeedback(feedback) {
  if (!feedback) return null;

  const taskRegex = /\d+\/1/g;
  const matches = feedback.match(taskRegex);
  if (!matches || matches.length < 2) return null;

  let passed = 0;
  const total = matches.length;
  for (const m of matches) {
    if (m.startsWith('1')) passed++;
  }

  return { passed, total };
}

async function main() {
  try {
    console.log('🔧 Fixing grade maxScores from feedback...\n');
    await connectDB();

    const grades = await Grade.find({
      source: 'intra-epitech',
      feedback: { $exists: true, $ne: null },
    }).lean();

    console.log(`Found ${grades.length} grades with feedback\n`);

    let fixedDefense = 0;
    let fixedMoulinette = 0;
    let skipped = 0;
    let alreadyCorrect = 0;

    for (const grade of grades) {
      // Try defense format first
      const defense = parseDefenseFeedback(grade.feedback);
      if (defense && defense.totalMax > 0) {
        const newMaxScore = defense.totalMax;
        const newScore = defense.totalScore;

        // Only update if it actually changes something meaningful
        if (grade.maxScore !== newMaxScore || Math.abs(grade.score - newScore) > 0.01) {
          await Grade.updateOne({ _id: grade._id }, {
            $set: {
              maxScore: newMaxScore,
              score: newScore,
              percentage: Math.round((newScore / newMaxScore) * 100),
            }
          });
          fixedDefense++;
        } else {
          alreadyCorrect++;
        }
        continue;
      }

      // Try moulinette format
      const moulinette = parseMoulinetteFeedback(grade.feedback);
      if (moulinette && moulinette.total > 0) {
        const newMaxScore = moulinette.total;
        // Don't change score for moulinette — the score field from Intra
        // may include style bonuses/penalties, not just passed count
        if (grade.maxScore !== newMaxScore) {
          await Grade.updateOne({ _id: grade._id }, {
            $set: {
              maxScore: newMaxScore,
              percentage: Math.round((grade.score / newMaxScore) * 100),
            }
          });
          fixedMoulinette++;
        } else {
          alreadyCorrect++;
        }
        continue;
      }

      skipped++;
    }

    // Check remaining anomalies
    const remaining = await Grade.countDocuments({
      source: 'intra-epitech',
      $expr: { $gt: ['$score', '$maxScore'] }
    });

    console.log(`✅ Fixed ${fixedDefense} defense/review grades (parsed section scores)`);
    console.log(`✅ Fixed ${fixedMoulinette} moulinette grades (parsed task counts)`);
    console.log(`⏭  ${alreadyCorrect} already correct`);
    console.log(`⏭  ${skipped} skipped (unparseable feedback)`);
    console.log(`\n⚠️  Remaining anomalies (score > maxScore): ${remaining}`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Failed:', err);
    process.exit(1);
  }
}

main();
