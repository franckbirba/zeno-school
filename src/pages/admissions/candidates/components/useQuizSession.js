import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../../../store/authStore';
import { getApiUrl } from '../../../../config/api.js';

const API_BASE = getApiUrl();

export default function useQuizSession({ quizId, quizType, onComplete }) {
  const { token, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quiz data
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);

  // Session
  const [sessionId, setSessionId] = useState(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [initialTime, setInitialTime] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Answers
  const [answers, setAnswers] = useState({});

  // Results
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [existingResult, setExistingResult] = useState(null); // Quiz deja complete

  const timerRef = useRef(null);

  useEffect(() => {
    checkExistingResult();
    loadQuizInfo();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizId]);

  useEffect(() => {
    if (timeRemaining > 0 && !submitted) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmit(true); // Auto-submit when time expires
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timerRef.current);
    }
  }, [timeRemaining, submitted]);

  const checkExistingResult = async () => {
    try {
      // Verifier si le candidat a deja complete ce quiz
      const response = await fetch(`${API_BASE}/candidates?search=${user.email}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const candidates = await response.json();
        if (candidates.length > 0) {
          const candidate = candidates[0];
          const quizResult = candidate.quizResults?.find(qr => qr.quizId === quizId);

          if (quizResult) {
            setExistingResult(quizResult);
            setSubmitted(true);
            setResult({
              score: quizResult.score,
              maxScore: quizResult.maxScore,
              passed: quizResult.passed,
              percentage: Math.round((quizResult.score / quizResult.maxScore) * 100)
            });
          }
        }
      }
    } catch (err) {
      console.error('Erreur lors de la verification des resultats:', err);
    }
  };

  const loadQuizInfo = async () => {
    try {
      setLoading(true);

      // Load quiz info only (without starting session)
      const quizResponse = await fetch(`${API_BASE}/candidate/quizzes/${quizId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!quizResponse.ok) {
        throw new Error('Impossible de charger le quiz');
      }

      const quizData = await quizResponse.json();
      setQuiz(quizData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startSession = async () => {
    try {
      setLoading(true);

      // Start quiz session
      const sessionResponse = await fetch(`${API_BASE}/candidate/quizzes/${quizId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      if (!sessionResponse.ok) {
        const errorData = await sessionResponse.json();
        throw new Error(errorData.error || 'Impossible de demarrer la session');
      }

      const sessionData = await sessionResponse.json();
      setSessionId(sessionData.session._id);
      setQuestions(sessionData.questions); // Use shuffled questions from session
      setTimeRemaining(sessionData.session.timeRemaining); // FIXED: use session.timeRemaining
      setInitialTime(sessionData.session.timeRemaining); // Store initial time for calculating time spent
      setSessionStarted(true);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = async (questionId, choiceIndex, isMultiple = false) => {
    let newAnswers;

    setAnswers(prev => {
      if (isMultiple) {
        // For multiple choice, toggle the choice
        const currentAnswers = prev[questionId] || [];
        if (currentAnswers.includes(choiceIndex)) {
          newAnswers = currentAnswers.filter(idx => idx !== choiceIndex);
          return {
            ...prev,
            [questionId]: newAnswers
          };
        } else {
          newAnswers = [...currentAnswers, choiceIndex];
          return {
            ...prev,
            [questionId]: newAnswers
          };
        }
      } else {
        // For single choice, replace the answer
        newAnswers = [choiceIndex];
        return {
          ...prev,
          [questionId]: newAnswers
        };
      }
    });

    // Save answer to server
    try {
      const question = questions.find(q => q._id === questionId);
      const selectedChoices = newAnswers.map(idx => question.choices[idx]._id);

      await fetch(`${API_BASE}/candidate/sessions/${sessionId}/answer`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          questionId,
          selectedChoices
        })
      });
    } catch (error) {
      console.error('Error saving answer:', error);
      // Continue anyway - answers are saved in state
    }
  };

  const handleSubmit = async (autoSubmit = false) => {
    if (!autoSubmit) {
      setShowConfirmModal(true);
      return;
    }

    setShowConfirmModal(false);

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/candidate/sessions/${sessionId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ quizType: quiz.type })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la soumission');
      }

      const resultData = await response.json();
      setResult(resultData.result);
      setSubmitted(true);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      // Mettre a jour le candidat dans le CRM
      try {
        // Calculer le temps passe (en secondes)
        const timeSpent = initialTime - timeRemaining;

        await fetch(`${API_BASE}/candidates/quiz-completed`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: user.email,
            quizType: quizType || 'english',
            quizId: quizId,
            score: resultData.result.score,
            passed: resultData.result.passed,
            resultId: resultData.result._id,
            timeSpent: timeSpent
          })
        });
      } catch (updateError) {
        console.error('Error updating candidate:', updateError);
      }

      // Call parent callback after a short delay
      setTimeout(() => {
        if (onComplete) {
          onComplete({
            score: resultData.result.score,
            passed: resultData.result.passed,
            resultId: resultData.result._id,
            quizType: quizType || 'english'
          });
        }
      }, 3000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    const answeredCount = Object.keys(answers).length;
    return Math.round((answeredCount / questions.length) * 100);
  };

  return {
    // State
    loading,
    error,
    quiz,
    questions,
    sessionId,
    sessionStarted,
    timeRemaining,
    initialTime,
    currentQuestionIndex,
    answers,
    submitted,
    result,
    showConfirmModal,
    existingResult,

    // Setters (only those used directly in JSX)
    setCurrentQuestionIndex,
    setShowConfirmModal,

    // Handlers
    startSession,
    handleAnswerChange,
    handleSubmit,
    formatTime,
    getProgress,
  };
}
