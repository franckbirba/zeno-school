import React, { useState, useEffect, useRef } from 'react';
import { Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight, ArrowLeft, Send, GraduationCap, FileText } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { getApiUrl } from '../../../../config/api.js';
import { Card, Button, Badge, Modal, Alert, LoadingState, ProgressBar } from '../../../../components/ui';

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
            console.log('Quiz deja complete, chargement des resultats:', quizResult);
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

  if (loading && !quiz) {
    return <LoadingState message="Chargement du test..." />;
  }

  if (error) {
    return (
      <Alert variant="error" title="Erreur">
        {error}
      </Alert>
    );
  }

  // Show results if quiz already completed or just submitted
  if (submitted && result) {
    return (
      <div className="space-y-6">
        <Card className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center bg-primary-500">
            <CheckCircle className="text-white" size={40} strokeWidth={1.75} />
          </div>

          <h3 className="text-2xl font-bold mb-2 text-gray-900">
            Test complete
          </h3>

          <p className="text-gray-500 mb-6">
            Merci d'avoir passe ce test. Votre candidature est en cours d'analyse.
          </p>

          <div className="mt-6 space-y-4">
            <Alert variant="success">
              Vous pouvez maintenant passer a l'etape suivante. Vous serez notifie par email du resultat de votre candidature.
            </Alert>
            {onComplete && (
              <Button
                onClick={() => onComplete({ quizType })}
                icon={ArrowRight}
                iconPosition="right"
                size="lg"
              >
                Etape suivante
              </Button>
            )}
          </div>
        </Card>

        {quiz.showCorrectAnswers && result.detailedResults && (
          <Card>
            <h4 className="font-semibold text-gray-900 mb-4">Correction detaillee</h4>
            <div className="space-y-4">
              {result.detailedResults.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl ${
                    item.correct
                      ? 'bg-emerald-500/10'
                      : 'bg-red-500/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {item.correct ? (
                      <CheckCircle className="text-emerald-600 flex-shrink-0" size={20} strokeWidth={1.75} />
                    ) : (
                      <XCircle className="text-red-600 flex-shrink-0" size={20} strokeWidth={1.75} />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">{item.question}</p>
                      {item.explanation && (
                        <p className="text-sm text-gray-500 italic">{item.explanation}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  // Show start screen before session starts
  if (!sessionStarted && quiz) {
    return (
      <Card>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="text-primary-600" size={32} strokeWidth={1.75} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{quiz.name}</h2>
            {quiz.description && (
              <p className="text-gray-500">{quiz.description}</p>
            )}
          </div>

          <div className="bg-gray-100 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4">Informations sur le test</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Clock className="text-primary-600 flex-shrink-0 mt-1" size={20} strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-medium text-gray-900">Duree</p>
                  <p className="text-sm text-gray-500">{Math.floor(quiz.duration / 60)} minutes</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="text-primary-600 flex-shrink-0 mt-1" size={20} strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-medium text-gray-900">Nombre de questions</p>
                  <p className="text-sm text-gray-500">{quiz.questions?.length || 'Variable'}</p>
                </div>
              </div>
            </div>
          </div>

          <Alert variant="info" className="mb-8">
            <h4 className="font-semibold mb-2">Instructions</h4>
            <ul className="text-sm space-y-2">
              <li>Une fois le test demarre, le chronometre sera lance</li>
              <li>Repondez a toutes les questions avant la fin du temps imparti</li>
              <li>Vous pouvez naviguer entre les questions</li>
              <li>Assurez-vous d'avoir une connexion internet stable</li>
            </ul>
          </Alert>

          <Button
            onClick={startSession}
            loading={loading}
            icon={ArrowRight}
            iconPosition="right"
            size="lg"
            className="w-full"
          >
            Demarrer le test
          </Button>
        </div>
      </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  if (!currentQuestion) return null;

  const isMultipleChoice = currentQuestion.type === 'multiple-choice';
  const userAnswer = answers[currentQuestion._id] || [];

  return (
    <div className="space-y-6">
      {/* Header with timer and progress */}
      <Card className="bg-primary-500 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-white">{quiz.name}</h3>
            <p className="text-primary-100 text-sm">{quiz.description}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-2xl font-bold mb-1">
              <Clock size={24} strokeWidth={1.75} />
              <span className={timeRemaining < 60 ? 'text-red-300' : ''}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <p className="text-xs text-primary-100">Temps restant</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Progression</span>
            <span>Question {currentQuestionIndex + 1} / {questions.length}</span>
          </div>
          <div className="w-full bg-primary-400/30 rounded-full h-2">
            <div
              className="bg-white h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Question */}
      <Card>
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Badge variant="info" size="lg">
              Question {currentQuestionIndex + 1}
            </Badge>
            <div className="flex gap-2">
              {currentQuestion.category && (
                <Badge variant="default" size="lg">
                  {currentQuestion.category}
                </Badge>
              )}
              <Badge
                variant={
                  currentQuestion.difficulty === 'easy'
                    ? 'success'
                    : currentQuestion.difficulty === 'hard'
                    ? 'error'
                    : 'warning'
                }
                size="lg"
              >
                {currentQuestion.difficulty}
              </Badge>
            </div>
          </div>

          <h4 className="text-xl font-semibold text-gray-900 mb-6">
            {currentQuestion.text}
          </h4>

          {isMultipleChoice && (
            <Alert variant="warning" className="mb-4">
              Plusieurs reponses possibles
            </Alert>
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
                className={`w-full text-left p-4 rounded-xl transition-all ${
                  isSelected
                    ? 'bg-primary-500/10 ring-2 ring-primary-500'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    isSelected
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {choiceLabel}
                  </div>
                  <span className={`flex-1 ${isSelected ? 'text-gray-900 font-medium' : 'text-gray-700'}`}>
                    {choice.text}
                  </span>
                  {isSelected && (
                    <CheckCircle className="text-primary-600" size={20} strokeWidth={1.75} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
          variant="secondary"
          icon={ArrowLeft}
        >
          Precedent
        </Button>

        <div className="flex gap-2">
          {questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentQuestionIndex(idx)}
              className={`w-10 h-10 rounded-xl font-medium text-sm transition-all ${
                idx === currentQuestionIndex
                  ? 'bg-primary-500 text-white'
                  : answers[questions[idx]._id]
                  ? 'bg-emerald-500/10 text-emerald-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {currentQuestionIndex < questions.length - 1 ? (
          <Button
            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
            icon={ArrowRight}
            iconPosition="right"
          >
            Suivant
          </Button>
        ) : (
          <Button
            onClick={() => handleSubmit(false)}
            loading={loading}
            icon={Send}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            Soumettre
          </Button>
        )}
      </div>

      {/* Warning if time running out */}
      {timeRemaining < 120 && timeRemaining > 0 && (
        <Alert variant="warning" icon={AlertTriangle}>
          Attention ! Il vous reste moins de 2 minutes. Le test sera automatiquement soumis a la fin du temps imparti.
        </Alert>
      )}

      {/* Confirmation modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Soumettre le test ?"
        subtitle="Une fois soumis, vous ne pourrez plus modifier vos reponses. Etes-vous sur de vouloir continuer ?"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowConfirmModal(false)}
            >
              Annuler
            </Button>
            <Button
              onClick={() => handleSubmit(true)}
            >
              Soumettre
            </Button>
          </>
        }
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="text-primary-600" size={32} strokeWidth={1.75} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
