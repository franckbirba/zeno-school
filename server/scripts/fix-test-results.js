import mongoose from 'mongoose';
import TestResult from '../src/models/TestResult.js';
import TestSession from '../src/models/TestSession.js';
import Quiz from '../src/models/Quiz.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech_school';

async function fixTestResults() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find all test results with totalQuestions = 0
    const brokenResults = await TestResult.find({ totalQuestions: 0 })
      .populate('session')
      .populate('quiz');

    console.log(`Found ${brokenResults.length} test results with totalQuestions = 0`);

    if (brokenResults.length === 0) {
      console.log('No results to fix!');
      process.exit(0);
    }

    let fixed = 0;
    let errors = 0;

    for (const result of brokenResults) {
      try {
        // Get the quiz with all questions
        const quiz = await Quiz.findById(result.quiz._id).populate('questions');

        if (!quiz || !quiz.questions) {
          console.log(`⚠ Cannot find quiz or questions for result ${result._id}`);
          errors++;
          continue;
        }

        const totalQuestionsInQuiz = quiz.questions.length;

        // Update the result
        result.totalQuestions = totalQuestionsInQuiz;

        // Recalculate detailed answers to include all questions
        const newDetailedAnswers = [];

        for (const question of quiz.questions) {
          const existingAnswer = result.answers.find(
            a => a.question.toString() === question._id.toString()
          );

          if (existingAnswer) {
            // Keep existing answer
            newDetailedAnswers.push(existingAnswer);
          } else {
            // Add missing question as not answered
            newDetailedAnswers.push({
              question: question._id,
              selectedChoices: [],
              isCorrect: false,
              points: 0,
            });
          }
        }

        result.answers = newDetailedAnswers;

        await result.save();
        console.log(`✅ Fixed result ${result._id} - ${totalQuestionsInQuiz} questions`);
        fixed++;
      } catch (error) {
        console.error(`❌ Error fixing result ${result._id}:`, error.message);
        errors++;
      }
    }

    console.log('\n=== Migration Complete ===');
    console.log(`Fixed: ${fixed}`);
    console.log(`Errors: ${errors}`);
    console.log(`Total processed: ${brokenResults.length}`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  }
}

fixTestResults();
