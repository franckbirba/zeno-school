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

  const fh = fillHeight;

  return (
    <div className={`w-[90%] mx-auto ${fh ? 'h-[calc(100vh_-_5rem)] flex flex-col overflow-hidden' : ''}`}>
      {/* Header */}
      <Flex gap={4} align="center" className={`mb-6 ${fh ? 'shrink-0' : ''}`}>
        <button
          onClick={handleBack}
          className="text-[var(--accent-primary)] hover:opacity-70 transition-opacity"
        >
          <ArrowLeft size={24} strokeWidth={2} />
        </button>
        <Stack gap={1}>
          <Flex gap={2} align="center">
            {Icon && <Icon size={18} className="text-[var(--text-secondary)]" />}
            <Title className="text-lg">{title}</Title>
          </Flex>
          {subtitle && <Muted className="text-sm">{subtitle}</Muted>}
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
                      <div className="p-5">
                        {section.title && (
                          <Flex gap={2} align="center" className="mb-4">
                            {section.icon && (
                              <section.icon size={14} className="text-[var(--text-secondary)]" />
                            )}
                            <span className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wide">
                              {section.title}
                            </span>
                          </Flex>
                        )}
                        <Stack gap={4}>
                          {section.content}
                        </Stack>
                      </div>
                    </div>
                  );
                })}
              </Stack>
            ) : (
              /* Simple content without sections */
              <div className="p-5">
                <Stack gap={4}>
                  {children}
                </Stack>
              </div>
            )}
          </CardContent>

          {/* Footer with actions */}
          <div className={`px-5 py-4 bg-[var(--bg-secondary)] border-t border-[var(--border-primary)] ${fh ? 'shrink-0' : ''}`}>
            <Flex justify="end" gap={3}>
              <Button
                type="button"
                variant="secondary"
                onClick={handleBack}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant={submitVariant}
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
        <Muted className="text-xs mt-1">{hint}</Muted>
      )}
      {error && (
        <span className="text-xs text-[var(--accent-error)] mt-1">{error}</span>
      )}
    </div>
  );
}

/**
 * FormRow - Horizontal layout for form fields
 */
export function FormRow({ children, cols = 2 }) {
  const gridClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  }[cols] || 'grid-cols-2';

  return (
    <div className={`grid ${gridClass} gap-4`}>
      {children}
    </div>
  );
}

export default FormPage;
