import { describe, it, expect } from 'vitest';
import { maskStrategy } from '../../src/strategies/mask.js';
import type { PIIMatch } from '../../src/types.js';

function makeMatch(overrides: Partial<PIIMatch> = {}): PIIMatch {
  return {
    type: 'EMAIL',
    value: 'john@test.com',
    start: 0,
    end: 13,
    confidence: 0.95,
    detector: 'email',
    ...overrides,
  };
}

describe('maskStrategy', () => {
  it('masks EMAIL with partial reveal (first char + masked)', () => {
    const result = maskStrategy(makeMatch({
      type: 'EMAIL',
      value: 'john@example.com',
    }));

    // First char of local part preserved, rest masked
    expect(result).toMatch(/^j███@e███\.com$/);
    // Should not contain the full original email
    expect(result).not.toBe('john@example.com');
    // Should contain mask characters
    expect(result).toContain('███');
  });

  it('masks SSN keeping last 4 digits', () => {
    const result = maskStrategy(makeMatch({
      type: 'SSN',
      value: '123-45-6789',
      detector: 'ssn',
    }));

    expect(result).toBe('███-██-6789');
    // Last 4 digits visible
    expect(result).toContain('6789');
    // First digits hidden
    expect(result).not.toContain('123');
  });

  it('masks CREDIT_CARD keeping last 4 digits', () => {
    const result = maskStrategy(makeMatch({
      type: 'CREDIT_CARD',
      value: '4111-1111-1111-1111',
      detector: 'credit-card',
    }));

    expect(result).toBe('████-████-████-1111');
    // Last 4 digits visible
    expect(result).toContain('1111');
    // First groups are masked
    expect(result).toContain('████');
  });

  it('masks PHONE keeping last 4 digits', () => {
    const result = maskStrategy(makeMatch({
      type: 'PHONE',
      value: '555-123-4567',
      detector: 'phone',
    }));

    // Phone mask: block chars for all but last 4 digits
    expect(result).toContain('4567');
    // The leading digits should be masked
    expect(result).not.toMatch(/^555/);
    expect(result).toContain('█');
  });

  it('masks unknown types with generic masking', () => {
    const result = maskStrategy(makeMatch({
      type: 'CUSTOM_TYPE',
      value: 'SensitiveData123',
      detector: 'custom',
    }));

    // Generic masking: first char + masked middle + last char
    expect(result[0]).toBe('S');
    expect(result[result.length - 1]).toBe('3');
    expect(result).toContain('█');
    expect(result.length).toBe('SensitiveData123'.length);
  });
});
