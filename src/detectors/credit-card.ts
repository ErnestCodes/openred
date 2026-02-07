import type { PIIDetector, PIIMatch } from '../types.js';
import { luhnCheck, stripNonDigits } from '../utils/validation.js';

const CC_SEPARATED_RE = /\d{4}[ -]\d{4}[ -]\d{4}[ -]\d{1,7}|\d{4}[ -]\d{6}[ -]\d{5}/g;
const CC_BARE_RE = /\b\d{13,19}\b/g;

function isKnownPrefix(digits: string): boolean {
  const first = parseInt(digits[0], 10);
  return first >= 3 && first <= 6;
}

function isPrecededByIdMarker(text: string, index: number): boolean {
  const before = text.slice(Math.max(0, index - 10), index).trimEnd();
  return /[#]$/.test(before) || /\bID\s*:?\s*$/.test(before) || /\bNo\.?\s*$/.test(before);
}

function validateMatch(text: string, match: RegExpExecArray, isSeparated: boolean): PIIMatch | null {
  const value = match[0].trim();
  const digits = stripNonDigits(value);
  if (digits.length < 13 || digits.length > 19) return null;
  if (!isKnownPrefix(digits)) return null;
  if (!luhnCheck(digits)) return null;
  return {
    type: 'CREDIT_CARD',
    value,
    start: match.index,
    end: match.index + value.length,
    confidence: isSeparated ? 0.95 : 0.8,
    detector: 'credit-card',
  };
}

export const CreditCardDetector: PIIDetector = {
  name: 'credit-card',
  type: 'CREDIT_CARD',
  confidence: 'high',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    let match: RegExpExecArray | null;

    CC_SEPARATED_RE.lastIndex = 0;
    while ((match = CC_SEPARATED_RE.exec(text)) !== null) {
      const m = validateMatch(text, match, true);
      if (m) matches.push(m);
    }

    CC_BARE_RE.lastIndex = 0;
    while ((match = CC_BARE_RE.exec(text)) !== null) {
      if (isPrecededByIdMarker(text, match.index)) continue;
      const m = validateMatch(text, match, false);
      if (m) matches.push(m);
    }

    return matches;
  },
};
