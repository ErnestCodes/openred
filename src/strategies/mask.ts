import type { PIIMatch, RedactorFn } from '../types.js';

function maskEmail(value: string): string {
  const [local, domain] = value.split('@');
  if (!domain) return '████';
  const maskedLocal = local[0] + '███';
  const domainParts = domain.split('.');
  const maskedDomain = domainParts[0][0] + '███.' + domainParts.slice(1).join('.');
  return maskedLocal + '@' + maskedDomain;
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  const last4 = digits.slice(-4);
  return '█'.repeat(digits.length - 4) + last4;
}

function maskSSN(value: string): string {
  return '███-██-' + value.slice(-4);
}

function maskCreditCard(value: string): string {
  const digits = value.replace(/\D/g, '');
  const last4 = digits.slice(-4);
  return '████-████-████-' + last4;
}

function maskGeneric(value: string): string {
  if (value.length <= 4) return '████';
  return value[0] + '█'.repeat(value.length - 2) + value[value.length - 1];
}

const MASKERS: Record<string, (value: string) => string> = {
  EMAIL: maskEmail,
  PHONE: maskPhone,
  SSN: maskSSN,
  CREDIT_CARD: maskCreditCard,
};

export const maskStrategy: RedactorFn = (match: PIIMatch): string => {
  const masker = MASKERS[match.type] ?? maskGeneric;
  return masker(match.value);
};
