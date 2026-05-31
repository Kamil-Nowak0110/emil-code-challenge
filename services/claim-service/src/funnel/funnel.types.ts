export type FunnelFieldType =
  | 'text'
  | 'email'
  | 'tel'
  | 'date'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'number';

export interface FunnelFieldOption {
  label: string;
  value: string;
}

export interface FunnelField {
  id: string;
  name: string;
  label: string;
  type: FunnelFieldType;
  placeholder?: string;
  required?: boolean;
  options?: FunnelFieldOption[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

export interface FunnelStep {
  id: string;
  title: string;
  description?: string;
  fields: FunnelField[];
}

export interface FunnelConfigJson {
  id: string;
  name: string;
  version: number;
  isActive: boolean;
  abVariant?: string;
  theme?: {
    primaryColor?: string;
    borderRadius?: string;
  };
  steps: FunnelStep[];
  submitLabel?: string;
  successMessage?: string;
}

export const DEFAULT_FUNNEL_CONFIG: FunnelConfigJson = {
  id: 'default',
  name: 'Default Claim Funnel',
  version: 1,
  isActive: true,
  abVariant: 'A',
  theme: {
    primaryColor: '#0d9488',
    borderRadius: '12px',
  },
  steps: [
    {
      id: 'step-1',
      title: 'What happened?',
      description: 'Tell us about the incident so we can help you quickly.',
      fields: [
        {
          id: 'claim-type',
          name: 'claimType',
          label: 'Type of claim',
          type: 'select',
          required: true,
          options: [
            { label: 'Property damage', value: 'property_damage' },
            { label: 'Theft', value: 'theft' },
            { label: 'Accident', value: 'accident' },
            { label: 'Other', value: 'other' },
          ],
        },
        {
          id: 'incident-date',
          name: 'incidentDate',
          label: 'When did it happen?',
          type: 'date',
          required: true,
        },
        {
          id: 'description',
          name: 'description',
          label: 'Describe what happened',
          type: 'textarea',
          required: true,
          placeholder: 'Please provide as much detail as possible...',
          validation: { minLength: 10, maxLength: 2000 },
        },
      ],
    },
    {
      id: 'step-2',
      title: 'Policy details',
      description: 'We need your policy information to process the claim.',
      fields: [
        {
          id: 'policy-number',
          name: 'policyNumber',
          label: 'Policy number',
          type: 'text',
          required: true,
          placeholder: 'POL-XXXX-XXXX',
        },
      ],
    },
    {
      id: 'step-3',
      title: 'Contact information',
      description: 'How can we reach you about this claim?',
      fields: [
        {
          id: 'contact-email',
          name: 'contactEmail',
          label: 'Email address',
          type: 'email',
          required: true,
          placeholder: 'you@example.com',
        },
        {
          id: 'contact-phone',
          name: 'contactPhone',
          label: 'Phone number (optional)',
          type: 'tel',
          required: false,
          placeholder: '+49 ...',
        },
      ],
    },
    {
      id: 'step-4',
      title: 'Review & submit',
      description: 'Please review your information before submitting.',
      fields: [],
    },
  ],
  submitLabel: 'Submit claim',
  successMessage:
    'Your claim has been submitted successfully. We will review it and get back to you shortly.',
};
