import type { PIIMatch, RedactorFn } from '../types.js';

/**
 * Creates a placeholder strategy that produces numbered tokens: [EMAIL_1], [PHONE_2], etc.
 * Same original value gets the same number across calls.
 */
export function createPlaceholderStrategy(): RedactorFn {
  const counters = new Map<string, number>();
  const valueToToken = new Map<string, string>();

  return (match: PIIMatch): string => {
    const existing = valueToToken.get(match.value);
    if (existing) return existing;

    const count = (counters.get(match.type) ?? 0) + 1;
    counters.set(match.type, count);
    const token = `[${match.type}_${count}]`;
    valueToToken.set(match.value, token);
    return token;
  };
}
