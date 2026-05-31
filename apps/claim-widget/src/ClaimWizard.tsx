import { useState, useEffect, useCallback } from 'react';
import type { WidgetConfig, FunnelConfig, ClaimFormData } from './types';
import { fetchFunnelConfig, submitClaim, validateField } from './api';
import { FieldRenderer, ReviewStep } from './components/FieldRenderer';
import { StepIndicator } from './components/StepIndicator';

interface ClaimWizardProps {
  config: WidgetConfig;
}

export function ClaimWizard({ config }: ClaimWizardProps) {
  const [funnel, setFunnel] = useState<FunnelConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<ClaimFormData>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [claimId, setClaimId] = useState<string | null>(null);

  const primaryColor = funnel?.theme?.primaryColor ?? '#0d9488';
  const borderRadius = funnel?.theme?.borderRadius ?? '12px';

  useEffect(() => {
    fetchFunnelConfig(
      config.apiUrl,
      config.funnelSlug ?? 'default',
      config.abVariant,
    )
      .then(setFunnel)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [config.apiUrl, config.funnelSlug, config.abVariant]);

  const handleChange = useCallback((name: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const validateCurrentStep = (): boolean => {
    if (!funnel) return false;
    const step = funnel.steps[currentStep];
    const errors: Record<string, string> = {};

    for (const field of step.fields) {
      const err = validateField(formData[field.name], field);
      if (err) errors[field.name] = err;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setCurrentStep((s) => Math.min(s + 1, (funnel?.steps.length ?? 1) - 1));
  };

  const handleBack = () => {
    setCurrentStep((s) => Math.max(s - 1, 0));
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return;
    setSubmitting(true);
    setError(null);

    try {
      const result = await submitClaim(config.apiUrl, config.userId, formData);
      setClaimId(result.id);
      setSubmitted(true);
      config.onSuccess?.(result.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Submission failed';
      setError(message);
      config.onError?.(err instanceof Error ? err : new Error(message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="emil-claim-widget widget-card max-w-lg mx-auto p-10">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Preparing your claim form…</p>
        </div>
      </div>
    );
  }

  if (error && !funnel) {
    return (
      <div className="emil-claim-widget widget-card max-w-lg mx-auto p-6 border-red-100">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Unable to load form</h3>
            <p className="text-sm text-slate-600 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!funnel) return null;

  if (submitted) {
    return (
      <div className="emil-claim-widget widget-card max-w-lg mx-auto overflow-hidden">
        <div className="px-8 py-10 text-center" style={{ background: `linear-gradient(180deg, ${primaryColor}12 0%, transparent 100%)` }}>
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full mb-5"
            style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900">Claim submitted</h3>
          <p className="text-slate-600 mt-2 max-w-sm mx-auto leading-relaxed">
            {funnel.successMessage ?? 'Your claim has been submitted successfully. We will be in touch shortly.'}
          </p>
          {claimId && (
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-sm">
              <span className="text-slate-500">Reference</span>
              <span className="font-mono font-semibold text-slate-800">{claimId.slice(0, 8)}…</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const step = funnel.steps[currentStep];
  const isReviewStep = step.fields.length === 0;
  const isLastStep = currentStep === funnel.steps.length - 1;
  const allFields = funnel.steps.flatMap((s) => s.fields);
  const progress = Math.round(((currentStep + 1) / funnel.steps.length) * 100);

  return (
    <div className="emil-claim-widget widget-card max-w-lg mx-auto">
      <div
        className="px-6 py-4 border-b border-slate-100"
        style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)` }}
      >
        <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">Insurance claim</p>
        <h1 className="text-white text-lg font-bold mt-0.5">File a new claim</h1>
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-white/90 text-xs font-semibold tabular-nums">{progress}%</span>
        </div>
      </div>

      <StepIndicator
        steps={funnel.steps.map((s) => ({ id: s.id, title: s.title }))}
        currentIndex={currentStep}
        primaryColor={primaryColor}
      />

      <div className="px-6 pb-6 pt-2">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">{step.title}</h2>
        {step.description && (
          <p className="text-slate-500 mt-1.5 mb-6 text-sm leading-relaxed">{step.description}</p>
        )}
        {!step.description && <div className="mb-6" />}

        {isReviewStep ? (
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
            <ReviewStep formData={formData} fields={allFields} />
          </div>
        ) : (
          step.fields.map((field) => (
            <FieldRenderer
              key={field.id}
              field={field}
              value={formData[field.name] ?? ''}
              error={fieldErrors[field.name]}
              onChange={handleChange}
              primaryColor={primaryColor}
              borderRadius={borderRadius}
            />
          ))
        )}

        {error && (
          <div className="mb-4 mt-4 flex gap-2 p-3.5 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
          <button type="button" onClick={handleBack} disabled={currentStep === 0} className="widget-btn-ghost">
            ← Back
          </button>

          {isLastStep ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="widget-btn-primary"
              style={{ backgroundColor: primaryColor, borderRadius }}
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Submitting…
                </>
              ) : (
                (funnel.submitLabel ?? 'Submit claim')
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="widget-btn-primary"
              style={{ backgroundColor: primaryColor, borderRadius }}
            >
              Continue →
            </button>
          )}
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-4">
          Your data is transmitted securely · Step {currentStep + 1} of {funnel.steps.length}
        </p>
      </div>
    </div>
  );
}
