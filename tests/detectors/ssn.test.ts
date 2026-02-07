import { describe, it, expect } from 'vitest';
import { SSNDetector } from '../../src/detectors/ssn.js';

describe('SSNDetector', () => {
  it('detects an SSN with dashes', () => {
    const matches = SSNDetector.detect('My SSN is 123-45-6789.');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('SSN');
    expect(matches[0].value).toBe('123-45-6789');
    expect(matches[0].confidence).toBeGreaterThan(0);
    expect(matches[0].detector).toBe('ssn');
  });

  it('detects an SSN with spaces', () => {
    const matches = SSNDetector.detect('SSN: 123 45 6789');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('123 45 6789');
  });

  it('rejects SSN with area number 000', () => {
    const matches = SSNDetector.detect('Invalid: 000-12-3456');
    expect(matches).toHaveLength(0);
  });

  it('rejects SSN with area number 666', () => {
    const matches = SSNDetector.detect('Invalid: 666-12-3456');
    expect(matches).toHaveLength(0);
  });

  it('rejects SSN with area number in 900-999 range', () => {
    const matches900 = SSNDetector.detect('Invalid: 900-12-3456');
    expect(matches900).toHaveLength(0);

    const matches950 = SSNDetector.detect('Invalid: 950-12-3456');
    expect(matches950).toHaveLength(0);

    const matches999 = SSNDetector.detect('Invalid: 999-12-3456');
    expect(matches999).toHaveLength(0);
  });

  it('rejects SSN with group number 00', () => {
    const matches = SSNDetector.detect('Invalid: 123-00-6789');
    expect(matches).toHaveLength(0);
  });

  it('rejects SSN with serial number 0000', () => {
    const matches = SSNDetector.detect('Invalid: 123-45-0000');
    expect(matches).toHaveLength(0);
  });

  it('reports correct start and end positions', () => {
    const text = 'SSN is 234-56-7890 here';
    const matches = SSNDetector.detect(text);
    expect(matches).toHaveLength(1);
    expect(text.slice(matches[0].start, matches[0].end)).toBe('234-56-7890');
  });

  it('detects multiple SSNs in the same text', () => {
    const text = 'First: 123-45-6789, Second: 234-56-7890';
    const matches = SSNDetector.detect(text);
    expect(matches).toHaveLength(2);
    expect(matches[0].value).toBe('123-45-6789');
    expect(matches[1].value).toBe('234-56-7890');
  });

  it('has confidence > 0 and detector === "ssn" for every match', () => {
    const matches = SSNDetector.detect('SSN: 111-22-3333');
    for (const m of matches) {
      expect(m.confidence).toBeGreaterThan(0);
      expect(m.detector).toBe('ssn');
    }
  });
});
