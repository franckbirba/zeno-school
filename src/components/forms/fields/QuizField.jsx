import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight, ArrowLeft,
  Send, GraduationCap, FileText, Trophy, Timer, BarChart3
} from 'lucide-react';
import {
  Card, Button, Badge, Alert, LoadingState, Text, Modal
} from '../../ui';
import { getApiUrl } from '../../../config/api.js';
import { useAuthStore } from '../../../store/authStore';

const API_BASE = getApiUrl();

/**
 * QuizField — embeds a quiz-taking experience inside the form builder/renderer.
 *
 * Props (standard field-component contract):
 *   field    — field config object; field.quizId is the quiz to load
 *   value    — null if not completed, or { score, passed, timeSpent, percentage, ... }
 *   onChange — called with the result object when the quiz is completed
 *   error    — validation error string (optional)
 *   disabled — disables the quiz start
 */
export default function QuizField({ field, value, onChange, error, disabled }) {
  const { token } = useAuthStore();

  // Quiz metadata
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Session state
  const [sessionId, setSessionId] = useState(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [initialTime, setInitialTime] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const timerRef = useRef(null);

  // If value already exists, show results directly
  const completed = !!(value && value.score !== undefined);

  // ─── Load quiz info on mount ──────────────────────────────────
  useEffect(() => {
    if (!field.quizId) return;
    loadQuizInfo();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [field.quizId]);

  // ─── Timer ────────────────────────────────────────────────────
  useEffect(() => {
    if (timeRemaining > 0 && sessionStarted && !submitted) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmit(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [timeRemaining, sessionStarted, submitted]);

  const loadQuizInfo = async () => {
    try {
      setLoadingQuiz(true);
      setLoadError(null);
      const res = await fetch(`${API_BASE}/candidate/quizzes/${field.quizId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Impossible de charger le quiz');
      const data = await res.json();
      setQuiz(data);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const startSession = async () => {
    try {
      setLoadingQuiz(true);
      const res = await fetch(`${API_BASE}/candidate/quizzes/${field.quizId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Impossible de demarrer la session');
      }
      const data = await res.json();
      setSessionId(data.session._id);
      setQuestions(data.questions);
      setTimeRemaining(data.session.timeRemaining);
      setInitialTime(data.session.timeRemaining);
      setSessionStarted(true);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleAnswerChange = useCallback(async (questionId, choiceIndex, isMultiple = false) => {
    let newAnswers;
    setAnswers(prev => {
      if (isMultiple) {
        const current = prev[questionId] || [];
        newAnswers = current.includes(choiceIndex)
          ? current.filter(idx => idx !== choiceIndex)
          : [...current, choiceIndex];
      } else {
        newAnswers = [choiceIndex];
      }
      return { ...prev, [questionId]: newAnswers };
    });

    // Persist answer server-side
    try {
      const question = questions.find(q => q._id === questionId);
      const selectedChoices = newAnswers.map(idx => question.choices[idx]._id);
      await fetch(`${API_BASE}/candidate/sessions/${sessionId}/answer`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ questionId, selectedChoices }),
      });
    } catch (e) {
      console.error('Error saving answer:', e);
    }
  }, [questions, sessionId, token]);

  const handleSubmit = async (autoSubmit = false) => {
    if (!autoSubmit) {
      setShowConfirmModal(true);
      return;
    }
    setShowConfirmModal(false);

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE}/candidate/sessions/${sessionId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ quizType: quiz.type }),
      });
      if (!res.ok) throw new Error('Erreur lors de la soumission');

      const data = await res.json();
      const timeSpent = initialTime - timeRemaining;
      const resultData = {
        score: data.result.score,
        maxScore: data.result.maxScore,
        passed: data.result.passed,
        percentage: data.result.maxScore
          ? Math.round((data.result.score / data.result.maxScore) * 100)
          : 0,
        timeSpent,
        resultId: data.result._id,
        detailedResults: data.result.detailedResults || null,
      };

      setResult(resultData);
      setSubmitted(true);
      if (timerRef.current) clearInterval(timerRef.current);

      // Propagate result to parent form
      if (onChange) onChange(resultData);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (!questions.length) return 0;
    return Math.round((Object.keys(answers).length / questions.length) * 100);
  };

  // ═════════════════════════════════════════════════════════════════
  //  RENDER: already completed (value exists)
  // ═════════════════════════════════════════════════════════════════
  if (completed) {
    return (
      <div className="space-y-3">
        <Card className="bg-[var(--bg-elevated)]">
          <div className="flex items-center gap-4 p-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              value.passed ? 'bg-emerald-500/10' : 'bg-red-500/10'
            }`}>
              {value.passed
                ? <Trophy className="text-emerald-600" size={24} strokeWidth={1.75} />
                : <XCircle className="text-red-600" size={24} strokeWidth={1.75} />
              }
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Quiz termine
                </span>
                <Badge variant={value.passed ? 'success' : 'error'} size="sm">
                  {value.passed ? 'Reussi' : 'Echoue'}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                <span className="flex items-center gap-1">
                  <BarChart3 size={12} />
                  Score: {value.percentage ?? value.score}%
                </span>
                {value.timeSpent != null && (
                  <span className="flex items-center gap-1">
                    <Timer size={12} />
                    {formatTime(value.timeSpent)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
        {error && (
          <Alert variant="error">{error}</Alert>
        )}
      </div>
    );
  }

  // ═════════════════════════════════════════════════════════════════
  //  RENDER: just submitted in this session
  // ═════════════════════════════════════════════════════════════════
  if (submitted && result) {
    return (
      <div className="space-y-4">
        <Card className="bg-[var(--bg-elevated)]">
          <div className="flex flex-col items-center text-center py-6 px-4">
            <div className={`w-16 h-16 mb-3 rounded-full flex items-center justify-center ${
              result.passed ? 'bg-emerald-100' : 'bg-red-100'
            }`}>
              {result.passed
                ? <CheckCircle className="text-emerald-600" size={32} strokeWidth={1.5} />
                : <XCircle className="text-red-600" size={32} strokeWidth={1.5} />
              }
            </div>
            <span className="text-lg font-semibold text-[var(--text-primary)] mb-1">
              Test termine
            </span>
            <span className="text-sm text-[var(--text-muted)] mb-4">
              Merci d'avoir passe ce test.
            </span>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <span className="block text-2xl font-bold text-[var(--text-primary)]">{result.percentage}%</span>
                <span className="text-xs text-[var(--text-muted)]">Score</span>
              </div>
              <div className="w-px h-10 bg-[var(--border-subtle)]" />
              <div className="text-center">
                <Badge variant={result.passed ? 'success' : 'error'} size="lg">
                  {result.passed ? 'Reussi' : 'Echoue'}
                </Badge>
              </div>
              {result.timeSpent != null && (
                <>
                  <div className="w-px h-10 bg-[var(--border-subtle)]" />
                  <div className="text-center">
                    <span className="block text-2xl font-bold text-[var(--text-primary)]">{formatTime(result.timeSpent)}</span>
                    <span className="text-xs text-[var(--text-muted)]">Temps</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>

        {quiz?.showCorrectAnswers && result.detailedResults && (
          <Card>
            <div className="p-4">
              <span className="block text-sm font-semibold text-[var(--text-primary)] mb-3">Correction detaillee</span>
              <div className="space-y-3">
                {result.detailedResults.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl ${item.correct ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}
                  >
                    <div className="flex items-start gap-2">
                      {item.correct
                        ? <CheckCircle className="text-emerald-600 flex-shrink-0 mt-0.5" size={16} strokeWidth={1.75} />
                        : <XCircle className="text-red-600 flex-shrink-0 mt-0.5" size={16} strokeWidth={1.75} />
                      }
                      <div className="flex-1">
                        <span className="text-sm font-medium text-[var(--text-primary)]">{item.question}</span>
                        {item.explanation && (
                          <span className="block text-xs text-[var(--text-muted)] italic mt-1">{item.explanation}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    );
  }

  // ═════════════════════════════════════════════════════════════════
  //  RENDER: loading
  // ═════════════════════════════════════════════════════════════════
  if (loadingQuiz && !quiz) {
    return <LoadingState message="Chargement du test..." />;
  }

  if (loadError) {
    return <Alert variant="error" title="Erreur">{loadError}</Alert>;
  }

  if (!field.quizId) {
    return (
      <Alert variant="warning">
        Aucun quiz n'est configure pour ce champ.
      </Alert>
    );
  }

  // ═════════════════════════════════════════════════════════════════
  //  RENDER: start screen
  // ═════════════════════════════════════════════════════════════════
  if (!sessionStarted && quiz) {
    return (
      <Card className="bg-[var(--bg-elevated)]">
        <div className="max-w-lg mx-auto p-4">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-[var(--accent-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <GraduationCap className="text-[var(--accent-primary)]" size={28} strokeWidth={1.75} />
            </div>
            <span className="block text-base font-semibold text-[var(--text-primary)] mb-1">{quiz.name}</span>
            {quiz.description && (
              <span className="block text-sm text-[var(--text-muted)]">{quiz.description}</span>
            )}
          </div>

          <div className="bg-[var(--bg-secondary)] rounded-xl p-4 mb-6">
            <span className="block text-sm font-semibold text-[var(--text-primary)] mb-3">Informations</span>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <Clock className="text-[var(--accent-primary)] flex-shrink-0 mt-0.5" size={16} strokeWidth={1.75} />
                <div>
                  <span className="block text-xs font-medium text-[var(--text-primary)]">Duree</span>
                  <span className="block text-xs text-[var(--text-muted)]">{Math.floor(quiz.duration / 60)} minutes</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <FileText className="text-[var(--accent-primary)] flex-shrink-0 mt-0.5" size={16} strokeWidth={1.75} />
                <div>
                  <span className="block text-xs font-medium text-[var(--text-primary)]">Questions</span>
                  <span className="block text-xs text-[var(--text-muted)]">{quiz.questions?.length || 'Variable'}</span>
                </div>
              </div>
            </div>
          </div>

          <Alert variant="info" className="mb-6">
            <span className="block text-xs font-medium mb-1">Instructions</span>
            <ul className="text-xs space-y-1 text-[var(--text-secondary)]">
              <li>Une fois le test demarre, le chronometre sera lance</li>
              <li>Repondez a toutes les questions avant la fin du temps</li>
              <li>Vous pouvez naviguer entre les questions</li>
            </ul>
          </Alert>

          <Button
            onClick={startSession}
            loading={loadingQuiz}
            disabled={disabled}
            icon={ArrowRight}
            iconPosition="right"
            size="lg"
            className="w-full"
          >
            Commencer
          </Button>
        </div>
        {error && <Alert variant="error" className="mt-3">{error}</Alert>}
      </Card>
    );
  }

  // ═════════════════════════════════════════════════════════════════
  //  RENDER: quiz in progress
  // ═════════════════════════════════════════════════════════════════
  const currentQuestion = questions[currentQuestionIndex];
  if (!currentQuestion) return null;

  const isMultipleChoice = currentQuestion.type === 'multiple-choice';
  const userAnswer = answers[currentQuestion._id] || [];

  return (
    <div className="space-y-4">
      {/* Header with timer */}
      <div className="rounded-xl bg-[var(--accent-primary)] text-white p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="block text-sm font-semibold">{quiz.name}</span>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1.5 text-xl font-bold">
              <Clock size={18} strokeWidth={1.75} />
              <span className={timeRemaining < 60 ? 'text-red-300' : ''}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <span className="text-[10px] opacity-70">Temps restant</span>
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs opacity-80">
            <span>Progression</span>
            <span>Question {currentQuestionIndex + 1} / {questions.length}</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-1.5">
            <div
              className="bg-white h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question card */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <Badge variant="info" size="sm">Question {currentQuestionIndex + 1}</Badge>
            <div className="flex gap-1.5">
              {currentQuestion.category && (
                <Badge variant="default" size="sm">{currentQuestion.category}</Badge>
              )}
              <Badge
                variant={
                  currentQuestion.difficulty === 'easy' ? 'success'
                    : currentQuestion.difficulty === 'hard' ? 'error'
                    : 'warning'
                }
                size="sm"
              >
                {currentQuestion.difficulty}
              </Badge>
            </div>
          </div>

          <span className="block text-base font-semibold text-[var(--text-primary)] mb-4">
            {currentQuestion.text}
          </span>

          {isMultipleChoice && (
            <Alert variant="warning" className="mb-3">Plusieurs reponses possibles</Alert>
          )}

          {/* Choices */}
          <div className="space-y-2">
            {currentQuestion.choices.map((choice, idx) => {
              const isSelected = userAnswer.includes(idx);
              const letter = String.fromCharCode(65 + idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswerChange(currentQuestion._id, idx, isMultipleChoice)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[var(--accent-primary)]/10 ring-2 ring-[var(--accent-primary)]'
                      : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                  }`}>
                    {letter}
                  </div>
                  <span className={`flex-1 text-sm ${isSelected ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}`}>
                    {choice.text}
                  </span>
                  {isSelected && (
                    <CheckCircle className="text-[var(--accent-primary)] flex-shrink-0" size={16} strokeWidth={1.75} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
          variant="secondary"
          icon={ArrowLeft}
          size="sm"
        >
          Precedent
        </Button>

        <div className="flex gap-1">
          {questions.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentQuestionIndex(idx)}
              className={`w-7 h-7 rounded-lg font-medium text-xs transition-colors ${
                idx === currentQuestionIndex
                  ? 'bg-[var(--accent-primary)] text-white'
                  : answers[questions[idx]._id]
                  ? 'bg-emerald-500/10 text-emerald-600'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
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
            size="sm"
          >
            Suivant
          </Button>
        ) : (
          <Button
            onClick={() => handleSubmit(false)}
            loading={submitting}
            icon={Send}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            Soumettre
          </Button>
        )}
      </div>

      {/* Timer warning */}
      {timeRemaining < 120 && timeRemaining > 0 && (
        <Alert variant="warning" icon={AlertTriangle}>
          Attention ! Il vous reste moins de 2 minutes.
        </Alert>
      )}

      {/* Confirm modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Soumettre le test ?"
        subtitle="Une fois soumis, vous ne pourrez plus modifier vos reponses."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>
              Annuler
            </Button>
            <Button onClick={() => handleSubmit(true)} loading={submitting}>
              Soumettre
            </Button>
          </>
        }
      >
        <div className="text-center py-4">
          <div className="w-14 h-14 bg-[var(--accent-primary)]/10 rounded-full flex items-center justify-center mx-auto">
            <Send className="text-[var(--accent-primary)]" size={28} strokeWidth={1.75} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
