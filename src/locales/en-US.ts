import type { PIIDetector } from '../types.js';
import { EmailDetector } from '../detectors/email.js';
import { PhoneDetector } from '../detectors/phone.js';
import { SSNDetector } from '../detectors/ssn.js';
import { CreditCardDetector } from '../detectors/credit-card.js';
import { IPAddressDetector } from '../detectors/ip-address.js';
import { URLDetector } from '../detectors/url.js';
import { DateOfBirthDetector } from '../detectors/date-of-birth.js';
import { AddressDetector } from '../detectors/address.js';

/** Default detector set for en-US locale. */
export const enUS: PIIDetector[] = [
  EmailDetector,
  PhoneDetector,
  SSNDetector,
  CreditCardDetector,
  IPAddressDetector,
  URLDetector,
  DateOfBirthDetector,
  AddressDetector,
];
