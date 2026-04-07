import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page,
  PageHeader,
  PageBreadcrumb,
  Card,
  CardContent,
  ActionBar,
  Button,
  Stack,
  Stepper,
} from '../ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * MultiStepFormLayout - Layout template for multi-step wizard forms
 *
 * Provides consistent structure for wizard-style forms:
 * - Stepper showing progress (non-clickable, read-only progress indicator)
 * - Unified action bar with Back/Next/Submit flow
 * - Contextual button labels based on step position
 *
 * @example
 * <MultiStepFormLayout
 *   title="Pre-inscription"
 *   subtitle="Remplissez vos informations en 4 etapes"
 *   steps={[
 *     { label: 'Identité' },
 *     { label: 'Scolarité' },
 *     { label: 'Projet' },
 *     { label: 'Referents' },
 *   ]}
 *   currentStep={0}
 *   completedSteps={[]}
 *   onNext={handleNext}
 *   onBack={handleBack}
 *   onSubmit={handleSubmit}
 *   isSubmitting={false}
 *   canGoBack={false}
 *   backPath="/admissions"
 * >
 *   <FormField label="Prenom">
 *     <Input ... />
 *   </FormField>
 * </MultiStepFormLayout>
 */
export function MultiStepFormLayout({
  // Navigation
  backPath,
  breadcrumbItems,

  // Form info
  title,
  subtitle,

  // Step tracking
  steps = [],
  currentStep = 0,
  completedSteps = [],

  // Step navigation handlers
  onNext,      // Called when Next button clicked
  onBack,      // Called when Back button clicked
  onSubmit,    // Called when Submit button clicked (last step)
  onCancel,    // Called for cancel/close

  // Form state
  isSubmitting = false,
  isValid = true,
  canGoBack = true,    // Allow going back to previous step

  // Additional actions (rendered before navigation buttons)
  additionalActions,

  // Form content
  children,

  // Styling
  className = '',
}) {
  const navigate = useNavigate();

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else if (backPath) {
      navigate(backPath);
    }
  };

  const handleBack = () => {
    if (onBack && (canGoBack || currentStep > 0)) {
      onBack();
    }
  };

  const handleNext = () => {
    if (currentStep === steps.length - 1) {
      // Last step - submit
      if (onSubmit && isValid && !isSubmitting) {
        onSubmit();
      }
    } else {
      // Not last step - go to next
      if (onNext && isValid && !isSubmitting) {
        onNext();
      }
    }
  };

  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  // Determine button labels based on step position
  const backLabel = 'Retour';
  const nextLabel = isLastStep ? 'Enregistrer et continuer' : 'Suivant';

  return (
    <Page className={className}>
      {/* Breadcrumb (if provided) */}
      {breadcrumbItems && breadcrumbItems.length > 0 && (
        <PageBreadcrumb items={breadcrumbItems} className="mb-4" />
      )}

      {/* Page Header */}
      <PageHeader
        title={title}
        subtitle={subtitle}
        backAction={backPath ? () => navigate(backPath) : undefined}
      />

      {/* Form Content */}
      <form onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
        <Card className="mt-6">
          <CardContent>
            <Stack gap={6}>
              {/* Stepper - progress indicator (non-clickable) */}
              {steps.length > 1 && (
                <div className="pb-2">
                  <Stepper
                    steps={steps}
                    currentStep={currentStep}
                    completedSteps={completedSteps}
                    // No onStepClick - stepper is read-only progress indicator
                  />
                </div>
              )}

              {/* Form content */}
              {children}
            </Stack>
          </CardContent>
        </Card>

        {/* Action Bar - unified navigation */}
        <ActionBar className="mt-6">
          {additionalActions}

          {/* Back button - visible on steps 1+ */}
          {!isFirstStep && (
            <Button
              type="button"
              variant="secondary"
              icon={ChevronLeft}
              onClick={handleBack}
              disabled={isSubmitting}
            >
              {backLabel}
            </Button>
          )}

          {/* Next/Submit button */}
          <Button
            type="submit"
            variant="primary-solid"
            icon={isLastStep ? undefined : ChevronRight}
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? 'Chargement...' : nextLabel}
          </Button>
        </ActionBar>
      </form>
    </Page>
  );
}

export default MultiStepFormLayout;
