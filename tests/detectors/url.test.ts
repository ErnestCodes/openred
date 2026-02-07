import { describe, it, expect } from 'vitest';
import { URLDetector } from '../../src/detectors/url.js';

describe('URLDetector', () => {
  it('detects an https URL', () => {
    const matches = URLDetector.detect('Visit https://example.com for details.');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('URL');
    expect(matches[0].value).toBe('https://example.com');
    expect(matches[0].confidence).toBeGreaterThan(0);
    expect(matches[0].detector).toBe('url');
  });

  it('detects an http URL', () => {
    const matches = URLDetector.detect('Link: http://example.com/page');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('http://example.com/page');
  });

  it('detects a URL with query parameters', () => {
    const matches = URLDetector.detect('Search: https://example.com/search?q=test&page=1');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('https://example.com/search?q=test&page=1');
  });

  it('strips trailing punctuation from URLs', () => {
    const matches = URLDetector.detect('Go to https://example.com/path.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('https://example.com/path');
  });

  it('strips trailing comma from URLs', () => {
    const matches = URLDetector.detect('See https://example.com, then continue.');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('https://example.com');
  });

  it('strips trailing exclamation and closing paren', () => {
    const matches = URLDetector.detect('Check (https://example.com/info)!');
    expect(matches).toHaveLength(1);
    expect(matches[0].value).toBe('https://example.com/info');
  });

  it('does NOT match ftp:// protocol', () => {
    const matches = URLDetector.detect('Download from ftp://files.example.com');
    expect(matches).toHaveLength(0);
  });

  it('does NOT match non-URL strings', () => {
    const matches = URLDetector.detect('This is just regular text without links.');
    expect(matches).toHaveLength(0);
  });

  it('detects multiple URLs in the same text', () => {
    const text = 'Visit https://example.com and http://other.org/page for details.';
    const matches = URLDetector.detect(text);
    expect(matches).toHaveLength(2);
    expect(matches[0].value).toBe('https://example.com');
    expect(matches[1].value).toBe('http://other.org/page');
  });

  it('reports correct start and end positions', () => {
    const text = 'URL: https://example.com/path end';
    const matches = URLDetector.detect(text);
    expect(matches).toHaveLength(1);
    expect(text.slice(matches[0].start, matches[0].end)).toBe('https://example.com/path');
  });

  it('has confidence > 0 and detector === "url" for every match', () => {
    const matches = URLDetector.detect('Links: https://a.com https://b.org');
    for (const m of matches) {
      expect(m.confidence).toBeGreaterThan(0);
      expect(m.detector).toBe('url');
    }
  });
});
