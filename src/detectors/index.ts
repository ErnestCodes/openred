export { EmailDetector } from './email.js';
export { PhoneDetector } from './phone.js';
export { SSNDetector } from './ssn.js';
export { CreditCardDetector } from './credit-card.js';
export { IPAddressDetector } from './ip-address.js';
export { URLDetector } from './url.js';
export { DateOfBirthDetector } from './date-of-birth.js';
export { AddressDetector } from './address.js';

import type { PIIDetector } from '../types.js';
import { EmailDetector } from './email.js';
import { PhoneDetector } from './phone.js';
import { SSNDetector } from './ssn.js';
import { CreditCardDetector } from './credit-card.js';
import { IPAddressDetector } from './ip-address.js';
import { URLDetector } from './url.js';
import { DateOfBirthDetector } from './date-of-birth.js';
import { AddressDetector } from './address.js';

/** All built-in detectors. */
export const allDetectors: PIIDetector[] = [
  EmailDetector,
  PhoneDetector,
  SSNDetector,
  CreditCardDetector,
  IPAddressDetector,
  URLDetector,
  DateOfBirthDetector,
  AddressDetector,
];
