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

export interface FunnelConfig {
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

export interface FunnelConfigResponse {
  config: FunnelConfig;
}

export interface ClaimFormData {
  [key: string]: string | boolean;
}

export interface WidgetConfig {
  apiUrl: string;
  funnelSlug?: string;
  userId: string;
  abVariant?: string;
  container?: string | HTMLElement;
  onSuccess?: (claimId: string) => void;
  onError?: (error: Error) => void;
}

declare global {
  interface Window {
    EmilClaimWidget: {
      init: (config: WidgetConfig) => void;
      destroy: () => void;
    };
  }
}
