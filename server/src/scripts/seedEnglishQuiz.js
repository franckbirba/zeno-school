import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import User from '../models/User.js';

dotenv.config();

const ENGLISH_QUESTIONS = [
  {
    text: "Which sentence is grammatically correct?",
    type: "single-choice",
    category: "grammar",
    difficulty: "easy",
    choices: [
      { text: "She don't like pizza", isCorrect: false },
      { text: "She doesn't like pizza", isCorrect: true },
      { text: "She doesn't likes pizza", isCorrect: false },
      { text: "She not like pizza", isCorrect: false },
    ],
    explanation: "With 'she' (third person singular), we use 'doesn't' followed by the base form of the verb.",
    points: 1,
    tags: ["grammar", "present-simple", "negation"],
  },
  {
    text: "Choose the correct form: 'I _____ to Paris three times.'",
    type: "single-choice",
    category: "grammar",
    difficulty: "medium",
    choices: [
      { text: "went", isCorrect: false },
      { text: "have been", isCorrect: true },
      { text: "was", isCorrect: false },
      { text: "go", isCorrect: false },
    ],
    explanation: "We use present perfect ('have been') to talk about experiences in our life up to now.",
    points: 1,
    tags: ["grammar", "present-perfect", "tenses"],
  },
  {
    text: "What does 'ambitious' mean?",
    type: "single-choice",
    category: "vocabulary",
    difficulty: "easy",
    choices: [
      { text: "Lazy and unmotivated", isCorrect: false },
      { text: "Having strong desire to succeed", isCorrect: true },
      { text: "Being very quiet", isCorrect: false },
      { text: "Feeling sad", isCorrect: false },
    ],
    explanation: "'Ambitious' means having a strong desire and determination to succeed.",
    points: 1,
    tags: ["vocabulary", "adjectives"],
  },
  {
    text: "If I _____ rich, I would travel around the world.",
    type: "single-choice",
    category: "grammar",
    difficulty: "medium",
    choices: [
      { text: "am", isCorrect: false },
      { text: "was", isCorrect: false },
      { text: "were", isCorrect: true },
      { text: "would be", isCorrect: false },
    ],
    explanation: "In second conditional (hypothetical situation), we use 'were' for all subjects after 'if'.",
    points: 1,
    tags: ["grammar", "conditionals", "subjunctive"],
  },
  {
    text: "Choose the synonym of 'intelligent':",
    type: "single-choice",
    category: "vocabulary",
    difficulty: "easy",
    choices: [
      { text: "Stupid", isCorrect: false },
      { text: "Smart", isCorrect: true },
      { text: "Lazy", isCorrect: false },
      { text: "Weak", isCorrect: false },
    ],
    explanation: "'Smart' is a synonym of 'intelligent', both mean having good mental ability.",
    points: 1,
    tags: ["vocabulary", "synonyms"],
  },
  {
    text: "The meeting _____ at 3 PM yesterday.",
    type: "single-choice",
    category: "grammar",
    difficulty: "easy",
    choices: [
      { text: "start", isCorrect: false },
      { text: "started", isCorrect: true },
      { text: "starting", isCorrect: false },
      { text: "starts", isCorrect: false },
    ],
    explanation: "We use past simple for completed actions in the past (yesterday indicates past time).",
    points: 1,
    tags: ["grammar", "past-simple", "tenses"],
  },
  {
    text: "Choose the correct preposition: 'I'm interested _____ learning French.'",
    type: "single-choice",
    category: "grammar",
    difficulty: "medium",
    choices: [
      { text: "on", isCorrect: false },
      { text: "in", isCorrect: true },
      { text: "at", isCorrect: false },
      { text: "for", isCorrect: false },
    ],
    explanation: "The correct expression is 'interested in' followed by a noun or gerund.",
    points: 1,
    tags: ["grammar", "prepositions"],
  },
  {
    text: "What is the past participle of 'write'?",
    type: "single-choice",
    category: "grammar",
    difficulty: "medium",
    choices: [
      { text: "wrote", isCorrect: false },
      { text: "writed", isCorrect: false },
      { text: "written", isCorrect: true },
      { text: "writing", isCorrect: false },
    ],
    explanation: "'Written' is the past participle of the irregular verb 'write' (write-wrote-written).",
    points: 1,
    tags: ["grammar", "irregular-verbs"],
  },
  {
    text: "She has been working here _____ 2020.",
    type: "single-choice",
    category: "grammar",
    difficulty: "medium",
    choices: [
      { text: "for", isCorrect: false },
      { text: "since", isCorrect: true },
      { text: "from", isCorrect: false },
      { text: "during", isCorrect: false },
    ],
    explanation: "We use 'since' with a specific point in time (2020), and 'for' with a duration (for 3 years).",
    points: 1,
    tags: ["grammar", "prepositions", "present-perfect"],
  },
  {
    text: "What does 'procrastinate' mean?",
    type: "single-choice",
    category: "vocabulary",
    difficulty: "hard",
    choices: [
      { text: "To work very hard", isCorrect: false },
      { text: "To delay doing something", isCorrect: true },
      { text: "To finish early", isCorrect: false },
      { text: "To celebrate", isCorrect: false },
    ],
    explanation: "'Procrastinate' means to delay or postpone doing something, especially out of laziness.",
    points: 1,
    tags: ["vocabulary", "verbs"],
  },
];

