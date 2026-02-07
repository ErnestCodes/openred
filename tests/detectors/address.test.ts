import { describe, it, expect } from 'vitest';
import { AddressDetector } from '../../src/detectors/address.js';

describe('AddressDetector', () => {
  it('detects a street address with "Street"', () => {
    const matches = AddressDetector.detect('I live at 123 Main Street in town.');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('ADDRESS');
    expect(matches[0].value).toBe('123 Main Street');
    expect(matches[0].confidence).toBeGreaterThan(0);
    expect(matches[0].detector).toBe('address');
  });

  it('detects a street address with "Avenue"', () => {
    const matches = AddressDetector.detect('Office is at 456 Oak Avenue downtown.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('456 Oak Avenue');
  });

  it('detects a street address with "Blvd"', () => {
    const matches = AddressDetector.detect('Located at 789 Sunset Blvd nearby.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('789 Sunset Blvd');
  });

  it('detects a street address with "Drive"', () => {
    const matches = AddressDetector.detect('Home: 321 Elm Drive');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('321 Elm Drive');
  });

  it('detects a street address with "Lane"', () => {
    const matches = AddressDetector.detect('Send to 100 Maple Lane please.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('100 Maple Lane');
  });

  it('detects addresses with multiple words in the street name', () => {
    const matches = AddressDetector.detect('At 500 North Park Road today.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('500 North Park Road');
  });

  it('detects multiple addresses in the same text', () => {
    const text = 'From 123 Main Street to 456 Oak Avenue.';
    const matches = AddressDetector.detect(text);
    expect(matches).toHaveLength(2);
    expect(matches[0].value).toBe('123 Main Street');
    expect(matches[1].value).toBe('456 Oak Avenue');
  });

  it('reports correct start and end positions', () => {
    const text = 'At 123 Main Street end';
    const matches = AddressDetector.detect(text);
    expect(matches).toHaveLength(1);
    expect(text.slice(matches[0].start, matches[0].end)).toBe('123 Main Street');
  });

  it('has confidence > 0 and detector === "address" for every match', () => {
    const matches = AddressDetector.detect('Office: 999 Broadway Ave in city.');
    for (const m of matches) {
      expect(m.confidence).toBeGreaterThan(0);
      expect(m.detector).toBe('address');
    }
  });
});
