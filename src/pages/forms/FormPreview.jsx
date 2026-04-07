import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle2, ChevronLeft, ChevronRight, Send, AlertCircle,
  FileText, Loader2
} from 'lucide-react';
import {
  Button, LoadingState, ProgressBar, Stack, Flex, Text, Heading,
  Label, FormField, Input, Textarea, Select, Radio, RadioGroup,
  Checkbox, CheckboxGroup, NumberInput, DateInput, FileInput
} from '../../components/ui';
import { apiUrl } from '../../config/api';

// ─── Field evaluates whether its conditions are met ────────────────
function evaluateConditions(conditions, answers) {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every(cond => {
    const val = answers[cond.fieldId];
    const strVal = val != null ? String(val) : '';
    switch (cond.operator) {
      case 'equals': return strVal === String(cond.value);
      case 'not_equals': return strVal !== String(cond.value);
      case 'contains': return strVal.includes(String(cond.value));
      case 'not_contains': return !strVal.includes(String(cond.value));
      case 'is_empty': return !val || strVal === '';
      case 'is_not_empty': return !!val && strVal !== '';
      case 'greater_than': return Number(val) > Number(cond.value);
      case 'less_than': return Number(val) < Number(cond.value);
      default: return true;
    }
  });
}

// ─── Individual field renderer ──────────────────────────────────────
function FieldRenderer({ field, value, onChange, error }) {
  const id = `field-${field.fieldId}`;

  if (field.type === 'section_header') {
    return (
      <div className="pt-4 pb-1">
        <Heading size="sm" className="text-[var(--text-primary)] uppercase tracking-wide">
          {field.label}
        </Heading>
        {field.helpText && (
          <Text size="sm" className="text-[var(--text-muted)] mt-0.5">{field.helpText}</Text>
        )}
      </div>
    );
  }

  if (field.type === 'divider') {
    return <hr className="border-[var(--border-subtle)]" />;
  }

  if (field.type === 'description') {
    return (
      <div className="py-1">
        <Text size="sm" className="text-[var(--text-secondary)]">{field.label}</Text>
      </div>
    );
  }

  const required = field.validation?.required;

  return (
    <FormField
      label={field.label}
      required={required}
      hint={field.helpText}
      error={error}
    >
      {(field.type === 'text' || field.type === 'email' || field.type === 'phone') && (
        <Input
          id={id}
          type={field.type === 'phone' ? 'tel' : field.type}
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder || ''}
          hasError={!!error}
        />
      )}

      {field.type === 'number' && (
        <NumberInput
          id={id}
          value={value ?? ''}
          onChange={v => onChange(v)}
          min={field.validation?.min}
          max={field.validation?.max}
          placeholder={field.placeholder || ''}
        />
      )}

      {field.type === 'date' && (
        <DateInput
          id={id}
          value={value || ''}
          onChange={v => onChange(v)}
          placeholder={field.placeholder || ''}
        />
      )}

      {field.type === 'textarea' && (
        <Textarea
          id={id}
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder || ''}
          rows={4}
        />
      )}

      {field.type === 'select' && (
        <Select
          id={id}
          value={value || ''}
          onChange={e => onChange(e.target.value)}
        >
          <option value="">-- Choisir --</option>
          {(field.options || []).map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </Select>
      )}

      {field.type === 'multiselect' && (
        <CheckboxGroup
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
          options={(field.options || []).map(opt => ({ value: opt.value, label: opt.label }))}
        />
      )}

      {field.type === 'radio' && (
        <RadioGroup
          value={value || ''}
          onChange={onChange}
          options={(field.options || []).map(opt => ({ value: opt.value, label: opt.label }))}
        />
      )}

      {field.type === 'checkbox' && (
        <CheckboxGroup
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
          options={(field.options || []).map(opt => ({ value: opt.value, label: opt.label }))}
        />
      )}

      {field.type === 'file' && (
        <FileInput
          id={id}
          onChange={files => onChange(files)}
          accept={field.acceptedFileTypes?.join(',') || undefined}
        />
      )}

      {field.type === 'rating' && (
        <StarRating value={value || 0} onChange={onChange} max={5} />
      )}

      {field.type === 'scale' && (
        <ScaleInput
          value={value ?? null}
          onChange={onChange}
          min={field.scaleMin ?? 1}
          max={field.scaleMax ?? 10}
          minLabel={field.scaleMinLabel || ''}
          maxLabel={field.scaleMaxLabel || ''}
        />
      )}
    </FormField>
  );
}

