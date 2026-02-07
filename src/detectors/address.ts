import type { PIIDetector, PIIMatch } from '../types.js';

// US street address patterns:
//   123 Main St, 456 Oak Avenue, 789 N. Broadway Blvd
const STREET_RE = /\b\d{1,6}\s+(?:[NSEW]\.?\s+)?[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*\s+(?:St(?:reet)?|Ave(?:nue)?|Blvd|Boulevard|Dr(?:ive)?|Ln|Lane|Rd|Road|Ct|Court|Pl(?:ace)?|Way|Cir(?:cle)?|Pkwy|Parkway|Ter(?:race)?|Hwy|Highway)\.?\b/g;

// US ZIP codes (standalone or as part of address)
const ZIP_RE = /\b\d{5}(?:-\d{4})?\b/g;

// Context clues for addresses
const ADDRESS_CONTEXT_RE = /\b(?:address|live[sd]?\s+(?:at|on)|located\s+at|ship(?:ping)?\s+to|deliver\s+to|reside[sd]?\s+at|mailing)\b/i;

export const AddressDetector: PIIDetector = {
  name: 'address',
  type: 'ADDRESS',
  confidence: 'medium',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];

    // Street addresses — high confidence, these are structurally recognizable
    STREET_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = STREET_RE.exec(text)) !== null) {
      matches.push({
        type: 'ADDRESS',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.8,
        detector: 'address',
      });
    }

    // ZIP codes — only flag if near address context
    const hasContext = ADDRESS_CONTEXT_RE.test(text);
    if (hasContext) {
      ZIP_RE.lastIndex = 0;
      while ((match = ZIP_RE.exec(text)) !== null) {
        // Check if this ZIP is already part of a street address match
        const isPartOfStreet = matches.some(
          (m) => match!.index >= m.start && match!.index < m.end,
        );
        if (isPartOfStreet) continue;

        matches.push({
          type: 'ADDRESS',
          value: match[0],
          start: match.index,
          end: match.index + match[0].length,
          confidence: 0.6,
          detector: 'address',
        });
      }
    }

    return matches;
  },
};
