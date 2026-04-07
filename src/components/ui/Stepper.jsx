import React from 'react';

/**
 * Stepper - Terminal-style multi-step progress indicator (matches Pencil stepper)
 * Uses ✓ text for completed steps for authentic terminal aesthetic
 * Supports click navigation when onStepClick is provided
 * completedSteps: array of step indices or object { stepIndex: true } to mark steps as completed
 */
export function Stepper({
  steps = [],
  currentStep = 0,
  completedSteps = [],
  onStepClick,
  className = ''
}) {
  // Helper to check if a step is completed
  const isStepCompleted = (index) => {
    if (Array.isArray(completedSteps)) {
      return completedSteps.includes(index) || index < currentStep;
    }
    return completedSteps[index] === true || index < currentStep;
  };

  const handleStepClick = (index) => {
    if (!onStepClick) return;
    // Allow clicking on completed steps or current step
    const isCompleted = isStepCompleted(index);
    if (isCompleted || index <= currentStep) {
      onStepClick(index);
    }
  };

  return (
    <>
    {/* Vertical on mobile, horizontal on md+ */}
    <div className={`hidden md:flex w-full ${className}`}>
      {steps.map((step, index) => {
        const isCompleted = isStepCompleted(index);
        const isActive = index === currentStep;
        const isLast = index === steps.length - 1;
        const isClickable = onStepClick && (isCompleted || index <= currentStep);

        return (
          <div
            key={index}
            className={`flex-1 flex flex-col items-center gap-2 ${isClickable ? 'cursor-pointer' : ''}`}
            onClick={() => handleStepClick(index)}
          >
            {/* Step row with lines and circle */}
            <div className="flex items-center w-full">
              {/* Left line */}
              <div
                className={`h-0.5 flex-1 ${
                  index === 0
                    ? 'bg-transparent'
                    : isCompleted || isActive
                      ? 'bg-[var(--accent-primary)]'
                      : 'bg-[var(--border-subtle)]'
                }`}
              />

              {/* Circle - completed=light green, active=full green, pending=gray border */}
              <div
                className={`
                  w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all
                  ${isCompleted && !isActive
                    ? 'bg-emerald-100'
                    : isActive
                      ? 'bg-[var(--accent-primary)] ring-4 ring-[var(--accent-primary)]/20'
                      : 'border border-[var(--border-default)]'
                  }
                  ${isClickable ? 'hover:scale-110' : ''}
                `}
              >
                {isCompleted && !isActive ? (
                  <span className="text-xs font-mono text-emerald-600 font-bold">✓</span>
                ) : isActive ? (
                  <span className="text-xs font-mono text-white font-bold">{index + 1}</span>
                ) : (
                  <span className="text-xs font-mono text-[var(--text-muted)]">{index + 1}</span>
                )}
              </div>

              {/* Right line */}
              <div
                className={`h-0.5 flex-1 ${
                  isLast
                    ? 'bg-transparent'
                    : isCompleted
                      ? 'bg-[var(--accent-primary)]'
                      : 'bg-[var(--border-subtle)]'
                }`}
              />
            </div>

            {/* Label - completed=muted green, active=bold accent, pending=gray */}
            <span
              className={`text-[11px] font-mono text-center ${
                isCompleted && !isActive
                  ? 'text-emerald-600 font-medium'
                  : isActive
                    ? 'text-[var(--accent-primary)] font-bold'
                    : 'text-[var(--text-muted)]'
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
    {/* Mobile: compact vertical stepper */}
    <div className={`md:hidden ${className}`}>
      <VerticalStepper steps={steps} currentStep={currentStep} />
    </div>
    </>
  );
}

/**
 * VerticalStepper - Vertical variant of stepper (matches Pencil step layout)
 */
export function VerticalStepper({
  steps = [],
  currentStep = 0,
  className = ''
}) {
  return (
    <div className={`space-y-0 ${className}`}>
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        const isLast = index === steps.length - 1;

        return (
          <div key={index} className="flex">
            {/* Left side - circle and line */}
            <div className="flex flex-col items-center mr-4">
              {/* Circle */}
              <div
                className={`
                  w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors
                  ${isCompleted
                    ? 'bg-[var(--accent-primary)]'
                    : isActive
                      ? 'border-2 border-[var(--accent-primary)]'
                      : 'border border-[var(--border-default)]'
                  }
                `}
              >
                {isCompleted ? (
                  <span className="text-xs font-mono text-white font-bold">✓</span>
                ) : isActive ? (
                  <span className="text-xs font-mono text-[var(--accent-primary)] font-semibold">{index + 1}</span>
                ) : (
                  <span className="text-xs font-mono text-[var(--text-muted)]">{index + 1}</span>
                )}
              </div>

              {/* Vertical line */}
              {!isLast && (
                <div
                  className={`w-0.5 h-8 ${
                    isCompleted ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-subtle)]'
                  }`}
                />
              )}
            </div>

            {/* Right side - content */}
            <div className="pb-8 flex-1">
              <span
                className={`text-[11px] font-mono block ${
                  isCompleted
                    ? 'text-[var(--accent-primary)] font-medium'
                    : isActive
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-muted)]'
                }`}
              >
                {step.label}
              </span>
              {step.description && (
                <span className="text-xs font-mono text-[var(--text-tertiary)] block mt-1">
                  {step.description}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
