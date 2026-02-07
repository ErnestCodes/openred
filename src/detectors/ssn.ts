import type { PIIDetector, PIIMatch } from '../types.js';

const SSN_RE = /\b(\d{3})[-\s](\d{2})[-\s](\d{4})\b/g;

function isValidSSN(area: string, group: string, serial: string): boolean {
  const areaNum = parseInt(area, 10);
  if (areaNum === 0 || areaNum === 666 || areaNum >= 900) return false;
  if (parseInt(group, 10) === 0) return false;
  if (parseInt(serial, 10) === 0) return false;
  return true;
}

export const SSNDetector: PIIDetector = {
  name: 'ssn',
  type: 'SSN',
  confidence: 'high',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    SSN_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = SSN_RE.exec(text)) !== null) {
      if (!isValidSSN(match[1], match[2], match[3])) continue;
      matches.push({
        type: 'SSN',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.9,
        detector: 'ssn',
      });
    }
    return matches;
  },
};
