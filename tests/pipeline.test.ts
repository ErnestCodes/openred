import { describe, it, expect } from 'vitest';
import { RedactionPipeline, EmailDetector, PhoneDetector, SSNDetector, CreditCardDetector } from '../src/index.js';

describe('RedactionPipeline', () => {
  it('redacts with default placeholder strategy', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector, PhoneDetector],
    });
    const result = pipeline.redact('Email john@test.com, call 555-123-4567');
    expect(result.text).toContain('[EMAIL_1]');
    expect(result.text).toContain('[PHONE_1]');
    expect(result.text).not.toContain('john@test.com');
    expect(result.text).not.toContain('555-123-4567');
  });

  it('returns matches with confidence scores', () => {
    const pipeline = new RedactionPipeline({ detectors: [EmailDetector] });
    const result = pipeline.redact('Email john@test.com');
    expect(result.matches).toHaveLength(1);
    expect(result.matches[0].confidence).toBeGreaterThan(0);
    expect(result.matches[0].detector).toBe('email');
  });

  it('returns token mappings', () => {
    const pipeline = new RedactionPipeline({ detectors: [EmailDetector] });
    const result = pipeline.redact('Email john@test.com');
    expect(result.tokens).toHaveLength(1);
    expect(result.tokens[0].original).toBe('john@test.com');
    expect(result.tokens[0].replacement).toBe('[EMAIL_1]');
    expect(result.tokens[0].type).toBe('EMAIL');
  });

  it('returns stats', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector, PhoneDetector],
    });
    const result = pipeline.redact('Email john@test.com and call 555-123-4567');
    expect(result.stats.totalDetected).toBe(2);
    expect(result.stats.byType['EMAIL']).toBe(1);
    expect(result.stats.byType['PHONE']).toBe(1);
    expect(result.stats.processingTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('uses category strategy', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector],
      strategy: 'category',
    });
    const result = pipeline.redact('Email john@test.com');
    expect(result.text).toBe('Email [EMAIL]');
  });

  it('uses hash strategy', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector],
      strategy: 'hash',
    });
    const result = pipeline.redact('Email john@test.com');
    expect(result.text).toMatch(/Email [a-f0-9]{8}/);
  });

  it('uses mask strategy', () => {
    const pipeline = new RedactionPipeline({
      detectors: [SSNDetector],
      strategy: 'mask',
    });
    const result = pipeline.redact('SSN: 123-45-6789');
    expect(result.text).toContain('6789');
    expect(result.text).toContain('███');
  });

  it('supports custom strategy function', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector],
      strategy: (match) => `<REDACTED type="${match.type}">`,
    });
    const result = pipeline.redact('Email john@test.com');
    expect(result.text).toBe('Email <REDACTED type="EMAIL">');
  });

  it('supports vault for round-trip redaction', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector, SSNDetector],
      vault: true,
    });
    const result = pipeline.redact('Email john@test.com, SSN 123-45-6789');
    const vault = pipeline.getVault()!;

    // Simulate LLM response
    const llmResponse = `Got it, your email is ${result.tokens[0].replacement} and SSN is ${result.tokens[1].replacement}.`;
    const restored = vault.restore(llmResponse);
    expect(restored).toBe('Got it, your email is john@test.com and SSN is 123-45-6789.');
  });

  it('respects minConfidence filter', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector, PhoneDetector],
      minConfidence: 0.99, // Very high — should filter out most matches
    });
    const result = pipeline.redact('Email john@test.com, call 555-123-4567');
    // Email confidence is 0.95, phone is 0.85 — both should be filtered
    expect(result.stats.totalDetected).toBe(0);
  });

  it('supports allowList', () => {
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector],
      allowList: ['john@test.com'],
    });
    const result = pipeline.redact('Email john@test.com and jane@test.com');
    expect(result.text).toContain('john@test.com');
    expect(result.text).toContain('[EMAIL_1]');
    expect(result.text).not.toContain('jane@test.com');
  });

  it('addDetector works', () => {
    const pipeline = new RedactionPipeline({ detectors: [] });
    pipeline.addDetector(EmailDetector);
    const result = pipeline.redact('Email john@test.com');
    expect(result.stats.totalDetected).toBe(1);
  });

  it('fires onDetection hook', () => {
    const detected: string[] = [];
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector],
      onDetection: (match) => detected.push(match.value),
    });
    pipeline.redact('Email john@test.com');
    expect(detected).toContain('john@test.com');
  });

  it('fires onRedaction hook', () => {
    let count = -1;
    const pipeline = new RedactionPipeline({
      detectors: [EmailDetector],
      onRedaction: (result) => { count = result.stats.totalDetected; },
    });
    pipeline.redact('Email john@test.com');
    expect(count).toBe(1);
  });

  it('handles clean text', () => {
    const pipeline = new RedactionPipeline();
    const result = pipeline.redact('Hello world, no PII here.');
    expect(result.text).toBe('Hello world, no PII here.');
    expect(result.stats.totalDetected).toBe(0);
  });
});
