import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Send, ArrowDown, CornerDownLeft, Check } from 'lucide-react';
import { Button, Card, CardContent } from '../ui';
import FormField, { validateField, isFieldVisible } from './FormField';
import FormProgress from './FormProgress';
import FormTimer from './FormTimer';
import { useTracking } from '../../hooks/useTracking';

// Safe wrapper: useTracking requires Router context, which may not exist (e.g. SurveyTrigger popup)
function useTrackingSafe() {
  try {
    return useTracking();
  } catch {
    const noop = () => {};
    return { track: noop, startTimer: noop, stopTimer: noop };
  }
}

/**
 * FormRenderer - Main form engine.
 *
 * Props:
 * - form: form schema object (from API)
 * - mode: 'classic' | 'typeform' (overrides form.displayMode)
 * - onComplete(response): callback when form is submitted
 * - onAutoSave(partialResponse): callback for auto-save
 * - initialValues: pre-fill values (for edit mode)
 * - readOnly: boolean for view-only mode
 */
export default function FormRenderer({
  form,
  mode: modeProp,
  onComplete,
  onAutoSave,
  initialValues = {},
  readOnly = false,
  compact = false,
}) {
  // Resolve display mode
  const mode = modeProp || form?.displayMode || 'classic';
  const isTypeform = mode === 'typeform';
  const isQuiz = form?.isQuiz || false;

  // Internal state
  const [values, setValues] = useState(() => ({ ...initialValues }));
  const [errors, setErrors] = useState({});
  const [currentPage, setCurrentPage] = useState(0);
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);
  const [startTime] = useState(() => new Date());
  const [submitted, setSubmitted] = useState(false);

  // Tracking
  const { track, startTimer, stopTimer } = useTrackingSafe();
  const fieldTrackTimer = useRef(null);
  const submittedRef = useRef(false);

  // Refs
  const autoSaveTimer = useRef(null);
  const fieldRefs = useRef({});

  // Parse form structure
  const pages = useMemo(() => {
    if (!form) return [];
    // If form has pages, use them; otherwise treat all fields as a single page
    if (form.pages && form.pages.length > 0) {
      return form.pages;
    }
    return [{ id: 'default', title: '', fields: form.fields || [] }];
  }, [form]);

  const totalPages = pages.length;

  // Get current page fields (respecting visibility)
  const currentPageFields = useMemo(() => {
    const page = pages[currentPage];
    if (!page) return [];
    return (page.fields || []).filter((field) => isFieldVisible(field, values));
  }, [pages, currentPage, values]);

  // All visible fields across all pages (for typeform mode)
  const allVisibleFields = useMemo(() => {
    return pages.flatMap((page) =>
      (page.fields || []).filter((field) => isFieldVisible(field, values))
    );
  }, [pages, values]);

  // Current field for typeform mode
  const currentTypeformField = isTypeform ? allVisibleFields[currentFieldIndex] : null;
  const totalTypeformFields = allVisibleFields.length;

  // ===== TRACKING: form_started (on mount) =====
  useEffect(() => {
    if (form) {
      track('form_started', {
        formId: form._id,
        formTitle: form.title,
        mode,
        totalFields: allVisibleFields.length,
      });
      startTimer('form_total');
      startTimer('form_page_0');
    }
  }, [form?._id]);

  // ===== TRACKING: form_abandoned (on unmount if not submitted) =====
  useEffect(() => {
    return () => {
      if (!submittedRef.current && form) {
        track('form_abandoned', {
          formId: form._id,
          formTitle: form.title,
          currentPage,
          answeredFields: Object.keys(values).length,
          totalFields: allVisibleFields.length,
        });
      }
    };
  }, []);

  // Auto-save debounce
  useEffect(() => {
    if (!onAutoSave || readOnly) return;
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      onAutoSave({ values, currentPage, currentFieldIndex });
    }, 2000);
    return () => clearTimeout(autoSaveTimer.current);
  }, [values, currentPage, currentFieldIndex, onAutoSave, readOnly]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (readOnly || submitted) return;

      if (isTypeform && e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleTypeformNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTypeform, currentFieldIndex, values, readOnly, submitted]);

  // Helper: get field key (supports both field.id and field.fieldId)
  const fk = (field) => field.fieldId || field.id || field._id;

  // Field change handler
  const handleFieldChange = useCallback((fieldId, value, fieldType) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
    // Clear error on change
    setErrors((prev) => {
      if (!prev[fieldId]) return prev;
      const next = { ...prev };
      delete next[fieldId];
      return next;
    });
    // Tracking: debounced form_field_answered
    clearTimeout(fieldTrackTimer.current);
    fieldTrackTimer.current = setTimeout(() => {
      track('form_field_answered', { formId: form?._id, fieldId, fieldType });
    }, 1000);
  }, [form?._id, track]);

  // Validate all fields on a page
  const validatePage = useCallback(
    (pageIndex) => {
      const page = pages[pageIndex];
      if (!page) return true;
      const visibleFields = (page.fields || []).filter((f) => isFieldVisible(f, values));
      const newErrors = {};
      let isValid = true;

      for (const field of visibleFields) {
        const error = validateField(field, values[fk(field)]);
        if (error) {
          newErrors[fk(field)] = error;
          isValid = false;
        }
      }

      setErrors((prev) => ({ ...prev, ...newErrors }));
      if (!isValid) {
        track('form_validation_error', {
          formId: form?._id,
          pageIndex: pageIndex,
          errorCount: Object.keys(newErrors).length,
          fields: Object.keys(newErrors),
        });
      }
      return isValid;
    },
    [pages, values, form?._id, track]
  );

  // Validate a single field
  const validateSingleField = useCallback(
    (field) => {
      const error = validateField(field, values[fk(field)]);
      if (error) {
        setErrors((prev) => ({ ...prev, [fk(field)]: error }));
        return false;
      }
      return true;
    },
    [values]
  );

  // Classic mode: next page
  const handleNextPage = useCallback(() => {
    if (!validatePage(currentPage)) return;
    if (currentPage < totalPages - 1) {
      stopTimer(`form_page_${currentPage}`, { formId: form?._id, pageIndex: currentPage });
      const nextPage = currentPage + 1;
      track('form_page_viewed', { formId: form?._id, pageIndex: nextPage, pageTitle: pages[nextPage]?.title });
      startTimer(`form_page_${nextPage}`);
      setCurrentPage((p) => p + 1);
    }
  }, [currentPage, totalPages, validatePage, form?._id, pages, track, startTimer, stopTimer]);

  // Classic mode: previous page
  const handlePrevPage = useCallback(() => {
    if (currentPage > 0) {
      stopTimer(`form_page_${currentPage}`, { formId: form?._id, pageIndex: currentPage });
      const prevPage = currentPage - 1;
      track('form_page_viewed', { formId: form?._id, pageIndex: prevPage, pageTitle: pages[prevPage]?.title });
      startTimer(`form_page_${prevPage}`);
      setCurrentPage((p) => p - 1);
    }
  }, [currentPage, form?._id, pages, track, startTimer, stopTimer]);

  // Typeform mode: next field
  const handleTypeformNext = useCallback(() => {
    const field = allVisibleFields[currentFieldIndex];
    if (!field) return;
    if (!validateSingleField(field)) return;
    if (currentFieldIndex < totalTypeformFields - 1) {
      setCurrentFieldIndex((i) => i + 1);
    } else {
      handleSubmit();
    }
  }, [currentFieldIndex, totalTypeformFields, allVisibleFields, validateSingleField]);

  // Typeform mode: previous field
  const handleTypeformPrev = useCallback(() => {
    if (currentFieldIndex > 0) {
      setCurrentFieldIndex((i) => i - 1);
    }
  }, [currentFieldIndex]);

  // Submit
  const handleSubmit = useCallback(() => {
    // Validate all pages in classic mode
    if (!isTypeform) {
      let allValid = true;
      for (let i = 0; i < totalPages; i++) {
        if (!validatePage(i)) {
          allValid = false;
          setCurrentPage(i);
          break;
        }
      }
      if (!allValid) return;
    }

    const endTime = new Date();
    const response = {
      values,
      startedAt: startTime.toISOString(),
      completedAt: endTime.toISOString(),
      durationMs: endTime - startTime,
    };

    setSubmitted(true);
    submittedRef.current = true;
    stopTimer(`form_page_${currentPage}`, { formId: form?._id, pageIndex: currentPage });
    track('form_submitted', {
      formId: form?._id,
      formTitle: form?.title,
      mode,
      totalFields: allVisibleFields.length,
      durationMs: response.durationMs,
      pageCount: totalPages,
    });
    onComplete?.(response);
  }, [isTypeform, totalPages, validatePage, values, startTime, onComplete, currentPage, form, mode, allVisibleFields.length, track, stopTimer]);

  // Timer expiry handler (quiz mode)
  const handleTimerExpire = useCallback(() => {
    handleSubmit();
  }, [handleSubmit]);

  // Guard: no form
  if (!form) {
    return (
      <div className="text-center py-12 text-[var(--text-muted)]">
        <p className="font-mono text-sm">Aucun formulaire a afficher</p>
      </div>
    );
  }

  // Guard: already submitted
  if (submitted) {
    return (
      <div className="text-center py-12 space-y-3">
        <Send size={32} strokeWidth={1.5} className="mx-auto text-[var(--accent-primary)]" />
        <p className="text-sm text-[var(--text-primary)] font-medium">
          Reponse envoyee avec succes !
        </p>
      </div>
    );
  }

  // ===== TYPEFORM MODE =====
  if (isTypeform) {
    return (
      <div className="min-h-[60vh] flex flex-col">
        {/* Timer (quiz) */}
        {isQuiz && form.timeLimit && (
          <div className="mb-4">
            <FormTimer
              duration={form.timeLimit}
              onExpire={handleTimerExpire}
              paused={readOnly}
            />
          </div>
        )}

        {/* Progress */}
        <FormProgress
          current={currentFieldIndex + 1}
          total={totalTypeformFields}
          className="mb-8"
        />

        {/* Single field display */}
        <div className="flex-1 flex items-center justify-center">
          {currentTypeformField && (
            <div className="w-full max-w-xl space-y-6">
              {/* Field number */}
              <span className="text-xs font-mono text-[var(--accent-primary)]">
                {currentFieldIndex + 1} →
              </span>

              <FormField
                field={currentTypeformField}
                value={values[fk(currentTypeformField)]}
                onChange={(val) => handleFieldChange(fk(currentTypeformField), val, currentTypeformField.type)}
                error={errors[fk(currentTypeformField)]}
                disabled={readOnly}
                values={values}
                animate
              />

              {/* Navigation hint */}
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  onClick={handleTypeformNext}
                  disabled={readOnly}
                >
                  {currentFieldIndex === totalTypeformFields - 1
                    ? 'Envoyer'
                    : 'Suivant'
                  }
                  {currentFieldIndex === totalTypeformFields - 1 ? (
                    <Send size={14} strokeWidth={1.5} className="ml-1.5" />
                  ) : (
                    <ChevronRight size={14} strokeWidth={1.5} className="ml-1.5" />
                  )}
                </Button>
                <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                  ou appuyez sur <CornerDownLeft size={12} /> Entree
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom nav */}
        <div className="flex items-center justify-between mt-8">
          <Button
            variant="ghost"
            onClick={handleTypeformPrev}
            disabled={currentFieldIndex === 0}
          >
            <ChevronLeft size={14} strokeWidth={1.5} className="mr-1" />
            Precedent
          </Button>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {currentFieldIndex + 1} / {totalTypeformFields}
          </span>
        </div>
      </div>
    );
  }

  // ===== CLASSIC MODE =====
  const currentPageData = pages[currentPage];
  const isLastPage = currentPage === totalPages - 1;
  const isFirstPage = currentPage === 0;
  const hasSteps = totalPages > 1 && pages.some(p => p.title);

  return (
    <div className="space-y-6">
      {/* Header: title + timer */}
      <div className="flex items-center justify-between">
        {form.title && !compact && (
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {form.title}
          </h2>
        )}
        {isQuiz && form.timeLimit && (
          <FormTimer
            duration={form.timeLimit}
            onExpire={handleTimerExpire}
            paused={readOnly}
          />
        )}
      </div>

      {form.description && !compact && (
        <p className="text-sm text-[var(--text-muted)]">{form.description}</p>
      )}

      {/* Stepper (for multi-section forms with titled steps) */}
      {hasSteps ? (
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {pages.map((page, i) => {
            const isCompleted = i < currentPage;
            const isCurrent = i === currentPage;
            return (
              <React.Fragment key={page.pageId || i}>
                {i > 0 && (
                  <div className={`flex-shrink-0 w-8 h-px ${isCompleted ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-default)]'}`} />
                )}
                <button
                  onClick={() => { if (i < currentPage) setCurrentPage(i); }}
                  className={`flex items-center gap-2 flex-shrink-0 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isCurrent
                      ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] font-medium'
                      : isCompleted
                      ? 'text-[var(--accent-primary)] cursor-pointer hover:bg-[var(--bg-elevated)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                  disabled={i > currentPage}
                >
                  <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-semibold ${
                    isCompleted
                      ? 'bg-[var(--accent-primary)] text-white'
                      : isCurrent
                      ? 'border-2 border-[var(--accent-primary)] text-[var(--accent-primary)]'
                      : 'border border-[var(--border-default)] text-[var(--text-muted)]'
                  }`}>
                    {isCompleted ? <Check size={12} /> : i + 1}
                  </span>
                  <span className="hidden sm:inline whitespace-nowrap">{page.title || `Etape ${i + 1}`}</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      ) : totalPages > 1 ? (
        <FormProgress current={currentPage + 1} total={totalPages} />
      ) : null}

      {/* Section title (only if no stepper showing it already) */}
      {currentPageData?.title && !hasSteps && (
        <h3 className="text-sm font-medium text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
          {currentPageData.title}
        </h3>
      )}

      {currentPageData?.description && (
        <p className="text-xs text-[var(--text-muted)]">{currentPageData.description}</p>
      )}

      {/* Fields — 2-column grid respecting field.width */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
        {currentPageFields.map((field) => {
          const isFullWidth = field.width !== 'half' || ['textarea', 'file', 'section_header', 'divider'].includes(field.type);
          return (
            <div key={fk(field)} className={isFullWidth ? 'sm:col-span-2' : ''}>
              <FormField
                field={field}
                value={values[fk(field)]}
                onChange={(val) => handleFieldChange(fk(field), val, field.type)}
                error={errors[fk(field)]}
                disabled={readOnly}
                values={values}
              />
            </div>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
        <div>
          {!isFirstPage && (
            <Button variant="ghost" onClick={handlePrevPage}>
              <ChevronLeft size={14} strokeWidth={1.5} className="mr-1" />
              Precedent
            </Button>
          )}
        </div>
        <div>
          {isLastPage ? (
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={readOnly}
            >
              <Send size={14} strokeWidth={1.5} className="mr-1.5" />
              Envoyer
            </Button>
          ) : (
            <Button variant="primary" onClick={handleNextPage}>
              Suivant
              <ChevronRight size={14} strokeWidth={1.5} className="ml-1.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
