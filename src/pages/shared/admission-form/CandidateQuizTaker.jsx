import React from 'react';
import { Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight, ArrowLeft, Send, GraduationCap, FileText } from 'lucide-react';
import { Card, Button, Badge, Modal, Alert, LoadingState, ProgressBar, Title, Heading, Strong, Muted, Text } from '../../../components/ui';
import useQuizSession from './useQuizSession';

export default function CandidateQuizTaker({ quizId, quizType, onComplete }) {
  const {
    loading,
    error,
    quiz,
    questions,
    sessionStarted,
    timeRemaining,
    currentQuestionIndex,
    answers,
    submitted,
    result,
    showConfirmModal,
    setCurrentQuestionIndex,
    setShowConfirmModal,
    startSession,
    handleAnswerChange,
    handleSubmit,
    formatTime,
    getProgress,
  } = useQuizSession({ quizId, quizType, onComplete });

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
        <div className="max-w-md mx-auto mt-4">
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={22} className="text-emerald-600" />
            </div>
            <Title className="mb-1">Test complete</Title>
            <Muted className="text-sm">Merci d'avoir passe ce test.</Muted>
            {result.score !== undefined && (
              <div className="bg-gray-50 rounded-lg p-3 mt-3 space-y-1.5 text-left">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Score</span>
                  <span className="font-medium text-gray-900">{Math.round(result.score)}%</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Resultat</span>
                  <span className="font-medium text-gray-900">{result.passed ? 'Reussi' : 'Non reussi'}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {quiz.showCorrectAnswers && result.detailedResults && (
          <Card>
            <Strong className="block mb-4">Correction detaillee</Strong>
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
                      <Strong className="mb-2">{item.question}</Strong>
                      {item.explanation && (
                        <Muted className="italic">{item.explanation}</Muted>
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
            <Heading level={2} className="mb-2">{quiz.name}</Heading>
            {quiz.description && (
              <Muted>{quiz.description}</Muted>
            )}
          </div>

          <div className="bg-gray-100 rounded-xl p-6 mb-8">
            <Title className="mb-4">Informations sur le test</Title>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Clock className="text-primary-600 flex-shrink-0 mt-1" size={20} strokeWidth={1.75} />
                <div>
                  <Strong className="text-sm">Duree</Strong>
                  <Muted>{Math.floor(quiz.duration / 60)} minutes</Muted>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="text-primary-600 flex-shrink-0 mt-1" size={20} strokeWidth={1.75} />
                <div>
                  <Strong className="text-sm">Nombre de questions</Strong>
                  <Muted>{quiz.questions?.length || 'Variable'}</Muted>
                </div>
              </div>
            </div>
          </div>

          <Alert variant="info" className="mb-8">
            <Strong className="block mb-2">Instructions</Strong>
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
            <Title className="text-xl text-white">{quiz.name}</Title>
            <Text className="text-primary-100 text-sm">{quiz.description}</Text>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-2xl font-bold mb-1">
              <Clock size={24} strokeWidth={1.75} />
              <Text className={timeRemaining < 60 ? 'text-red-300' : ''}>
                {formatTime(timeRemaining)}
              </Text>
            </div>
            <Text className="text-xs text-primary-100">Temps restant</Text>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <Text>Progression</Text>
            <Text>Question {currentQuestionIndex + 1} / {questions.length}</Text>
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

          <Strong className="text-xl block mb-6">
            {currentQuestion.text}
          </Strong>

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
              <Button
                key={idx}
                onClick={() => handleAnswerChange(currentQuestion._id, idx, isMultipleChoice)}
                variant="ghost"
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
                  <Text className={`flex-1 ${isSelected ? 'text-gray-900 font-medium' : 'text-gray-700'}`}>
                    {choice.text}
                  </Text>
                  {isSelected && (
                    <CheckCircle className="text-primary-600" size={20} strokeWidth={1.75} />
                  )}
                </div>
              </Button>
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
            <Button
              key={idx}
              onClick={() => setCurrentQuestionIndex(idx)}
              variant="ghost"
              size="sm"
              className={`w-10 h-10 rounded-xl font-medium text-sm ${
                idx === currentQuestionIndex
                  ? 'bg-primary-500 text-white'
                  : answers[questions[idx]._id]
                  ? 'bg-emerald-500/10 text-emerald-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {idx + 1}
            </Button>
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
