import type { PIIMatch, RedactorFn } from '../types.js';

/**
 * Category strategy: replaces with type label only. [EMAIL], [PHONE], etc.
 * No counting — simpler output.
 */
export const categoryStrategy: RedactorFn = (match: PIIMatch): string => {
  return `[${match.type}]`;
};
