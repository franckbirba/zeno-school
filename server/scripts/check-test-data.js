import mongoose from 'mongoose';
import TestResult from '../src/models/TestResult.js';
import Quiz from '../src/models/Quiz.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech_school';

async function checkTestData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const result = await TestResult.findOne().sort({ createdAt: -1 }).populate('quiz', 'name');

    if (!result) {
      console.log('Aucun résultat trouvé');
      process.exit(0);
    }

    console.log('=== DERNIER RÉSULTAT DE TEST ===');
    console.log('Quiz:', result.quiz?.name || 'N/A');
    console.log('Score:', result.score + '%');
    console.log('Bonnes réponses:', result.correctAnswers);
    console.log('Total questions:', result.totalQuestions);
    console.log('Passé:', result.passed ? 'Oui' : 'Non');
    console.log('Nombre de réponses enregistrées:', result.answers?.length || 0);
    console.log('\n=== DÉTAIL DES RÉPONSES ===');

    if (result.answers && result.answers.length > 0) {
      result.answers.forEach((answer, i) => {
        console.log(`Question ${i+1}:`);
        console.log(`  - Choix sélectionnés: ${answer.selectedChoices?.length || 0}`);
        console.log(`  - Correct: ${answer.isCorrect ? 'OUI' : 'NON'}`);
        console.log(`  - Points: ${answer.points}`);
      });
    } else {
      console.log('Aucune réponse enregistrée!');
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Erreur:', error);
    process.exit(1);
  }
}

checkTestData();
