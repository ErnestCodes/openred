import type { PIIMatch, PIIType } from '../types.js';

export function execAll(
  regex: RegExp,
  text: string,
  type: PIIType,
  detector: string,
  confidence: number,
): PIIMatch[] {
  const matches: PIIMatch[] = [];
  regex.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    matches.push({
      type,
      value: match[0],
      start: match.index,
      end: match.index + match[0].length,
      confidence,
      detector,
    });
  }
  return matches;
}
