import { describe, it, expect } from 'vitest';
import { createPlaceholderStrategy } from '../../src/strategies/placeholder.js';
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

describe('createPlaceholderStrategy', () => {
  it('creates numbered tokens [EMAIL_1], [EMAIL_2] for different emails', () => {
    const strategy = createPlaceholderStrategy();

    const result1 = strategy(makeMatch({ value: 'john@test.com' }));
    const result2 = strategy(makeMatch({ value: 'jane@test.com' }));

    expect(result1).toBe('[EMAIL_1]');
    expect(result2).toBe('[EMAIL_2]');
  });

  it('reuses the same token for the same value', () => {
    const strategy = createPlaceholderStrategy();

    const first = strategy(makeMatch({ value: 'john@test.com' }));
    const second = strategy(makeMatch({ value: 'john@test.com', start: 50, end: 63 }));

    expect(first).toBe('[EMAIL_1]');
    expect(second).toBe('[EMAIL_1]');
  });

  it('different types get their own counters', () => {
    const strategy = createPlaceholderStrategy();

    const emailToken = strategy(makeMatch({
      type: 'EMAIL',
      value: 'john@test.com',
      detector: 'email',
    }));
    const phoneToken = strategy(makeMatch({
      type: 'PHONE',
      value: '555-123-4567',
      detector: 'phone',
    }));

    expect(emailToken).toBe('[EMAIL_1]');
    expect(phoneToken).toBe('[PHONE_1]');
  });

  it('increments counters independently per type', () => {
    const strategy = createPlaceholderStrategy();

    strategy(makeMatch({ type: 'EMAIL', value: 'a@test.com' }));
    strategy(makeMatch({ type: 'PHONE', value: '555-111-1111' }));
    const email2 = strategy(makeMatch({ type: 'EMAIL', value: 'b@test.com' }));
    const phone2 = strategy(makeMatch({ type: 'PHONE', value: '555-222-2222' }));

    expect(email2).toBe('[EMAIL_2]');
    expect(phone2).toBe('[PHONE_2]');
  });

  it('PIIMatch has the expected fields', () => {
    const match = makeMatch();
    expect(typeof match.type).toBe('string');
    expect(typeof match.value).toBe('string');
    expect(typeof match.start).toBe('number');
    expect(typeof match.end).toBe('number');
    expect(typeof match.confidence).toBe('number');
    expect(typeof match.detector).toBe('string');
  });
});
