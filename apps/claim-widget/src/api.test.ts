import { describe, it, expect } from 'vitest';
import { validateField } from './api';

describe('validateField', () => {
  it('requires value when field is required', () => {
    expect(validateField('', { required: true })).toBe('This field is required');
    expect(validateField('  ', { required: true })).toBe('This field is required');
  });

  it('enforces minLength', () => {
    expect(
      validateField('short', { validation: { minLength: 10 } }),
    ).toBe('Minimum 10 characters required');
  });

  it('passes valid input', () => {
    expect(validateField('long enough text', { required: true, validation: { minLength: 5 } })).toBeNull();
  });
});