// ─── Star rating input ──────────────────────────────────────────────
function StarRating({ value, onChange, max = 5 }) {
  const [hovered, setHovered] = useState(null);
  return (
    <Flex gap={1} align="center">
      {Array.from({ length: max }, (_, i) => i + 1).map(star => (
        <button
          key={star}
          type="button"
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(null)}
          onClick={() => onChange(star)}
          className={`text-2xl transition-colors ${
            star <= (hovered ?? value)
              ? 'text-amber-400'
              : 'text-[var(--text-muted)]'
          } hover:scale-110`}
        >
          ★
        </button>
      ))}
      {value > 0 && (
        <Text size="sm" className="text-[var(--text-muted)] ml-2">{value}/{max}</Text>
      )}
    </Flex>
  );
}

// ─── Scale input (NPS-style) ────────────────────────────────────────
function ScaleInput({ value, onChange, min, max, minLabel, maxLabel }) {
  const range = Array.from({ length: max - min + 1 }, (_, i) => i + min);
  return (
    <Stack gap={1}>
      <Flex gap={1} align="center">
        {range.map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-lg text-sm font-medium transition-all border ${
              value === n
                ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] shadow-md'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
            }`}
          >
            {n}
          </button>
        ))}
      </Flex>
      {(minLabel || maxLabel) && (
        <Flex justify="between">
          <Text size="xs" className="text-[var(--text-muted)]">{minLabel}</Text>
          <Text size="xs" className="text-[var(--text-muted)]">{maxLabel}</Text>
        </Flex>
      )}
    </Stack>
  );
}

// ─── Thank-you screen ───────────────────────────────────────────────
function ThankYouScreen({ message, onReset }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
        <CheckCircle2 size={36} className="text-emerald-600" />
      </div>
      <Heading size="lg" className="text-[var(--text-primary)] mb-3">
        Réponse envoyée !
      </Heading>
      <Text className="text-[var(--text-secondary)] max-w-md mb-8">
        {message || 'Merci pour votre réponse !'}
      </Text>
      <Button variant="secondary" size="sm" onClick={onReset}>
        Soumettre une nouvelle réponse
      </Button>
    </div>
  );
}

// ─── Main FormPreview component ─────────────────────────────────────
export default function FormPreview() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // ── Fetch form ──────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    fetch(apiUrl(`forms/${id}`))
      .then(r => {
        if (!r.ok) throw new Error('Formulaire introuvable');
        return r.json();
      })
      .then(data => {
        if (!data || data.error) throw new Error('Formulaire invalide');
        setForm(data);
      })
      .catch(err => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Chargement du formulaire..." />;

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
          <AlertCircle size={32} className="text-red-500" />
        </div>
        <Heading size="md" className="text-[var(--text-primary)] mb-2">Formulaire introuvable</Heading>
        <Text className="text-[var(--text-muted)] mb-6">{loadError}</Text>
        <Button variant="secondary" onClick={() => navigate('/forms')}>
          Retour aux formulaires
        </Button>
      </div>
    );
  }

  if (submitted) {
    return (
      <ThankYouScreen
        message={form.successMessage}
        onReset={() => {
          setSubmitted(false);
          setAnswers({});
          setCurrentPageIndex(0);
        }}
      />
    );
  }

  const pages = form.pages || [];
  const totalPages = pages.length;
  const currentPage = pages[currentPageIndex] || pages[0];
  const isLastPage = currentPageIndex === totalPages - 1;

  // Visible fields on this page (conditional logic)
  const visibleFields = (currentPage?.fields || []).filter(field =>
    evaluateConditions(field.conditions, answers)
  );

  // ── Answer update ───────────────────────────────────────────────
  const setAnswer = (fieldId, val) => {
    setAnswers(prev => ({ ...prev, [fieldId]: val }));
    if (errors[fieldId]) {
      setErrors(prev => { const next = { ...prev }; delete next[fieldId]; return next; });
    }
  };

  // ── Validate current page ───────────────────────────────────────
  const validatePage = () => {
    const newErrors = {};
    visibleFields.forEach(field => {
      if (['section_header', 'divider', 'description'].includes(field.type)) return;
      if (!field.validation?.required) return;
      const val = answers[field.fieldId];
      const isEmpty =
        val === undefined ||
        val === null ||
        val === '' ||
        (Array.isArray(val) && val.length === 0);
      if (isEmpty) {
        newErrors[field.fieldId] = 'Ce champ est requis';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Navigate pages ──────────────────────────────────────────────
  const goNext = () => {
    if (!validatePage()) return;
    if (!isLastPage) setCurrentPageIndex(i => i + 1);
  };

  const goPrev = () => {
    if (currentPageIndex > 0) setCurrentPageIndex(i => i - 1);
  };

  // ── Submit ──────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePage()) return;

    setSubmitting(true);
    try {
      // Convert answers object to array of { fieldId, value }
      const answersArray = Object.entries(answers).map(([fieldId, value]) => ({
        fieldId,
        value,
      }));

      const res = await fetch(apiUrl(`forms/${id}/responses`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: answersArray, status: 'complete' }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Erreur lors de l\'envoi');
      }

      setSubmitted(true);
    } catch (err) {
      setErrors(prev => ({ ...prev, _submit: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent = totalPages > 1
    ? Math.round(((currentPageIndex + 1) / totalPages) * 100)
    : 100;

  // ─── Render ─────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      {/* Header bar */}
      <div className="sticky top-0 z-10 bg-[var(--bg-primary)] border-b border-[var(--border-subtle)] px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate(`/forms/${id}`)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            title="Retour"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex-1 min-w-0">
            <Text size="sm" className="font-semibold text-[var(--text-primary)] truncate">
              {form.title}
            </Text>
            {totalPages > 1 && (
              <Text size="xs" className="text-[var(--text-muted)]">
                Étape {currentPageIndex + 1} sur {totalPages}
              </Text>
            )}
          </div>
          {totalPages > 1 && (
            <Text size="xs" className="text-[var(--text-muted)] tabular-nums flex-shrink-0">
              {progressPercent}%
            </Text>
          )}
        </div>

        {/* Progress bar */}
        {totalPages > 1 && (
          <div className="max-w-2xl mx-auto mt-2">
            <ProgressBar value={progressPercent} max={100} size="sm" color="primary" />
          </div>
        )}
      </div>

      {/* Form content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Form & page title */}
        {(currentPageIndex === 0 && form.description) && (
          <div className="mb-8">
            <Heading size="lg" className="text-[var(--text-primary)] mb-2">
              {form.title}
            </Heading>
            <Text className="text-[var(--text-secondary)]">{form.description}</Text>
          </div>
        )}

        {/* Current page title */}
        {currentPage?.title && (
          <div className="mb-6">
            <Heading size="md" className="text-[var(--text-primary)]">
              {currentPage.title}
            </Heading>
            {currentPage.description && (
              <Text size="sm" className="text-[var(--text-secondary)] mt-1">
                {currentPage.description}
              </Text>
            )}
          </div>
        )}

        {/* Empty page notice */}
        {visibleFields.length === 0 && (
          <div className="text-center py-16">
            <FileText size={40} className="text-[var(--text-muted)] mx-auto mb-3" />
            <Text className="text-[var(--text-muted)]">Aucun champ visible sur cette page.</Text>
          </div>
        )}

        {/* Submit-level error */}
        {errors._submit && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <Text size="sm" className="text-red-700">{errors._submit}</Text>
          </div>
        )}

        {/* Fields */}
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap={5}>
            {visibleFields.map(field => (
              <FieldRenderer
                key={field.fieldId}
                field={field}
                value={answers[field.fieldId]}
                onChange={val => setAnswer(field.fieldId, val)}
                error={errors[field.fieldId]}
              />
            ))}
          </Stack>

          {/* Navigation / Submit */}
          <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
            <Flex justify="between" align="center">
              {currentPageIndex > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  icon={ChevronLeft}
                  onClick={goPrev}
                >
                  Précédent
                </Button>
              ) : (
                <div />
              )}

              {isLastPage ? (
                <Button
                  type="submit"
                  variant="primary-solid"
                  icon={submitting ? null : Send}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Flex align="center" gap={2}>
                      <Loader2 size={18} className="animate-spin" />
                      Envoi en cours...
                    </Flex>
                  ) : (
                    form.submitButtonText || 'Soumettre'
                  )}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary-solid"
                  onClick={goNext}
                >
                  Suivant
                  <ChevronRight size={16} />
                </Button>
              )}
            </Flex>
          </div>
        </form>
      </div>
    </div>
  );
}
