import { describe, it, expect } from 'vitest';
import { hashStrategy } from '../../src/strategies/hash.js';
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

describe('hashStrategy', () => {
  it('returns an 8-character hex string', () => {
    const result = hashStrategy(makeMatch());
    expect(result).toMatch(/^[a-f0-9]{8}$/);
  });

  it('is deterministic (same input produces same output)', () => {
    const match = makeMatch({ value: 'john@test.com' });
    const result1 = hashStrategy(match);
    const result2 = hashStrategy(match);
    expect(result1).toBe(result2);
  });

  it('different inputs produce different outputs', () => {
    const result1 = hashStrategy(makeMatch({ value: 'john@test.com' }));
    const result2 = hashStrategy(makeMatch({ value: 'jane@test.com' }));
    expect(result1).not.toBe(result2);
  });

  it('returns hex for various PII types', () => {
    const emailHash = hashStrategy(makeMatch({ type: 'EMAIL', value: 'user@example.com' }));
    const phoneHash = hashStrategy(makeMatch({ type: 'PHONE', value: '555-123-4567' }));
    const ssnHash = hashStrategy(makeMatch({ type: 'SSN', value: '123-45-6789' }));

    // All should be valid 8-char hex
    for (const hash of [emailHash, phoneHash, ssnHash]) {
      expect(hash).toMatch(/^[a-f0-9]{8}$/);
    }

    // All should be unique
    const hashes = new Set([emailHash, phoneHash, ssnHash]);
    expect(hashes.size).toBe(3);
  });
});
