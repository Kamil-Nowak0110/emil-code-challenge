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

export interface FunnelConfigEntity {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
  abVariant: string | null;
  config: FunnelConfigJson;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface FunnelVersionEntity {
  id: string;
  funnelConfigId: string;
  version: number;
  config: FunnelConfigJson;
  changelog: string | null;
  createdAt: string;
}

export const FIELD_TYPES: { value: FunnelFieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'email', label: 'Email' },
  { value: 'tel', label: 'Phone' },
  { value: 'date', label: 'Date' },
  { value: 'number', label: 'Number' },
  { value: 'textarea', label: 'Text area' },
  { value: 'select', label: 'Dropdown' },
  { value: 'radio', label: 'Radio buttons' },
  { value: 'checkbox', label: 'Checkbox' },
];

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
