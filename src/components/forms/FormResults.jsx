import React from 'react';
import { CheckCircle, XCircle, Award, RotateCcw } from 'lucide-react';
import { Button, Card, CardContent, ProgressBar } from '../ui';

/**
 * FormResults - Quiz results screen showing score, pass/fail, breakdown.
 * @param {number} score - User's score (0-100)
 * @param {number} passingScore - Minimum score to pass
 * @param {object} breakdown - { correct, incorrect, total, bySection }
 * @param {function} onRetry - Callback to retry the quiz
 * @param {function} onClose - Callback to close results
 * @param {string} title - Form/quiz title
 */
export default function FormResults({
  score = 0,
  passingScore = 50,
  breakdown = {},
  onRetry,
  onClose,
  title = 'Quiz',
  className = '',
}) {
  const passed = score >= passingScore;
  const { correct = 0, incorrect = 0, total = 0, bySection = [] } = breakdown;

  return (
    <div className={`max-w-lg mx-auto space-y-6 ${className}`}>
      {/* Score Hero */}
      <div className="text-center space-y-4">
        <div className={`
          inline-flex items-center justify-center w-20 h-20 rounded-full
          ${passed
            ? 'bg-[rgba(34,197,94,0.1)]'
            : 'bg-[rgba(239,68,68,0.1)]'
          }
        `}>
          {passed ? (
            <Award size={36} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
          ) : (
            <XCircle size={36} strokeWidth={1.5} className="text-[var(--accent-error)]" />
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] font-mono">
            {score}%
          </h2>
          <p className={`text-sm font-medium ${passed ? 'text-[var(--accent-primary)]' : 'text-[var(--accent-error)]'}`}>
            {passed ? 'Reussi !' : 'Non reussi'}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Score minimum requis : {passingScore}%
          </p>
        </div>
      </div>

      {/* Summary stats */}
      {total > 0 && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Questions totales</span>
              <span className="font-mono font-medium text-[var(--text-primary)]">{total}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-[var(--accent-primary)]" />
                <span className="text-[var(--text-secondary)]">Correctes</span>
              </div>
              <span className="font-mono font-medium text-[var(--accent-primary)]">{correct}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1.5">
                <XCircle size={14} className="text-[var(--accent-error)]" />
                <span className="text-[var(--text-secondary)]">Incorrectes</span>
              </div>
              <span className="font-mono font-medium text-[var(--accent-error)]">{incorrect}</span>
            </div>
            <ProgressBar value={score} max={100} size="md" color={passed ? 'primary' : 'danger'} />
          </CardContent>
        </Card>
      )}

      {/* By section breakdown */}
      {bySection.length > 0 && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-xs text-[var(--text-muted)] font-mono uppercase tracking-wider">
              Detail par section
            </h3>
            {bySection.map((section, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">{section.label}</span>
                  <span className="font-mono text-[var(--text-primary)]">
                    {section.correct}/{section.total}
                  </span>
                </div>
                <ProgressBar
                  value={section.correct}
                  max={section.total}
                  size="sm"
                  color="auto"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 justify-center">
        {onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            <RotateCcw size={14} strokeWidth={1.5} className="mr-1.5" />
            Recommencer
          </Button>
        )}
        {onClose && (
          <Button variant="primary" onClick={onClose}>
            Fermer
          </Button>
        )}
      </div>
    </div>
  );
}
