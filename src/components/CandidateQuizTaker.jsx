import React, { useState, useEffect, useRef } from 'react';
import { Clock, CheckCircle, XCircle, AlertCircle, ArrowRight, ArrowLeft, Send, GraduationCap, FileText } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getApiUrl } from '../config/api.js';

const API_BASE = getApiUrl();

export default function CandidateQuizTaker({ quizId, quizType, onComplete }) {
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
  const [existingResult, setExistingResult] = useState(null); // Quiz déjà complété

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
      // Vérifier si le candidat a déjà complété ce quiz
      const response = await fetch(`${API_BASE}/candidates?search=${user.email}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const candidates = await response.json();
        if (candidates.length > 0) {
          const candidate = candidates[0];
          const quizResult = candidate.quizResults?.find(qr => qr.quizId === quizId);

          if (quizResult) {
            console.log('✅ Quiz déjà complété, chargement des résultats:', quizResult);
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
      console.error('Erreur lors de la vérification des résultats:', err);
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
        throw new Error(errorData.error || 'Impossible de démarrer la session');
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

      // Mettre à jour le candidat dans le CRM
      try {
        // Calculer le temps passé (en secondes)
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

  if (loading && !quiz) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du test...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
          <div>
            <h3 className="text-red-900 font-semibold mb-1">Erreur</h3>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Show results if quiz already completed or just submitted
  if (submitted && result) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-indigo-200 rounded-2xl p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center bg-indigo-500">
            <CheckCircle className="text-white" size={40} />
          </div>

          <h3 className="text-2xl font-bold mb-2 text-indigo-900">
            Test complété ✓
          </h3>

          <p className="text-lg mb-6 text-indigo-700">
            Merci d'avoir passé ce test. Votre candidature est en cours d'analyse.
          </p>

          <div className="mt-6 space-y-4">
            <div className="bg-indigo-100 rounded-xl p-4 max-w-xl mx-auto">
              <p className="text-indigo-800 text-sm">
                ✅ Vous pouvez maintenant passer à l'étape suivante. Vous serez notifié par email du résultat de votre candidature.
              </p>
            </div>
            {onComplete && (
              <button
                onClick={() => onComplete({ quizType })}
                className="mx-auto flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-lg hover:shadow-xl"
              >
                Étape suivante
                <ArrowRight size={20} />
              </button>
            )}
          </div>
        </div>

        {quiz.showCorrectAnswers && result.detailedResults && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Correction détaillée</h4>
            <div className="space-y-4">
              {result.detailedResults.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border-2 ${
                    item.correct
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {item.correct ? (
                      <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
                    ) : (
                      <XCircle className="text-red-600 flex-shrink-0" size={20} />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">{item.question}</p>
                      {item.explanation && (
                        <p className="text-sm text-gray-600 italic">{item.explanation}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Show start screen before session starts
  if (!sessionStarted && quiz) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="text-indigo-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{quiz.name}</h2>
            {quiz.description && (
              <p className="text-gray-600">{quiz.description}</p>
            )}
          </div>

          <div className="bg-gray-50 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4">Informations sur le test</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Clock className="text-indigo-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-900">Durée</p>
                  <p className="text-sm text-gray-600">{Math.floor(quiz.duration / 60)} minutes</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="text-indigo-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-900">Nombre de questions</p>
                  <p className="text-sm text-gray-600">{quiz.questions?.length || 'Variable'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8">
            <h4 className="font-semibold text-blue-900 mb-2">Instructions</h4>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>• Une fois le test démarré, le chronomètre sera lancé</li>
              <li>• Répondez à toutes les questions avant la fin du temps imparti</li>
              <li>• Vous pouvez naviguer entre les questions</li>
              <li>• Assurez-vous d'avoir une connexion internet stable</li>
            </ul>
          </div>

          <button
            onClick={startSession}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Chargement...
              </>
            ) : (
              <>
                Démarrer le test
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  if (!currentQuestion) return null;

  const isMultipleChoice = currentQuestion.type === 'multiple-choice';
  const userAnswer = answers[currentQuestion._id] || [];

  return (
    <div className="space-y-6">
      {/* Header avec timer et progression */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold">{quiz.name}</h3>
            <p className="text-indigo-100 text-sm">{quiz.description}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-2xl font-bold mb-1">
              <Clock size={24} />
              <span className={timeRemaining < 60 ? 'text-red-300' : ''}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <p className="text-xs text-indigo-100">Temps restant</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Progression</span>
            <span>Question {currentQuestionIndex + 1} / {questions.length}</span>
          </div>
          <div className="w-full bg-indigo-500/30 rounded-full h-2">
            <div
              className="bg-white h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
              Question {currentQuestionIndex + 1}
            </span>
            <div className="flex gap-2">
              {currentQuestion.category && (
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  {currentQuestion.category}
                </span>
              )}
              <span className={`px-3 py-1 rounded-full text-sm ${
                currentQuestion.difficulty === 'easy'
                  ? 'bg-green-100 text-green-700'
                  : currentQuestion.difficulty === 'hard'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}>
                {currentQuestion.difficulty}
              </span>
            </div>
          </div>

          <h4 className="text-xl font-semibold text-gray-900 mb-6">
            {currentQuestion.text}
          </h4>

          {isMultipleChoice && (
            <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              ⚠️ Plusieurs réponses possibles
            </p>
          )}
        </div>

        {/* Choices */}
        <div className="space-y-3">
          {currentQuestion.choices.map((choice, idx) => {
            const isSelected = userAnswer.includes(idx);
            const choiceLabel = String.fromCharCode(65 + idx);

            return (
              <button
                key={idx}
                onClick={() => handleAnswerChange(currentQuestion._id, idx, isMultipleChoice)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {choiceLabel}
                  </div>
                  <span className={`flex-1 ${isSelected ? 'text-indigo-900 font-medium' : 'text-gray-700'}`}>
                    {choice.text}
                  </span>
                  {isSelected && (
                    <CheckCircle className="text-indigo-600" size={20} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
          className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft size={20} />
          Précédent
        </button>

        <div className="flex gap-2">
          {questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentQuestionIndex(idx)}
              className={`w-10 h-10 rounded-lg font-medium text-sm transition-all ${
                idx === currentQuestionIndex
                  ? 'bg-indigo-600 text-white'
                  : answers[questions[idx]._id]
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {currentQuestionIndex < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
          >
            Suivant
            <ArrowRight size={20} />
          </button>
        ) : (
          <button
            onClick={() => handleSubmit(false)}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50"
          >
            <Send size={20} />
            {loading ? 'Envoi...' : 'Soumettre'}
          </button>
        )}
      </div>

      {/* Warning if time running out */}
      {timeRemaining < 120 && timeRemaining > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
          <p className="text-amber-900 text-sm">
            ⏰ Attention ! Il vous reste moins de 2 minutes. Le test sera automatiquement soumis à la fin du temps imparti.
          </p>
        </div>
      )}

      {/* Modal de confirmation de soumission */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="text-indigo-600" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Soumettre le test ?
              </h3>
              <p className="text-gray-600">
                Une fois soumis, vous ne pourrez plus modifier vos réponses. Êtes-vous sûr de vouloir continuer ?
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                onClick={() => handleSubmit(true)}
                className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-lg"
              >
                Soumettre
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
