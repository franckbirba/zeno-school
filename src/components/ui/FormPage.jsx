import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { Card, CardContent, Stack, Flex, Button, Title, Muted, Divider } from './index';

/**
 * FormPage - Generic form page layout for Dataset forms
 * Provides consistent styling for all form pages
 *
 * fillHeight: when true, the page fills the viewport and the last section scrolls
 */
export function FormPage({
  title,
  subtitle,
  icon: Icon,
  backPath,
  onSubmit,
  submitLabel = 'Enregistrer',
  submitIcon: SubmitIcon = Save,
  submitVariant = 'primary-solid',
  submitting = false,
  submitDisabled = false,
  children,
  sections,
  fillHeight = false,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  // Cancel always goes back in browser history (not to a hardcoded path)
  const handleCancel = () => navigate(-1);

  const fh = fillHeight;

  return (
    <div className={`w-full md:w-[90%] max-w-3xl mx-auto ${fh ? 'h-[calc(100vh_-_5rem)] flex flex-col overflow-hidden' : ''}`}>
      {/* Header */}
      <Flex gap={4} align="center" className={`mb-8 ${fh ? 'shrink-0' : ''}`}>
        <button
          onClick={handleBack}
          className="text-[var(--accent-primary)] hover:opacity-70 transition-opacity p-2 -ml-2 rounded-xl"
        >
          <ArrowLeft size={24} strokeWidth={2} />
        </button>
        <Stack gap={1}>
          <Flex gap={2} align="center">
            {Icon && <Icon size={20} className="text-[var(--text-secondary)]" />}
            <Title className="text-xl">{title}</Title>
          </Flex>
          {subtitle && <Muted className="text-base">{subtitle}</Muted>}
        </Stack>
      </Flex>

      {/* Form Card */}
      <Card className={`overflow-hidden ${fh ? 'flex-1 min-h-0 flex flex-col' : ''}`}>
        <form onSubmit={onSubmit} className={fh ? 'flex-1 flex flex-col min-h-0' : ''}>
          <CardContent className={`p-0 ${fh ? 'flex-1 flex flex-col min-h-0' : ''}`}>
            {/* If sections are provided, render them with dividers */}
            {sections ? (
              <Stack gap={0} className={fh ? 'flex-1 min-h-0 flex flex-col' : ''}>
                {sections.map((section, index) => {
                  const isLast = fh && index === sections.length - 1;
                  return (
                    <div key={index} className={isLast ? 'flex-1 min-h-0 overflow-y-auto' : fh ? 'shrink-0' : ''}>
                      {index > 0 && <Divider />}
                      <div className="p-4 md:p-6">
                        {section.title && (
                          <Flex gap={2} align="center" className="mb-5">
                            {section.icon && (
                              <section.icon size={16} className="text-[var(--text-secondary)]" />
                            )}
                            <span className="text-base font-medium text-[var(--text-secondary)] uppercase tracking-wide">
                              {section.title}
                            </span>
                          </Flex>
                        )}
                        <Stack gap={6}>
                          {section.content}
                        </Stack>
                      </div>
                    </div>
                  );
                })}
              </Stack>
            ) : (
              /* Simple content without sections */
              <div className="p-4 md:p-6">
                <Stack gap={6}>
                  {children}
                </Stack>
              </div>
            )}
          </CardContent>

          {/* Footer with actions */}
          <div className={`px-4 md:px-6 py-4 md:py-5 bg-[var(--bg-secondary)] border-t border-[var(--border-primary)] ${fh ? 'shrink-0' : ''}`}>
            <Flex justify="end" gap={3}>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={handleCancel}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant={submitVariant}
                size="lg"
                icon={SubmitIcon}
                disabled={submitting || submitDisabled}
              >
                {submitting ? 'Enregistrement...' : submitLabel}
              </Button>
            </Flex>
          </div>
        </form>
      </Card>
    </div>
  );
}

/**
 * FormField - Styled form field wrapper
 */
export function FormField({ label, required, hint, error, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
          {label}
          {required && <span className="text-[var(--accent-error)] ml-1">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <Muted className="text-sm mt-1.5">{hint}</Muted>
      )}
      {error && (
        <span className="text-sm text-[var(--accent-error)] mt-1.5">{error}</span>
      )}
    </div>
  );
}

/**
 * FormRow - Horizontal layout for form fields
 */
export function FormRow({ children, cols = 2 }) {
  // iPad-first: cap at 2 columns, single column on mobile
  const effectiveCols = Math.min(cols, 2);
  const gridClass = effectiveCols === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className={`grid ${gridClass} gap-5`}>
      {children}
    </div>
  );
}

export default FormPage;
