import type { PIIDetector, PIIMatch } from '../types.js';

const URL_RE = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/g;

export const URLDetector: PIIDetector = {
  name: 'url',
  type: 'URL',
  confidence: 'high',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    URL_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = URL_RE.exec(text)) !== null) {
      let value = match[0].replace(/[.,;:!?)]+$/, '');
      matches.push({
        type: 'URL',
        value,
        start: match.index,
        end: match.index + value.length,
        confidence: 0.95,
        detector: 'url',
      });
    }
    return matches;
  },
};
