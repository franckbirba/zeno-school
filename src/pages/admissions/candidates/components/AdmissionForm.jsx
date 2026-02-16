import React, { useImperativeHandle, forwardRef } from 'react';
import { CheckCircle } from 'lucide-react';
import { MultiStepFormLayout } from '../../../../components/layouts';
import {
  Card,
  CardTitle,
  Alert,
  Stack,
  Center,
  Muted,
  Stepper,
} from '../../../../components/ui';
import { FORM_STEPS } from './admissionFormConstants';
import useAdmissionForm from './useAdmissionForm';
import { IdentityStep, EducationStep, ProjectStep, GuardiansStep } from './AdmissionFormSteps';

const AdmissionForm = forwardRef(function AdmissionForm({ userId, userEmail, initialData, onComplete, onStepChange, embedded = true }, ref) {
  const {
    formData,
    availableCursus,
    loadingCursus,
    errors,
    submitting,
    success,
    isMajor,
    currentStep,
    completedSteps,
    handleChange,
    handleKeyDown,
    handleSubmit,
    setCurrentStep,
    imperativeMethods,
  } = useAdmissionForm({ userId, userEmail, initialData, onComplete, onStepChange });

  // Expose navigation methods to parent via ref
  useImperativeHandle(ref, () => imperativeMethods);

  if (success) {
    return (
      <Card className="text-center py-8">
        <Stack gap={4} className="items-center">
          <Center className="p-4 bg-emerald-500/10 rounded-full">
            <CheckCircle size={48} strokeWidth={1.75} className="text-emerald-600" />
          </Center>
          <Stack gap={2} className="items-center">
            <CardTitle className="text-xl">Formulaire complete</CardTitle>
            <Muted>
              Vos informations ont ete enregistrees avec succes.
              Vous allez etre redirige vers l'etape suivante...
            </Muted>
          </Stack>
        </Stack>
      </Card>
    );
  }

  const handleNext = () => {
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  // Embedded mode: render content only (used in CandidatePortal)
  if (embedded) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
        <Stack gap={6}>
          {/* Stepper - progress indicator */}
          {FORM_STEPS.length > 1 && (
            <div className="pb-2">
              <Stepper
                steps={FORM_STEPS}
                currentStep={currentStep}
                completedSteps={completedSteps}
              />
            </div>
          )}

          {errors.submit && (
            <Alert variant="error" className="mb-4">
              {errors.submit}
            </Alert>
          )}

          {/* Step content */}
          <div onKeyDown={handleKeyDown}>
            {currentStep === 0 && (
              <IdentityStep
                formData={formData}
                errors={errors}
                handleChange={handleChange}
                isMajor={isMajor}
                userEmail={userEmail}
              />
            )}

            {currentStep === 1 && (
              <EducationStep
                formData={formData}
                errors={errors}
                handleChange={handleChange}
              />
            )}

            {currentStep === 2 && (
              <ProjectStep
                formData={formData}
                errors={errors}
                handleChange={handleChange}
                availableCursus={availableCursus}
                loadingCursus={loadingCursus}
              />
            )}

            {currentStep === 3 && (
              <GuardiansStep
                formData={formData}
                errors={errors}
                handleChange={handleChange}
                isMajor={isMajor}
              />
            )}
          </div>
        </Stack>
      </form>
    );
  }

  // Full page mode: render with MultiStepFormLayout wrapper
  return (
    <MultiStepFormLayout
      title="Formulaire de preinscription"
      subtitle="Remplissez vos informations academiques et professionnelles"
      steps={FORM_STEPS}
      currentStep={currentStep}
      completedSteps={completedSteps}
      onNext={handleNext}
      onBack={handleBack}
      onSubmit={handleSubmit}
      isSubmitting={submitting}
      isValid={true}
      canGoBack={currentStep > 0}
    >
      {errors.submit && (
        <Alert variant="error" className="mb-4">
          {errors.submit}
        </Alert>
      )}

      {/* Step content */}
      <div onKeyDown={handleKeyDown}>
        {currentStep === 0 && (
          <IdentityStep
            formData={formData}
            errors={errors}
            handleChange={handleChange}
            isMajor={isMajor}
            userEmail={userEmail}
          />
        )}

        {currentStep === 1 && (
          <EducationStep
            formData={formData}
            errors={errors}
            handleChange={handleChange}
          />
        )}

        {currentStep === 2 && (
          <ProjectStep
            formData={formData}
            errors={errors}
            handleChange={handleChange}
            availableCursus={availableCursus}
            loadingCursus={loadingCursus}
          />
        )}

        {currentStep === 3 && (
          <GuardiansStep
            formData={formData}
            errors={errors}
            handleChange={handleChange}
            isMajor={isMajor}
          />
        )}
      </div>
    </MultiStepFormLayout>
  );
});

export default AdmissionForm;
