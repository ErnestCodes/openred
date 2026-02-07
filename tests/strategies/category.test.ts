import { describe, it, expect } from 'vitest';
import { categoryStrategy } from '../../src/strategies/category.js';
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

describe('categoryStrategy', () => {
  it('returns [EMAIL] for an email match', () => {
    const result = categoryStrategy(makeMatch({ type: 'EMAIL' }));
    expect(result).toBe('[EMAIL]');
  });

  it('returns [PHONE] for a phone match', () => {
    const result = categoryStrategy(makeMatch({
      type: 'PHONE',
      value: '555-123-4567',
      detector: 'phone',
    }));
    expect(result).toBe('[PHONE]');
  });

  it('returns [SSN] for an SSN match', () => {
    const result = categoryStrategy(makeMatch({
      type: 'SSN',
      value: '123-45-6789',
      detector: 'ssn',
    }));
    expect(result).toBe('[SSN]');
  });

  it('returns [CREDIT_CARD] for a credit card match', () => {
    const result = categoryStrategy(makeMatch({
      type: 'CREDIT_CARD',
      value: '4111-1111-1111-1111',
      detector: 'credit-card',
    }));
    expect(result).toBe('[CREDIT_CARD]');
  });

  it('returns [IP_ADDRESS] for an IP address match', () => {
    const result = categoryStrategy(makeMatch({
      type: 'IP_ADDRESS',
      value: '203.0.113.50',
      detector: 'ip-address',
    }));
    expect(result).toBe('[IP_ADDRESS]');
  });

  it('returns the same token regardless of value', () => {
    const result1 = categoryStrategy(makeMatch({ type: 'EMAIL', value: 'john@test.com' }));
    const result2 = categoryStrategy(makeMatch({ type: 'EMAIL', value: 'jane@test.com' }));
    expect(result1).toBe(result2);
    expect(result1).toBe('[EMAIL]');
  });
});
