import type { PIIDetector, PIIMatch } from '../types.js';
import { EmailDetector } from '../detectors/email.js';
import { CreditCardDetector } from '../detectors/credit-card.js';
import { IPAddressDetector } from '../detectors/ip-address.js';
import { URLDetector } from '../detectors/url.js';
import { DateOfBirthDetector } from '../detectors/date-of-birth.js';
import { countDigits } from '../utils/validation.js';

// UK phone: +44, 07xxx, 01xxx, 02xxx formats
const UK_PHONE_RE = /(?:\+44[\s.-]?|0)(?:\d[\s.-]?){9,10}/g;

const UKPhoneDetector: PIIDetector = {
  name: 'uk-phone',
  type: 'PHONE',
  confidence: 'high',
  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    UK_PHONE_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = UK_PHONE_RE.exec(text)) !== null) {
      const value = match[0];
      const digits = countDigits(value);
      if (digits < 10 || digits > 12) continue;
      matches.push({
        type: 'PHONE',
        value,
        start: match.index,
        end: match.index + value.length,
        confidence: 0.9,
        detector: 'uk-phone',
      });
    }
    return matches;
  },
};

// UK National Insurance Number: AB 12 34 56 C
const NINO_RE = /\b[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b/g;

const NINODetector: PIIDetector = {
  name: 'nino',
  type: 'SSN', // Closest equivalent
  confidence: 'high',
  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    NINO_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = NINO_RE.exec(text)) !== null) {
      matches.push({
        type: 'SSN',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.85,
        detector: 'nino',
      });
    }
    return matches;
  },
};

// UK postcode
const UK_POSTCODE_RE = /\b[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}\b/gi;

const UKPostcodeDetector: PIIDetector = {
  name: 'uk-postcode',
  type: 'ADDRESS',
  confidence: 'medium',
  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    UK_POSTCODE_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = UK_POSTCODE_RE.exec(text)) !== null) {
      matches.push({
        type: 'ADDRESS',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.7,
        detector: 'uk-postcode',
      });
    }
    return matches;
  },
};

export const enGB: PIIDetector[] = [
  EmailDetector,
  UKPhoneDetector,
  NINODetector,
  CreditCardDetector,
  IPAddressDetector,
  URLDetector,
  DateOfBirthDetector,
  UKPostcodeDetector,
];
