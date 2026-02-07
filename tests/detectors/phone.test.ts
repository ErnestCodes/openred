import { describe, it, expect } from 'vitest';
import { PhoneDetector } from '../../src/detectors/phone.js';

describe('PhoneDetector', () => {
  it('detects a US phone number with dashes', () => {
    const matches = PhoneDetector.detect('Call me at 555-123-4567 today.');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('PHONE');
    expect(matches[0].value).toBe('555-123-4567');
    expect(matches[0].confidence).toBeGreaterThan(0);
    expect(matches[0].detector).toBe('phone');
  });

  it('detects a US phone number with parentheses', () => {
    const matches = PhoneDetector.detect('Call (555) 123-4567 for help.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('(555) 123-4567');
  });

  it('detects a US phone number with dots', () => {
    const matches = PhoneDetector.detect('Phone: 555.123.4567');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('555.123.4567');
  });

  it('detects a phone number with country code +1', () => {
    const matches = PhoneDetector.detect('Dial +1 555 123 4567 now.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('+1 555 123 4567');
    expect(matches[0].confidence).toBeGreaterThan(0);
  });

  it('detects an international phone number with +44', () => {
    const matches = PhoneDetector.detect('UK office: +44 20 7946 0958');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('+44 20 7946 0958');
  });

  it('does NOT match short digit sequences', () => {
    const matches = PhoneDetector.detect('Extension: 1234');
    expect(matches).toHaveLength(0);
  });

  it('does NOT match bare digit runs preceded by #', () => {
    const matches = PhoneDetector.detect('Order #1234567890 confirmed.');
    expect(matches).toHaveLength(0);
  });

  it('does NOT match plain numbers without separators or country code', () => {
    const matches = PhoneDetector.detect('The code is 5551234567.');
    expect(matches).toHaveLength(0);
  });

  it('reports correct start and end positions', () => {
    const text = 'Phone: 555-123-4567 ok';
    const matches = PhoneDetector.detect(text);
    expect(matches).toHaveLength(1);
    expect(text.slice(matches[0].start, matches[0].end)).toBe('555-123-4567');
  });

  it('has confidence > 0 and detector === "phone" for every match', () => {
    const matches = PhoneDetector.detect('Call 555-111-2222 or +1 555 333 4444.');
    for (const m of matches) {
      expect(m.confidence).toBeGreaterThan(0);
      expect(m.detector).toBe('phone');
    }
  });
});
