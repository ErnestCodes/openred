import type { PIIDetector, PIIMatch } from '../types.js';

const EMAIL_RE = /[a-zA-Z][a-zA-Z0-9._%+-]*@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}/g;
const FILE_EXT_RE = /\.(png|jpg|jpeg|gif|svg|webp|ico|bmp|tiff|pdf|zip|tar|gz|js|ts|css|html|xml|json|yaml|yml|md|txt|csv|log|sh|py|rb|exe|dll|so|wasm)$/i;

export const EmailDetector: PIIDetector = {
  name: 'email',
  type: 'EMAIL',
  confidence: 'high',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    EMAIL_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = EMAIL_RE.exec(text)) !== null) {
      const value = match[0];
      if (FILE_EXT_RE.test(value)) continue;
      matches.push({
        type: 'EMAIL',
        value,
        start: match.index,
        end: match.index + value.length,
        confidence: 0.95,
        detector: 'email',
      });
    }
    return matches;
  },
};
