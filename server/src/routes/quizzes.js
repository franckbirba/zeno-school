import express from 'express';
import { authenticateToken, requireRole, requireRight, requirePageAccess, requirePageAccessOrSelf } from '../middleware/auth.js';
import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import TestSession from '../models/TestSession.js';
import TestResult from '../models/TestResult.js';
import Candidate from '../models/Candidate.js';
import { importQuestionsFromCSV, exportQuestionsToCSV } from '../services/questionImporter.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('quiz-management'));

// ==================== QUIZ MANAGEMENT (Admin) ====================

// GET /api/quizzes - List all quizzes (staff only)
router.get('/quizzes', authenticateToken, requireRole('admin', 'pedagogy', 'director', 'staff'), async (req, res) => {
  try {
    const { status, type, specialty } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (specialty) filter.specialty = specialty;

    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    // Get statistics for each quiz
    const quizzesWithStats = await Promise.all(
      quizzes.map(async (quiz) => {
        const stats = await TestResult.getQuizStatistics(quiz._id);
        return {
          ...quiz.toObject(),
          questionCount: quiz.questionCount,
          stats,
        };
      })
    );

    res.json(quizzesWithStats);
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ error: 'Failed to fetch quizzes' });
  }
});

// GET /api/quizzes/:id - Get quiz details (staff only)
router.get('/quizzes/:id', authenticateToken, requireRole('admin', 'pedagogy', 'director', 'staff'), async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('questions')
      .populate('createdBy', 'firstName lastName');

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    res.json(quiz);
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
});

// POST /api/quizzes - Create new quiz (Admin only)
router.post('/quizzes', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        type: { type: "string" },
        specialty: { type: "string" },
        duration: { type: "number" },
        passingScore: { type: "number" },
        maxAttempts: { type: "number" },
        questions: { type: "array" },
        randomizeQuestions: { type: "boolean" },
        randomizeChoices: { type: "boolean" },
        showCorrectAnswers: { type: "boolean" }
      }
    }}}
  } */
  try {
    const {
      name,
      description,
      type,
      specialty,
      duration,
      passingScore,
      maxAttempts,
      questions,
      randomizeQuestions,
      randomizeChoices,
      showCorrectAnswers,
    } = req.body;

    const quiz = new Quiz({
      name,
      description,
      type,
      specialty,
      duration,
      passingScore,
      maxAttempts,
      questions,
      randomizeQuestions,
      randomizeChoices,
      showCorrectAnswers,
      createdBy: req.user._id,
    });

    await quiz.save();

    res.status(201).json(quiz);
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({ error: 'Failed to create quiz' });
  }
});

// PUT /api/quizzes/:id - Update quiz
router.put('/quizzes/:id', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        type: { type: "string" },
        specialty: { type: "string" },
        duration: { type: "number" },
        passingScore: { type: "number" },
        maxAttempts: { type: "number" },
        questions: { type: "array" },
        randomizeQuestions: { type: "boolean" },
        randomizeChoices: { type: "boolean" },
        showCorrectAnswers: { type: "boolean" }
      }
    }}}
  } */
  try {
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    res.json(quiz);
  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({ error: 'Failed to update quiz' });
  }
});

// DELETE /api/quizzes/:id - Delete quiz
router.delete('/quizzes/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ error: 'Failed to delete quiz' });
  }
});

// ==================== QUESTION MANAGEMENT (Admin) ====================

// GET /api/questions - List all questions (staff only — includes correct answers)
router.get('/questions', authenticateToken, requireRole('admin', 'pedagogy', 'director', 'staff'), async (req, res) => {
  try {
    const { category, difficulty, type, search } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (type) filter.type = type;
    if (search) filter.text = { $regex: escapeRegex(search), $options: 'i' };

    const questions = await Question.find(filter)
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json(questions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// POST /api/questions - Create new question
router.post('/questions', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        text: { type: "string" },
        type: { type: "string" },
        category: { type: "string" },
        difficulty: { type: "string" },
        points: { type: "number" },
        choices: { type: "array" }
      }
    }}}
  } */
  try {
    const question = new Question({
      ...req.body,
      createdBy: req.user._id,
    });

    await question.save();

    res.status(201).json(question);
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(400).json({ error: error.message || 'Failed to create question' });
  }
});

