import { describe, it, expect } from 'vitest';
import { aggregate } from '../src/aggregator.js';
import type { PIIMatch } from '../src/types.js';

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

describe('aggregate', () => {
  it('sorts matches by start position', () => {
    const matches: PIIMatch[] = [
      makeMatch({ start: 20, end: 33, value: 'jane@test.com' }),
      makeMatch({ start: 0, end: 13, value: 'john@test.com' }),
      makeMatch({ start: 10, end: 22, type: 'PHONE', value: '555-123-4567', detector: 'phone' }),
    ];

    // Use 'first' strategy to avoid overlap resolution altering results unexpectedly
    const result = aggregate(matches, { overlapResolution: 'first' });

    // Verify the output is ordered by start position
    for (let i = 1; i < result.length; i++) {
      expect(result[i].start).toBeGreaterThanOrEqual(result[i - 1].start);
    }
    // First match should be the one starting at position 0
    expect(result[0].start).toBe(0);
  });

  it('resolves overlapping matches with "longest" strategy (keeps longer match)', () => {
    const shorter: PIIMatch = makeMatch({
      type: 'EMAIL',
      value: 'john@test',
      start: 0,
      end: 9,
      confidence: 0.9,
      detector: 'email',
    });
    const longer: PIIMatch = makeMatch({
      type: 'EMAIL',
      value: 'john@test.com',
      start: 0,
      end: 13,
      confidence: 0.8,
      detector: 'email-extended',
    });

    const result = aggregate([shorter, longer], { overlapResolution: 'longest' });

    expect(result).toHaveLength(1);
    expect(result[0].end).toBe(13);
    expect(result[0].value).toBe('john@test.com');
  });

  it('resolves overlapping matches with "highest-confidence" strategy (keeps higher confidence)', () => {
    const lowConf: PIIMatch = makeMatch({
      type: 'EMAIL',
      value: 'john@test.com',
      start: 0,
      end: 13,
      confidence: 0.7,
      detector: 'email-basic',
    });
    const highConf: PIIMatch = makeMatch({
      type: 'EMAIL',
      value: 'john@test',
      start: 0,
      end: 9,
      confidence: 0.99,
      detector: 'email-strict',
    });

    const result = aggregate([lowConf, highConf], { overlapResolution: 'highest-confidence' });

    expect(result).toHaveLength(1);
    expect(result[0].confidence).toBe(0.99);
    expect(result[0].detector).toBe('email-strict');
  });

  it('resolves overlapping matches with "first" strategy (keeps first)', () => {
    const first: PIIMatch = makeMatch({
      type: 'EMAIL',
      value: 'john@test',
      start: 0,
      end: 9,
      confidence: 0.7,
      detector: 'email-basic',
    });
    const second: PIIMatch = makeMatch({
      type: 'EMAIL',
      value: 'john@test.com',
      start: 0,
      end: 13,
      confidence: 0.99,
      detector: 'email-strict',
    });

    const result = aggregate([first, second], { overlapResolution: 'first' });

    expect(result).toHaveLength(1);
    // 'first' strategy keeps the first match (earliest start, then highest confidence tie-break)
    // After sorting by start (both 0), tie-break by confidence desc puts highConf first
    // With 'first' strategy, the first in sorted order wins
    expect(result[0].detector).toBe('email-strict');
  });

  it('filters by minConfidence (removes matches below threshold)', () => {
    const matches: PIIMatch[] = [
      makeMatch({ confidence: 0.9, start: 0, end: 13 }),
      makeMatch({ confidence: 0.5, start: 20, end: 32, type: 'PHONE', value: '555-123-4567', detector: 'phone' }),
      makeMatch({ confidence: 0.3, start: 40, end: 51, type: 'SSN', value: '123-45-6789', detector: 'ssn' }),
    ];

    const result = aggregate(matches, { minConfidence: 0.6 });

    expect(result).toHaveLength(1);
    expect(result[0].confidence).toBe(0.9);
    expect(result[0].type).toBe('EMAIL');
  });

  it('handles empty input', () => {
    const result = aggregate([]);
    expect(result).toEqual([]);
  });

  it('keeps non-overlapping matches intact', () => {
    const matches: PIIMatch[] = [
      makeMatch({ type: 'EMAIL', value: 'john@test.com', start: 0, end: 13 }),
      makeMatch({ type: 'PHONE', value: '555-123-4567', start: 20, end: 32, detector: 'phone' }),
    ];

    const result = aggregate(matches);

    expect(result).toHaveLength(2);
    expect(result[0].type).toBe('EMAIL');
    expect(result[1].type).toBe('PHONE');
  });

  it('PIIMatch objects have required shape', () => {
    const match = makeMatch();
    expect(typeof match.type).toBe('string');
    expect(typeof match.value).toBe('string');
    expect(typeof match.start).toBe('number');
    expect(typeof match.end).toBe('number');
    expect(typeof match.confidence).toBe('number');
    expect(match.confidence).toBeGreaterThanOrEqual(0);
    expect(match.confidence).toBeLessThanOrEqual(1);
    expect(typeof match.detector).toBe('string');
  });
});
