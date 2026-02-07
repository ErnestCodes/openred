import { createHash } from 'node:crypto';
import type { PIIMatch, RedactorFn } from '../types.js';

function shortHash(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 8);
}

export const hashStrategy: RedactorFn = (match: PIIMatch): string => {
  return shortHash(match.value);
};
