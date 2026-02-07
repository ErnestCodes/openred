import type { PIIDetector, PIIMatch } from '../types.js';

// Matches common date formats that could be dates of birth:
//   MM/DD/YYYY, MM-DD-YYYY, DD/MM/YYYY, YYYY-MM-DD
//   Also: Jan 15, 1990  /  15 January 1990  /  January 15th, 1990
const DATE_NUMERIC_RE = /\b(?:0?[1-9]|1[0-2])[\/\-.](?:0?[1-9]|[12]\d|3[01])[\/\-.](?:19|20)\d{2}\b|\b(?:19|20)\d{2}[\/\-.](?:0?[1-9]|1[0-2])[\/\-.](?:0?[1-9]|[12]\d|3[01])\b/g;

const MONTHS = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const DATE_WRITTEN_RE = new RegExp(
  `\\b${MONTHS}\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s*(?:19|20)\\d{2}\\b|\\b\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTHS},?\\s*(?:19|20)\\d{2}\\b`,
  'gi',
);

// Context clues that a date is a DOB, not just any date
const DOB_CONTEXT_RE = /\b(?:born|birth|birthday|dob|date\s+of\s+birth|d\.o\.b)\b/i;

export const DateOfBirthDetector: PIIDetector = {
  name: 'date-of-birth',
  type: 'DATE_OF_BIRTH',
  confidence: 'medium',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    const hasContext = DOB_CONTEXT_RE.test(text);

    for (const regex of [DATE_NUMERIC_RE, DATE_WRITTEN_RE]) {
      regex.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(text)) !== null) {
        // Check local context (50 chars before/after) for DOB clues
        const start = Math.max(0, match.index - 50);
        const end = Math.min(text.length, match.index + match[0].length + 50);
        const localContext = text.slice(start, end);
        const localHasContext = DOB_CONTEXT_RE.test(localContext);

        // Only flag as DOB if there's context, otherwise it's just a date
        if (!hasContext && !localHasContext) continue;

        matches.push({
          type: 'DATE_OF_BIRTH',
          value: match[0],
          start: match.index,
          end: match.index + match[0].length,
          confidence: localHasContext ? 0.85 : 0.5,
          detector: 'date-of-birth',
        });
      }
    }

    return matches;
  },
};