// PUT /api/questions/:id - Update question
router.put('/questions/:id', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        text: { type: "string" },
        type: { type: "string" },
        category: { type: "string" },
        difficulty: { type: "string" },
        points: { type: "number" },
        choices: { type: "array" }
      }
    }}}
  } */
  try {
    const question = await Question.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(400).json({ error: error.message || 'Failed to update question' });
  }
});

// DELETE /api/questions/:id - Delete question
router.delete('/questions/:id', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

// POST /api/questions/bulk - Create multiple questions
router.post('/questions/bulk', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        questions: { type: "array", items: { type: "object" } }
      }
    }}}
  } */
  try {
    const { questions } = req.body;

    const createdQuestions = await Question.insertMany(
      questions.map(q => ({
        ...q,
        createdBy: req.user._id,
      }))
    );

    res.status(201).json({
      count: createdQuestions.length,
      questions: createdQuestions,
    });
  } catch (error) {
    console.error('Error creating bulk questions:', error);
    res.status(400).json({ error: error.message || 'Failed to create questions' });
  }
});

// POST /api/questions/import - Import questions from CSV
router.post('/questions/import', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), requireRight('import_export'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        csvContent: { type: "string" }
      }
    }}}
  } */
  try {
    console.log('🔍 Import request - User:', req.user);
    const { csvContent } = req.body;

    if (!csvContent) {
      return res.status(400).json({ error: 'CSV content is required' });
    }

    const result = await importQuestionsFromCSV(csvContent, req.user._id);

    if (!result.success) {
      return res.status(400).json({
        error: 'Import failed',
        errors: result.errors,
      });
    }

    res.status(201).json({
      message: `Successfully imported ${result.imported} questions`,
      imported: result.imported,
      questions: result.questions,
    });
  } catch (error) {
    console.error('Error importing questions:', error);
    res.status(500).json({ error: 'Failed to import questions' });
  }
});

