import { RedactionPipeline, allDetectors } from '../src/index.js';

const SAMPLE_TEXTS = [
  'Contact john@example.com or call 555-123-4567 for details.',
  'SSN: 234-56-7890, Card: 4111-1111-1111-1111, IP: 203.0.113.42',
  'Visit https://example.com/page?q=test for more info about our services.',
  'My date of birth is 01/15/1990 and I live at 123 Main Street in Springfield.',
  'No PII in this text at all, just normal content about programming and design.',
];

const LARGE_TEXT = SAMPLE_TEXTS.join('\n').repeat(100);

function bench(name: string, fn: () => void, iterations: number = 1000) {
  // Warmup
  for (let i = 0; i < 10; i++) fn();

  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const elapsed = performance.now() - start;

  const opsPerSec = Math.round((iterations / elapsed) * 1000);
  const avgMs = (elapsed / iterations).toFixed(3);
  console.log(`  ${name}: ${avgMs}ms avg, ${opsPerSec} ops/sec (${iterations} iterations)`);
}

console.log('OpenRed Performance Benchmarks\n');

console.log('--- Small text (single line) ---');
const smallPipeline = new RedactionPipeline({ detectors: allDetectors });
bench('placeholder strategy', () => {
  smallPipeline.redact(SAMPLE_TEXTS[0]);
});

console.log('\n--- Medium text (5 lines, mixed PII) ---');
const mediumText = SAMPLE_TEXTS.join('\n');
bench('placeholder strategy', () => {
  smallPipeline.redact(mediumText);
});

console.log('\n--- Large text (500 lines) ---');
bench('placeholder strategy', () => {
  smallPipeline.redact(LARGE_TEXT);
}, 100);

console.log('\n--- Strategy comparison (medium text) ---');
for (const strategy of ['placeholder', 'category', 'hash', 'mask'] as const) {
  const p = new RedactionPipeline({ detectors: allDetectors, strategy });
  bench(strategy, () => { p.redact(mediumText); });
}

console.log('\n--- With vault enabled ---');
const vaultPipeline = new RedactionPipeline({ detectors: allDetectors, vault: true });
bench('placeholder + vault', () => {
  vaultPipeline.redact(mediumText);
});

console.log('\n--- Detector count scaling ---');
for (const count of [1, 2, 4, 8]) {
  const detectors = allDetectors.slice(0, count);
  const p = new RedactionPipeline({ detectors });
  bench(`${count} detector(s)`, () => { p.redact(mediumText); });
}

console.log('\nDone.');
