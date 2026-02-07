import type { PIIDetector, PIIMatch } from '../types.js';
import { EmailDetector } from '../detectors/email.js';
import { CreditCardDetector } from '../detectors/credit-card.js';
import { IPAddressDetector } from '../detectors/ip-address.js';
import { URLDetector } from '../detectors/url.js';
import { DateOfBirthDetector } from '../detectors/date-of-birth.js';
import { countDigits } from '../utils/validation.js';

// German phone: +49, 0xxx formats
const DE_PHONE_RE = /(?:\+49[\s.-]?|0)(?:\d[\s.-]?){8,12}/g;

const DEPhoneDetector: PIIDetector = {
  name: 'de-phone',
  type: 'PHONE',
  confidence: 'high',
  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    DE_PHONE_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = DE_PHONE_RE.exec(text)) !== null) {
      const value = match[0];
      const digits = countDigits(value);
      if (digits < 9 || digits > 13) continue;
      matches.push({
        type: 'PHONE',
        value,
        start: match.index,
        end: match.index + value.length,
        confidence: 0.85,
        detector: 'de-phone',
      });
    }
    return matches;
  },
};

// German tax ID (Steuerliche Identifikationsnummer): 11 digits
const STEUER_ID_RE = /\b\d{2}\s?\d{3}\s?\d{3}\s?\d{3}\b/g;

const SteuerIDDetector: PIIDetector = {
  name: 'steuer-id',
  type: 'SSN',
  confidence: 'medium',
  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    const hasContext = /\b(?:Steuer|IdNr|Identifikationsnummer|TIN)\b/i.test(text);
    if (!hasContext) return matches;

    STEUER_ID_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = STEUER_ID_RE.exec(text)) !== null) {
      const digits = match[0].replace(/\s/g, '');
      if (digits.length !== 11) continue;
      matches.push({
        type: 'SSN',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.7,
        detector: 'steuer-id',
      });
    }
    return matches;
  },
};

// German postal code: 5 digits
const DE_PLZ_RE = /\b\d{5}\b/g;

const DEPostalCodeDetector: PIIDetector = {
  name: 'de-plz',
  type: 'ADDRESS',
  confidence: 'low',
  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    const hasContext = /\b(?:PLZ|Postleitzahl|Adresse|wohn|Straße|Str\.)\b/i.test(text);
    if (!hasContext) return matches;

    DE_PLZ_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = DE_PLZ_RE.exec(text)) !== null) {
      const num = parseInt(match[0], 10);
      if (num < 1000 || num > 99999) continue;
      matches.push({
        type: 'ADDRESS',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.5,
        detector: 'de-plz',
      });
    }
    return matches;
  },
};

export const deDE: PIIDetector[] = [
  EmailDetector,
  DEPhoneDetector,
  SteuerIDDetector,
  CreditCardDetector,
  IPAddressDetector,
  URLDetector,
  DateOfBirthDetector,
  DEPostalCodeDetector,
];
