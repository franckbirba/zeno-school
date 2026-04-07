import React from 'react';
import { Stack, Heading } from '../../../components/ui';

/**
 * StepContent - Wrapper component for CandidatePortal step content
 *
 * Provides consistent layout and vertical centering for multi-step form steps.
 * Ensures all steps have the same visual treatment and spacing.
 *
 * @example
 * <StepContent title="Formulaire de preinscription" subtitle="Remplissez le formulaire">
 *   <AdmissionForm />
 * </StepContent>
 *
 * @example (for centered content)
 * <StepContent centered title="Candidature soumise">
 *   <CheckCircle size={48} />
 *   <Text>Votre candidature a été soumise</Text>
 * </StepContent>
 */
export function StepContent({
  title,
  subtitle,
  centered = false,  // Center content vertically and horizontally
  children,
  className = '',
}) {
  if (centered) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <Stack gap={4} className="items-center text-center max-w-md">
          {children}
        </Stack>
      </div>
    );
  }

  // Default: header + scrollable content
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      {(title || subtitle) && (
        <div className="flex-shrink-0 mb-6">
          {title && (
            <Heading level={3} className="text-lg font-semibold text-[var(--text-primary)]">
              {title}
            </Heading>
          )}
          {subtitle && (
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Content - scrollable */}
      <div className={`flex-1 min-h-0 overflow-y-auto ${className}`}>
        {children}
      </div>
    </div>
  );
}

export default StepContent;