async function seedEnglishQuiz() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school');
    console.log('✅ Connected to MongoDB');

    // Find or create admin user
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.log('⚠️  No admin user found. Creating questions without createdBy reference...');
    } else {
      console.log('✅ Found admin user:', admin.email);
    }

    // Delete existing English quiz and questions
    console.log('🗑️  Cleaning up existing English quiz...');
    const existingQuiz = await Quiz.findOne({ name: /English/i });
    if (existingQuiz) {
      await Question.deleteMany({ _id: { $in: existingQuiz.questions } });
      await Quiz.findByIdAndDelete(existingQuiz._id);
      console.log('✅ Deleted existing English quiz and questions');
    }

    // Create questions
    console.log('📝 Creating English questions...');
    const createdQuestions = [];

    for (const questionData of ENGLISH_QUESTIONS) {
      const question = new Question({
        ...questionData,
        createdBy: admin?._id,
      });
      await question.save();
      createdQuestions.push(question);
      console.log(`   ✅ Created: ${question.text.substring(0, 50)}...`);
    }

    console.log(`✅ Created ${createdQuestions.length} questions`);

    // Create English quiz
    console.log('📋 Creating English quiz...');
    const englishQuiz = new Quiz({
      name: 'English Proficiency Test',
      description: 'Basic English test to assess grammar, vocabulary, and comprehension skills. Required for all candidates.',
      type: 'language',
      specialty: 'english',
      duration: 900, // 15 minutes in seconds
      passingScore: 60, // 60% to pass
      maxAttempts: 2,
      questions: createdQuestions.map(q => q._id),
      randomizeQuestions: true,
      randomizeChoices: true,
      showCorrectAnswers: true,
      status: 'published', // Published and ready to use
      createdBy: admin?._id,
    });

    await englishQuiz.save();
    console.log('✅ English quiz created successfully!');
    console.log(`   📊 Quiz ID: ${englishQuiz._id}`);
    console.log(`   📝 Questions: ${englishQuiz.questions.length}`);
    console.log(`   ⏱️  Duration: ${englishQuiz.duration / 60} minutes`);
    console.log(`   ✅ Status: ${englishQuiz.status}`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📌 Next steps:');
    console.log('   1. Restart your server if needed');
    console.log('   2. Go to candidate portal');
    console.log('   3. Complete the admission form');
    console.log('   4. The English test should now be available!');

  } catch (error) {
    console.error('❌ Error seeding English quiz:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 MongoDB connection closed');
    process.exit(0);
  }
}

// Run the seed
seedEnglishQuiz();