// GET /api/questions/export - Export questions to CSV
router.get('/questions/export', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), requireRight('import_export'), async (req, res) => {
  try {
    const { category, difficulty, quizId } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;

    let questions;

    if (quizId) {
      // Export questions from a specific quiz
      const quiz = await Quiz.findById(quizId).populate('questions');
      if (!quiz) {
        return res.status(404).json({ error: 'Quiz not found' });
      }
      questions = quiz.questions;
    } else {
      // Export all questions (with optional filters)
      questions = await Question.find(filter);
    }

    const csvContent = exportQuestionsToCSV(questions);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="questions-${Date.now()}.csv"`);
    res.send(csvContent);
  } catch (error) {
    console.error('Error exporting questions:', error);
    res.status(500).json({ error: 'Failed to export questions' });
  }
});

// ==================== CANDIDATE PORTAL ====================

// GET /api/candidate/quizzes/:id - Get quiz for candidate (authenticated)
router.get('/candidate/quizzes/:id', authenticateToken, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .select('name description type specialty duration passingScore')
      .populate({
        path: 'questions',
        select: 'text type choices'
      });

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Manually remove isCorrect from choices
    const quizObj = quiz.toObject();
    if (quizObj.questions) {
      quizObj.questions = quizObj.questions.map(q => ({
        ...q,
        choices: q.choices ? q.choices.map(c => ({
          _id: c._id,
          text: c.text
        })) : []
      }));
    }

    res.json(quizObj);
  } catch (error) {
    console.error('Error fetching quiz for candidate:', error);
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
});

// POST /api/candidate/quizzes/:id/start - Start quiz session for candidate (authenticated)
router.post('/candidate/quizzes/:id/start', authenticateToken, async (req, res) => {
  // #swagger.requestBody = false
  try {
    const quizId = req.params.id;

    // Get quiz
    const quiz = await Quiz.findById(quizId).populate('questions');

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Find candidate by authenticated user's email
    let candidate = await Candidate.findOne({ email: req.user.email });

    if (!candidate) {
      // Create candidate record if doesn't exist
      candidate = new Candidate({
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        stage: 'lead',
        source: 'candidate_portal',
        year: new Date().getFullYear(),
      });
      await candidate.save();
    }

    // Create new test session (no attempt limit for public portal)
    const expiresAt = new Date(Date.now() + quiz.duration * 1000);

    // Randomize questions if enabled
    let questions = [...quiz.questions];
    if (quiz.randomizeQuestions) {
      questions = questions.sort(() => Math.random() - 0.5);
    }

    // Randomize choices if enabled
    if (quiz.randomizeChoices) {
      questions = questions.map(q => ({
        ...q.toObject(),
        choices: [...q.choices].sort(() => Math.random() - 0.5),
      }));
    }

    const session = new TestSession({
      candidate: candidate._id,
      quiz: quizId,
      expiresAt,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    await session.save();

    // Don't send correct answers to client
    const questionsForClient = questions.map(q => ({
      _id: q._id,
      text: q.text,
      type: q.type,
      choices: q.choices.map(c => ({
        _id: c._id,
        text: c.text,
      })),
    }));

    res.status(201).json({
      session: {
        _id: session._id,
        expiresAt: session.expiresAt,
        timeRemaining: session.getTimeRemaining(),
      },
      quiz: {
        _id: quiz._id,
        name: quiz.name,
        duration: quiz.duration,
        questionCount: questions.length,
      },
      questions: questionsForClient,
    });
  } catch (error) {
    console.error('Error starting candidate quiz:', error);
    res.status(500).json({ error: 'Failed to start quiz' });
  }
});

// PUT /api/candidate/sessions/:sessionId/answer - Save answer for candidate (authenticated)
router.put('/candidate/sessions/:sessionId/answer', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        questionId: { type: "string" },
        selectedChoices: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const { sessionId } = req.params;
    const { questionId, selectedChoices } = req.body;

    const session = await TestSession.findById(sessionId).populate('candidate');

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Verify session belongs to authenticated user
    if (session.candidate.email !== req.user.email) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!session.isActive()) {
      return res.status(403).json({ error: 'Session is no longer active' });
    }

    // Find existing answer or create new one
    const existingAnswerIndex = session.answers.findIndex(
      a => a.question.toString() === questionId
    );

    const answerData = {
      question: questionId,
      selectedChoices,
      answeredAt: new Date(),
    };

    if (existingAnswerIndex !== -1) {
      session.answers[existingAnswerIndex] = answerData;
    } else {
      session.answers.push(answerData);
    }

    await session.save();

    res.json({
      message: 'Answer saved',
      answeredCount: session.getAnsweredCount(),
      timeRemaining: session.getTimeRemaining(),
    });
  } catch (error) {
    console.error('Error saving answer:', error);
    res.status(500).json({ error: 'Failed to save answer' });
  }
});

// POST /api/candidate/sessions/:sessionId/submit - Submit test for candidate (authenticated)
router.post('/candidate/sessions/:sessionId/submit', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        quizType: { type: "string", description: "english or technical" }
      }
    }}}
  } */
  try {
    const { sessionId } = req.params;
    const { quizType } = req.body; // 'english' or 'technical'

    const session = await TestSession.findById(sessionId)
      .populate('quiz')
      .populate('answers.question')
      .populate('candidate');

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Verify session belongs to authenticated user
    if (session.candidate.email !== req.user.email) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (session.status === 'submitted') {
      return res.status(400).json({ error: 'Test already submitted' });
    }

    // Mark session as submitted
    session.status = 'submitted';
    session.submittedAt = new Date();
    await session.save();

    // Get all questions from the quiz to properly count total
    const allQuestions = await session.quiz.populate('questions');
    const totalQuestionsInQuiz = allQuestions.questions.length;

    // Calculate score
    let correctAnswers = 0;
    let totalPoints = 0;
    let earnedPoints = 0;
    const detailedAnswers = [];

    // Process all questions (not just answered ones)
    for (const question of allQuestions.questions) {
      const answer = session.answers.find(a => a.question._id.toString() === question._id.toString());

      totalPoints += question.points || 1;

      if (answer) {
        const isCorrect = question.checkAnswer(answer.selectedChoices);

        if (isCorrect) {
          correctAnswers++;
          earnedPoints += question.points || 1;
        }

        detailedAnswers.push({
          question: question._id,
          selectedChoices: answer.selectedChoices,
          isCorrect,
          points: isCorrect ? (question.points || 1) : 0,
        });
      } else {
        // Question not answered
        detailedAnswers.push({
          question: question._id,
          selectedChoices: [],
          isCorrect: false,
          points: 0,
        });
      }
    }

    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    const passed = score >= session.quiz.passingScore;

    // Calculate time spent
    const timeSpent = Math.floor((session.submittedAt - session.startedAt) / 1000);

    // Create test result
    const result = new TestResult({
      candidate: session.candidate._id,
      quiz: session.quiz._id,
      session: session._id,
      score: Math.round(score * 10) / 10,
      correctAnswers,
      totalQuestions: totalQuestionsInQuiz,
      passed,
      timeSpent,
      attemptNumber: 1,
      answers: detailedAnswers,
    });

    await result.save();

    // Update candidate stage based on quiz type (non-blocking admission process)
    const candidate = session.candidate;

    if (quizType === 'english') {
      // Test d'anglais complété - passer au test technique
      candidate.stage = 'tests_sent';
      candidate.englishLevel = score >= 90 ? 'advanced' : score >= 70 ? 'intermediate' : 'basic';
    } else if (quizType === 'technical') {
      // Test technique complété - tous les tests sont passés, en attente de décision pédagogique
      candidate.stage = 'tests_passed';
    }

    // Add quiz result to candidate (with resultId for detailed answers)
    candidate.quizResults.push({
      quizId: session.quiz._id,
      completedAt: session.submittedAt,
      score: result.score,
      maxScore: 100,
      passed: result.passed,
      data: {
        quizType,
        timeSpent,
        attemptNumber: 1,
        resultId: result._id.toString(), // Link to TestResult for detailed answers
      },
    });

    await candidate.save();

    res.json({
      result: {
        _id: result._id,
        score: result.score,
        correctAnswers: result.correctAnswers,
        totalQuestions: result.totalQuestions,
        passed: result.passed,
        timeSpent: result.timeSpent,
      },
      candidateStage: candidate.stage,
    });
  } catch (error) {
    console.error('Error submitting candidate test:', error);
    res.status(500).json({ error: 'Failed to submit test' });
  }
});

// ==================== TEST TAKING (Candidate) ====================

// GET /api/tests/available - Get available tests for candidate
router.get('/tests/available', authenticateToken, async (req, res) => {
  try {
    // Get published quizzes
    const quizzes = await Quiz.find({ status: 'published' })
      .select('name description type specialty duration passingScore maxAttempts');

    // Get candidate's previous attempts
    const candidateId = req.user._id;
    const results = await TestResult.find({ candidate: candidateId });

    // Add attempt info to each quiz
    const quizzesWithAttempts = quizzes.map(quiz => {
      const attempts = results.filter(r => r.quiz.toString() === quiz._id.toString());
      const lastAttempt = attempts.sort((a, b) => b.completedAt - a.completedAt)[0];

      return {
        ...quiz.toObject(),
        attempts: attempts.length,
        maxAttempts: quiz.maxAttempts,
        canRetake: attempts.length < quiz.maxAttempts,
        lastAttempt: lastAttempt ? {
          score: lastAttempt.score,
          passed: lastAttempt.passed,
          completedAt: lastAttempt.completedAt,
        } : null,
      };
    });

    res.json(quizzesWithAttempts);
  } catch (error) {
    console.error('Error fetching available tests:', error);
    res.status(500).json({ error: 'Failed to fetch available tests' });
  }
});

// POST /api/tests/start - Start a test session
router.post('/tests/start', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        quizId: { type: "string" }
      }
    }}}
  } */
  try {
    const { quizId } = req.body;
    const candidateId = req.user._id;

    // Get quiz
    const quiz = await Quiz.findById(quizId).populate('questions');

    if (!quiz || quiz.status !== 'published') {
      return res.status(404).json({ error: 'Quiz not found or not available' });
    }

    // Check if candidate has remaining attempts
    const previousAttempts = await TestResult.countDocuments({
      candidate: candidateId,
      quiz: quizId,
    });

    if (previousAttempts >= quiz.maxAttempts) {
      return res.status(403).json({ error: 'Maximum attempts reached' });
    }

    // Check if there's an active session
    const existingSession = await TestSession.findOne({
      candidate: candidateId,
      quiz: quizId,
      status: 'in-progress',
    });

    if (existingSession && existingSession.isActive()) {
      return res.json({
        session: existingSession,
        message: 'Resuming existing session',
      });
    }

    // Create new test session
    const expiresAt = new Date(Date.now() + quiz.duration * 1000);

    // Randomize questions if enabled
    let questions = [...quiz.questions];
    if (quiz.randomizeQuestions) {
      questions = questions.sort(() => Math.random() - 0.5);
    }

    // Randomize choices if enabled
    if (quiz.randomizeChoices) {
      questions = questions.map(q => ({
        ...q.toObject(),
        choices: [...q.choices].sort(() => Math.random() - 0.5),
      }));
    }

    const session = new TestSession({
      candidate: candidateId,
      quiz: quizId,
      expiresAt,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    await session.save();

    // Don't send correct answers to client
    const questionsForClient = questions.map(q => ({
      _id: q._id,
      text: q.text,
      type: q.type,
      choices: q.choices.map(c => ({
        _id: c._id,
        text: c.text,
      })),
    }));

    res.status(201).json({
      session: {
        _id: session._id,
        expiresAt: session.expiresAt,
        timeRemaining: session.getTimeRemaining(),
      },
      quiz: {
        _id: quiz._id,
        name: quiz.name,
        duration: quiz.duration,
        questionCount: questions.length,
      },
      questions: questionsForClient,
    });
  } catch (error) {
    console.error('Error starting test:', error);
    res.status(500).json({ error: 'Failed to start test' });
  }
});

// PUT /api/tests/:sessionId/answer - Save answer
router.put('/tests/:sessionId/answer', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        questionId: { type: "string" },
        selectedChoices: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const { sessionId } = req.params;
    const { questionId, selectedChoices } = req.body;
    const candidateId = req.user._id;

    const session = await TestSession.findOne({
      _id: sessionId,
      candidate: candidateId,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (!session.isActive()) {
      return res.status(403).json({ error: 'Session is no longer active' });
    }

    // Find existing answer or create new one
    const existingAnswerIndex = session.answers.findIndex(
      a => a.question.toString() === questionId
    );

    const answerData = {
      question: questionId,
      selectedChoices,
      answeredAt: new Date(),
    };

    if (existingAnswerIndex !== -1) {
      session.answers[existingAnswerIndex] = answerData;
    } else {
      session.answers.push(answerData);
    }

    await session.save();

    res.json({
      message: 'Answer saved',
      answeredCount: session.getAnsweredCount(),
      timeRemaining: session.getTimeRemaining(),
    });
  } catch (error) {
    console.error('Error saving answer:', error);
    res.status(500).json({ error: 'Failed to save answer' });
  }
});

// POST /api/tests/:sessionId/submit - Submit test
router.post('/tests/:sessionId/submit', authenticateToken, async (req, res) => {
  // #swagger.requestBody = false
  try {
    const { sessionId } = req.params;
    const candidateId = req.user._id;

    const session = await TestSession.findOne({
      _id: sessionId,
      candidate: candidateId,
    }).populate('quiz').populate('answers.question');

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.status === 'submitted') {
      return res.status(400).json({ error: 'Test already submitted' });
    }

    // Mark session as submitted
    session.status = 'submitted';
    session.submittedAt = new Date();
    await session.save();

    // Get all questions from the quiz to properly count total
    const allQuestions = await session.quiz.populate('questions');
    const totalQuestionsInQuiz = allQuestions.questions.length;

    // Calculate score
    let correctAnswers = 0;
    let totalPoints = 0;
    let earnedPoints = 0;
    const detailedAnswers = [];
    const categoryBreakdown = {};

    // Process all questions (not just answered ones)
    for (const question of allQuestions.questions) {
      const answer = session.answers.find(a => a.question._id.toString() === question._id.toString());

      totalPoints += question.points || 1;

      // Category breakdown
      const category = question.category || 'uncategorized';
      if (!categoryBreakdown[category]) {
        categoryBreakdown[category] = { correct: 0, total: 0 };
      }
      categoryBreakdown[category].total++;

      if (answer) {
        const isCorrect = question.checkAnswer(answer.selectedChoices);

        if (isCorrect) {
          correctAnswers++;
          earnedPoints += question.points || 1;
          categoryBreakdown[category].correct++;
        }

        detailedAnswers.push({
          question: question._id,
          selectedChoices: answer.selectedChoices,
          isCorrect,
          points: isCorrect ? (question.points || 1) : 0,
        });
      } else {
        // Question not answered
        detailedAnswers.push({
          question: question._id,
          selectedChoices: [],
          isCorrect: false,
          points: 0,
        });
      }
    }

    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    const passed = score >= session.quiz.passingScore;

    // Get attempt number
    const previousAttempts = await TestResult.countDocuments({
      candidate: candidateId,
      quiz: session.quiz._id,
    });

    // Calculate time spent
    const timeSpent = Math.floor((session.submittedAt - session.startedAt) / 1000);

    // Create test result
    const result = new TestResult({
      candidate: candidateId,
      quiz: session.quiz._id,
      session: session._id,
      score: Math.round(score * 10) / 10,
      correctAnswers,
      totalQuestions: totalQuestionsInQuiz,
      passed,
      timeSpent,
      attemptNumber: previousAttempts + 1,
      answers: detailedAnswers,
      categoryBreakdown: Object.entries(categoryBreakdown).map(([category, data]) => ({
        category,
        correct: data.correct,
        total: data.total,
        percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100 * 10) / 10 : 0,
      })),
      suspiciousActivityCount: session.suspiciousActivity?.length || 0,
      flagged: (session.suspiciousActivity?.length || 0) > 5,
    });

    await result.save();

    // Update candidate record (with resultId for detailed answers)
    await Candidate.findByIdAndUpdate(candidateId, {
      $push: {
        quizResults: {
          quizId: session.quiz._id,
          completedAt: session.submittedAt,
          score: result.score,
          passed: result.passed,
          data: {
            timeSpent: result.timeSpent,
            attemptNumber: result.attemptNumber,
            resultId: result._id.toString(), // Link to TestResult for detailed answers
          },
        },
      },
    });

    res.json({
      result: {
        _id: result._id,
        score: result.score,
        correctAnswers: result.correctAnswers,
        totalQuestions: result.totalQuestions,
        passed: result.passed,
        timeSpent: result.timeSpent,
        attemptNumber: result.attemptNumber,
        gradeLetter: result.getGradeLetter(),
        performanceLevel: result.getPerformanceLevel(),
      },
      canRetake: result.attemptNumber < session.quiz.maxAttempts,
    });
  } catch (error) {
    console.error('Error submitting test:', error);
    res.status(500).json({ error: 'Failed to submit test' });
  }
});

// GET /api/tests/:sessionId/result - Get test result
router.get('/tests/:sessionId/result', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const candidateId = req.user._id;

    const result = await TestResult.findOne({
      session: sessionId,
      candidate: candidateId,
    }).populate('quiz', 'name showCorrectAnswers');

    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }

    // Populate questions if showing correct answers
    let detailedResult = result.toObject();

    if (result.quiz.showCorrectAnswers) {
      const populatedResult = await TestResult.findById(result._id)
        .populate('answers.question');

      detailedResult = populatedResult.toObject();
    }

    res.json(detailedResult);
  } catch (error) {
    console.error('Error fetching result:', error);
    res.status(500).json({ error: 'Failed to fetch result' });
  }
});

// POST /api/tests/:sessionId/flag - Flag suspicious activity
router.post('/tests/:sessionId/flag', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        type: { type: "string" }
      }
    }}}
  } */
  try {
    const { sessionId } = req.params;
    const { type } = req.body;
    const candidateId = req.user._id;

    const session = await TestSession.findOne({
      _id: sessionId,
      candidate: candidateId,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.suspiciousActivity.push({
      type,
      timestamp: new Date(),
    });

    await session.save();

    res.json({ message: 'Activity flagged' });
  } catch (error) {
    console.error('Error flagging activity:', error);
    res.status(500).json({ error: 'Failed to flag activity' });
  }
});

// ==================== CANDIDATE QUIZ DETAILS (Admin) ====================

// GET /api/candidates/:candidateId/quiz-results/:quizResultId - Get detailed quiz answers for a candidate
router.get('/candidates/:candidateId/quiz-results/:quizResultId', authenticateToken, requireRole(['admin', 'staff', 'director', 'admissions']), async (req, res) => {
  try {
    const { candidateId, quizResultId } = req.params;

    // Get the candidate
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Find the specific quiz result in candidate.quizResults
    const quizResult = candidate.quizResults.find(qr => qr._id.toString() === quizResultId);
    if (!quizResult) {
      return res.status(404).json({ error: 'Quiz result not found' });
    }

    // Get the detailed TestResult using resultId
    const resultId = quizResult.data?.resultId;
    if (!resultId) {
      return res.status(404).json({ error: 'Detailed result not found (missing resultId)' });
    }

    const testResult = await TestResult.findById(resultId)
      .populate('quiz', 'name type specialty')
      .populate({
        path: 'answers.question',
        select: 'text type choices category difficulty',
      });

    if (!testResult) {
      return res.status(404).json({ error: 'Test result not found' });
    }

    res.json({
      summary: quizResult,
      details: testResult,
      candidate: {
        _id: candidate._id,
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        email: candidate.email,
      },
    });
  } catch (error) {
    console.error('Error fetching candidate quiz details:', error);
    res.status(500).json({ error: 'Failed to fetch quiz details' });
  }
});

// GET /api/candidates/:candidateId/all-quiz-results - Get all detailed quiz results for a candidate
router.get('/candidates/:candidateId/all-quiz-results', authenticateToken, requireRole(['admin', 'staff', 'director', 'admissions']), async (req, res) => {
  try {
    const { candidateId } = req.params;

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Get all TestResults for this candidate
    const testResults = await TestResult.find({ candidate: candidateId })
      .populate('quiz', 'name type specialty')
      .populate({
        path: 'answers.question',
        select: 'text type choices category difficulty',
      })
      .sort({ completedAt: -1 });

    res.json({
      candidate: {
        _id: candidate._id,
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        email: candidate.email,
      },
      quizResults: candidate.quizResults,
      detailedResults: testResults,
    });
  } catch (error) {
    console.error('Error fetching all candidate quiz results:', error);
    res.status(500).json({ error: 'Failed to fetch quiz results' });
  }
});

// ==================== STATISTICS & REPORTS (Admin) ====================

// GET /api/tests/results - Get all test results (Admin)
router.get('/tests/results', authenticateToken, requireRole(['admin', 'pedagogy']), async (req, res) => {
  try {
    const { quizId, candidateId, passed } = req.query;
    const filter = {};

    if (quizId) filter.quiz = quizId;
    if (candidateId) filter.candidate = candidateId;
    if (passed !== undefined) filter.passed = passed === 'true';

    const results = await TestResult.find(filter)
      .populate('candidate', 'firstName lastName email')
      .populate('quiz', 'name type specialty')
      .sort({ completedAt: -1 });

    res.json(results);
  } catch (error) {
    console.error('Error fetching results:', error);
    res.status(500).json({ error: 'Failed to fetch results' });
  }
});

// GET /api/quizzes/:id/statistics - Get quiz statistics
router.get('/quizzes/:id/statistics', authenticateToken, requireRole(['admin', 'pedagogy']), async (req, res) => {
  try {
    const stats = await TestResult.getQuizStatistics(req.params.id);
    res.json(stats);
  } catch (error) {
    console.error('Error fetching quiz statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// GET /api/tests/results/:resultId - Get detailed test result (Admin)
router.get('/tests/results/:resultId', authenticateToken, requireRole(['admin', 'pedagogy', 'director', 'staff']), async (req, res) => {
  try {
    const result = await TestResult.findById(req.params.resultId)
      .populate('candidate', 'firstName lastName email')
      .populate('quiz', 'name showCorrectAnswers')
      .populate('answers.question');

    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }

    res.json(result);
  } catch (error) {
    console.error('Error fetching detailed result:', error);
    res.status(500).json({ error: 'Failed to fetch detailed result' });
  }
});

export default router;
