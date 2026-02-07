import type { PIIDetector, PIIMatch } from '../types.js';
import { countDigits } from '../utils/validation.js';

const PHONE_RE = /(?:\+\d{1,3}[\s.-]?)\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}|(?:\(?\d{2,4}\)?[\s.-])\d{3,4}[\s.-]?\d{3,4}|\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]\d{3,4}/g;

function hasSeparator(s: string): boolean {
  return /[.\s()-]/.test(s);
}

export const PhoneDetector: PIIDetector = {
  name: 'phone',
  type: 'PHONE',
  confidence: 'high',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    PHONE_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = PHONE_RE.exec(text)) !== null) {
      const value = match[0];
      const digits = countDigits(value);
      if (digits < 7 || digits > 15) continue;
      if (!hasSeparator(value) && !value.startsWith('+')) continue;
      if (match.index > 0 && text[match.index - 1] === '#') continue;

      // Higher confidence for formatted numbers
      const conf = value.startsWith('+') ? 0.95 : hasSeparator(value) ? 0.85 : 0.6;
      matches.push({
        type: 'PHONE',
        value,
        start: match.index,
        end: match.index + value.length,
        confidence: conf,
        detector: 'phone',
      });
    }
    return matches;
  },
};
