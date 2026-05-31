import type { FunnelConfig, ClaimFormData } from './types';

export async function fetchFunnelConfig(
  apiUrl: string,
  slug: string,
  abVariant?: string,
): Promise<FunnelConfig> {
  const params = abVariant ? `?abVariant=${encodeURIComponent(abVariant)}` : '';
  const res = await fetch(`${apiUrl}/api/v1/funnel/configs/${slug}${params}`);
  if (!res.ok) {
    throw new Error(`Failed to load funnel config: ${res.statusText}`);
  }
  const data = await res.json();
  return data.config ?? data;
}

export async function submitClaim(
  apiUrl: string,
  userId: string,
  formData: ClaimFormData,
): Promise<{ id: string }> {
  const payload = {
    userId,
    policyNumber: String(formData.policyNumber ?? ''),
    incidentDate: String(formData.incidentDate ?? ''),
    description: String(formData.description ?? ''),
    claimType: String(formData.claimType ?? ''),
    contactEmail: String(formData.contactEmail ?? ''),
    contactPhone: formData.contactPhone
      ? String(formData.contactPhone)
      : undefined,
  };

  const res = await fetch(`${apiUrl}/api/v1/claims`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.message?.join?.(', ') ?? err.message ?? `Submit failed: ${res.statusText}`,
    );
  }

  return res.json();
}

export function validateField(
  value: string | boolean | undefined,
  field: { required?: boolean; validation?: { minLength?: number; maxLength?: number; pattern?: string } },
): string | null {
  if (field.required && (!value || (typeof value === 'string' && !value.trim()))) {
    return 'This field is required';
  }
  if (typeof value !== 'string') return null;

  const v = field.validation;
  if (v?.minLength && value.length < v.minLength) {
    return `Minimum ${v.minLength} characters required`;
  }
  if (v?.maxLength && value.length > v.maxLength) {
    return `Maximum ${v.maxLength} characters allowed`;
  }
  if (v?.pattern && !new RegExp(v.pattern).test(value)) {
    return 'Invalid format';
  }
  return null;
}
