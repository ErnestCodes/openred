import { describe, it, expect } from 'vitest';
import { CreditCardDetector } from '../../src/detectors/credit-card.js';

describe('CreditCardDetector', () => {
  it('detects a valid Visa number (bare digits)', () => {
    const matches = CreditCardDetector.detect('Card: 4111111111111111');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('CREDIT_CARD');
    expect(matches[0].value).toBe('4111111111111111');
    expect(matches[0].confidence).toBeGreaterThan(0);
    expect(matches[0].detector).toBe('credit-card');
  });

  it('detects a Visa number with dashes', () => {
    const matches = CreditCardDetector.detect('Visa: 4111-1111-1111-1111');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('4111-1111-1111-1111');
  });

  it('detects a Visa number with spaces', () => {
    const matches = CreditCardDetector.detect('Visa: 4111 1111 1111 1111');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('4111 1111 1111 1111');
  });

  it('detects a valid Mastercard number', () => {
    const matches = CreditCardDetector.detect('MC: 5500000000000004');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('5500000000000004');
  });

  it('detects a valid Amex number', () => {
    const matches = CreditCardDetector.detect('Amex: 378282246310005');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('378282246310005');
  });

  it('rejects numbers that fail Luhn check', () => {
    // 4111111111111112 does NOT pass Luhn
    const matches = CreditCardDetector.detect('Bad card: 4111111111111112');
    expect(matches).toHaveLength(0);
  });

  it('rejects numbers with wrong prefix (starting with 1 or 2)', () => {
    // 1234567890123452 starts with 1, not in 3-6 range
    const matches = CreditCardDetector.detect('Not a card: 1234567890123452');
    expect(matches).toHaveLength(0);
  });

  it('rejects short numbers (fewer than 13 digits)', () => {
    const matches = CreditCardDetector.detect('Too short: 4111-1111-1111');
    expect(matches).toHaveLength(0);
  });

  it('rejects numbers preceded by ID marker "ID:"', () => {
    const matches = CreditCardDetector.detect('ID: 4111111111111111');
    expect(matches).toHaveLength(0);
  });

  it('rejects numbers preceded by "#"', () => {
    const matches = CreditCardDetector.detect('Order #4111111111111111');
    expect(matches).toHaveLength(0);
  });

  it('rejects numbers preceded by "No."', () => {
    const matches = CreditCardDetector.detect('Invoice No. 4111111111111111');
    expect(matches).toHaveLength(0);
  });

  it('reports correct start and end positions', () => {
    const text = 'Pay with 4111-1111-1111-1111 today';
    const matches = CreditCardDetector.detect(text);
    expect(matches).toHaveLength(1);
    expect(text.slice(matches[0].start, matches[0].end)).toBe('4111-1111-1111-1111');
  });

  it('has confidence > 0 and detector === "credit-card" for every match', () => {
    const matches = CreditCardDetector.detect('Cards: 4111111111111111 and 5500000000000004');
    for (const m of matches) {
      expect(m.confidence).toBeGreaterThan(0);
      expect(m.detector).toBe('credit-card');
    }
  });
});
