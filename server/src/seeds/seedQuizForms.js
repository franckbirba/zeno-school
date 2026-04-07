/**
 * Seed: Convert existing published quizzes to Form Builder documents.
 *
 * For each published Quiz, creates a Form with mode='quiz' containing the
 * quiz's questions mapped to radio/checkbox fields with isCorrect options.
 *
 * Run:  node server/src/seeds/seedQuizForms.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import Form from '../models/Form.js';

let _counter = 0;
const uid = () => `qf_${Date.now()}_${++_counter}`;

/**
 * Map a Question document to a Form field object.
 */
function questionToField(question, index) {
  // Map question type to form field type
  const fieldType = question.type === 'multiple-choice' ? 'checkbox' : 'radio';

  const options = question.choices.map((choice, i) => ({
    label: choice.text,
    value: `choice_${i}`,
    isCorrect: choice.isCorrect || false,
  }));

  return {
    fieldId: uid(),
    type: fieldType,
    label: question.text,
    placeholder: '',
    helpText: question.type === 'multiple-choice'
      ? 'Plusieurs reponses possibles'
      : '',
    validation: { required: true },
    options,
    points: question.points || 1,
    explanation: question.explanation || '',
    width: 'full',
    conditions: [],
  };
}

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI not set in .env');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  // Load all published quizzes with their questions populated
  const quizzes = await Quiz.find({ status: 'published' }).lean();
  console.log(`Found ${quizzes.length} published quiz(zes).`);

  if (quizzes.length === 0) {
    console.log('No published quizzes to convert.');
    await mongoose.disconnect();
    return;
  }

  let created = 0;
  let skipped = 0;

  for (const quiz of quizzes) {
    // Check if a form already exists for this quiz (by title convention)
    const formTitle = `[Quiz] ${quiz.name}`;
    const existing = await Form.findOne({ title: formTitle });
    if (existing) {
      console.log(`  Skipping "${quiz.name}" — form already exists (${existing._id})`);
      skipped++;
      continue;
    }

    // Load the full question documents
    const questions = await Question.find({
      _id: { $in: quiz.questions },
    }).lean();

    if (questions.length === 0) {
      console.log(`  Skipping "${quiz.name}" — no questions found`);
      skipped++;
      continue;
    }

    // Group questions by category for multi-page forms, or single page if no categories
    const categories = [...new Set(questions.map(q => q.category).filter(Boolean))];
    let pages;

    if (categories.length > 1) {
      // Multi-page: one page per category
      pages = categories.map((cat, i) => {
        const catQuestions = questions.filter(q => q.category === cat);
        return {
          pageId: uid(),
          title: cat,
          description: `${catQuestions.length} question(s) — ${cat}`,
          fields: catQuestions.map((q, j) => questionToField(q, j)),
        };
      });

      // Add uncategorized questions to a final page if any
      const uncategorized = questions.filter(q => !q.category);
      if (uncategorized.length > 0) {
        pages.push({
          pageId: uid(),
          title: 'Autres',
          description: `${uncategorized.length} question(s)`,
          fields: uncategorized.map((q, j) => questionToField(q, j)),
        });
      }
    } else {
      // Single page
      pages = [{
        pageId: uid(),
        title: quiz.name,
        description: quiz.description || '',
        fields: questions.map((q, j) => questionToField(q, j)),
      }];
    }

    const formDoc = {
      title: formTitle,
      description: quiz.description || '',
      mode: 'quiz',
      context: quiz.type === 'admission' ? 'admission' : 'other',
      targetRole: quiz.type === 'admission' ? 'candidate' : 'all',
      displayMode: 'classic',
      status: 'published',
      active: true,
      pages,
      quiz: {
        duration: quiz.duration,
        passingScore: quiz.passingScore,
        maxAttempts: quiz.maxAttempts || 1,
        randomizeQuestions: quiz.randomizeQuestions || false,
        randomizeChoices: quiz.randomizeChoices || false,
        showCorrectAnswers: quiz.showCorrectAnswers ?? true,
      },
      submitButtonText: 'Soumettre le test',
      successMessage: 'Merci pour avoir complete ce test !',
    };

    const form = new Form(formDoc);
    await form.save();
    const fieldCount = pages.reduce((c, p) => c + p.fields.length, 0);
    console.log(`  Created form "${formTitle}" (${form._id}) — ${pages.length} page(s), ${fieldCount} field(s)`);
    created++;
  }

  console.log(`\nDone. Created: ${created}, Skipped: ${skipped}`);
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
