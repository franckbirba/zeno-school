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
} from '../ui';

/**
 * FormLayout - Standard layout template for create/edit forms
 *
 * Provides consistent structure for form pages:
 * - Breadcrumb navigation
 * - Page header with back button
 * - Card-wrapped form content
 * - Sticky action bar with cancel/submit buttons
 *
 * @example
 * <FormLayout
 *   title="Nouvel etudiant"
 *   subtitle="Remplissez les informations"
 *   backPath="/students"
 *   onSubmit={handleSubmit}
 *   onCancel={() => navigate('/students')}
 *   submitLabel="Creer"
 *   isSubmitting={loading}
 *   isValid={isFormValid}
 * >
 *   <FormField label="Prenom" required>
 *     <Input value={firstName} onChange={...} />
 *   </FormField>
 * </FormLayout>
 */
export function FormLayout({
  // Navigation
  backPath,
  breadcrumbItems,

  // Form info
  title,
  subtitle,
  isEdit = false,

  // Form actions
  onSubmit,
  onCancel,
  submitLabel,
  cancelLabel = 'Annuler',
  isSubmitting = false,
  isValid = true,

  // Additional actions (rendered before cancel/submit)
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
    } else {
      navigate(-1);
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (onSubmit && isValid && !isSubmitting) {
      onSubmit(e);
    }
  };

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  // Default submit label based on mode
  const effectiveSubmitLabel = submitLabel || (isEdit ? 'Enregistrer' : 'Creer');

  return (
    <Page className={`max-w-3xl mx-auto ${className}`}>
      {/* Breadcrumb (if provided) */}
      {breadcrumbItems && breadcrumbItems.length > 0 && (
        <PageBreadcrumb items={breadcrumbItems} className="mb-5" />
      )}

      {/* Page Header */}
      <PageHeader
        title={title}
        subtitle={subtitle}
        backAction={handleBack}
      />

      {/* Form Content */}
      <form onSubmit={handleSubmit}>
        <Card className="mt-8">
          <CardContent className="p-6">
            <Stack gap={6}>
              {children}
            </Stack>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <ActionBar className="mt-8">
          {additionalActions}
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </Button>
          <Button
            type="submit"
            variant="primary-solid"
            size="lg"
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? 'Chargement...' : effectiveSubmitLabel}
          </Button>
        </ActionBar>
      </form>
    </Page>
  );
}

/**
 * FormSection - A section within a form
 * Groups related form fields with a title
 */
export function FormSection({
  title,
  description,
  children,
  className = '',
}) {
  return (
    <div className={className}>
      {(title || description) && (
        <div className="mb-5">
          {title && (
            <h3 className="text-base font-medium text-[var(--text-primary)]">{title}</h3>
          )}
          {description && (
            <p className="text-sm text-[var(--text-muted)] mt-1">{description}</p>
          )}
        </div>
      )}
      <Stack gap={6}>
        {children}
      </Stack>
    </div>
  );
}

export default FormLayout;
