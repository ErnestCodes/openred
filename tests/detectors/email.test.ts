import { describe, it, expect } from 'vitest';
import { EmailDetector } from '../../src/detectors/email.js';

describe('EmailDetector', () => {
  it('detects a simple email address', () => {
    const matches = EmailDetector.detect('Contact us at user@example.com for info.');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('EMAIL');
    expect(matches[0].value).toBe('user@example.com');
    expect(matches[0].confidence).toBeGreaterThan(0);
    expect(matches[0].detector).toBe('email');
  });

  it('detects multiple email addresses in the same text', () => {
    const text = 'Send to alice@example.com and bob@company.org for details.';
    const matches = EmailDetector.detect(text);
    expect(matches).toHaveLength(2);
    expect(matches[0].value).toBe('alice@example.com');
    expect(matches[1].value).toBe('bob@company.org');
  });

  it('detects emails with dots in the local part', () => {
    const matches = EmailDetector.detect('Email: first.last@example.com');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('first.last@example.com');
  });

  it('detects emails with a plus sign in the local part', () => {
    const matches = EmailDetector.detect('Send to user+tag@example.com');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('user+tag@example.com');
  });

  it('detects emails with underscores in the local part', () => {
    const matches = EmailDetector.detect('Contact user_name@example.com');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('user_name@example.com');
  });

  it('does NOT match file references like file@2x.png', () => {
    const matches = EmailDetector.detect('Use the image file@2x.png in your project.');
    expect(matches).toHaveLength(0);
  });

  it('does NOT match script references like script@bundle.js', () => {
    const matches = EmailDetector.detect('Load script@bundle.js from CDN.');
    expect(matches).toHaveLength(0);
  });

  it('does NOT match incomplete email-like strings', () => {
    const matches = EmailDetector.detect('This is not an email: user@ or @example');
    expect(matches).toHaveLength(0);
  });

  it('reports correct start and end positions', () => {
    const text = 'Hello user@example.com world';
    const matches = EmailDetector.detect(text);
    expect(matches).toHaveLength(1);
    expect(matches[0].start).toBe(6);
    expect(matches[0].end).toBe(22);
    expect(text.slice(matches[0].start, matches[0].end)).toBe('user@example.com');
  });

  it('has confidence > 0 for every match', () => {
    const matches = EmailDetector.detect('a@b.co test@domain.org');
    for (const m of matches) {
      expect(m.confidence).toBeGreaterThan(0);
    }
  });

  it('sets detector to "email" for every match', () => {
    const matches = EmailDetector.detect('admin@server.net help@docs.io');
    for (const m of matches) {
      expect(m.detector).toBe('email');
    }
  });
});
