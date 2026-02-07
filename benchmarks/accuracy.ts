import { RedactionPipeline, allDetectors } from '../src/index.js';
import type { PIIType } from '../src/types.js';

interface TestCase {
  input: string;
  expected: { type: PIIType; value: string }[];
}

const TRUE_POSITIVES: TestCase[] = [
  {
    input: 'Email me at john@example.com',
    expected: [{ type: 'EMAIL', value: 'john@example.com' }],
  },
  {
    input: 'Contact support@company.org or admin@test.io',
    expected: [
      { type: 'EMAIL', value: 'support@company.org' },
      { type: 'EMAIL', value: 'admin@test.io' },
    ],
  },
  {
    input: 'Call 555-123-4567 for info',
    expected: [{ type: 'PHONE', value: '555-123-4567' }],
  },
  {
    input: 'Phone: (555) 987-6543',
    expected: [{ type: 'PHONE', value: '(555) 987-6543' }],
  },
  {
    input: 'SSN: 234-56-7890',
    expected: [{ type: 'SSN', value: '234-56-7890' }],
  },
  {
    input: 'Card: 4111-1111-1111-1111',
    expected: [{ type: 'CREDIT_CARD', value: '4111-1111-1111-1111' }],
  },
  {
    input: 'Card: 5500 0000 0000 0004',
    expected: [{ type: 'CREDIT_CARD', value: '5500 0000 0000 0004' }],
  },
  {
    input: 'IP: 203.0.113.42',
    expected: [{ type: 'IP_ADDRESS', value: '203.0.113.42' }],
  },
  {
    input: 'Visit https://example.com/page?q=test',
    expected: [{ type: 'URL', value: 'https://example.com/page?q=test' }],
  },
  {
    input: 'Date of birth: 01/15/1990',
    expected: [{ type: 'DATE_OF_BIRTH', value: '01/15/1990' }],
  },
  {
    input: 'I live at 123 Main Street',
    expected: [{ type: 'ADDRESS', value: '123 Main Street' }],
  },
];

const FALSE_POSITIVE_TESTS: { input: string; description: string }[] = [
  { input: 'file@2x.png', description: 'File notation as email' },
  { input: 'icon@3x.jpg', description: 'Retina image notation' },
  { input: 'Order #1234567890', description: 'Order number as phone' },
  { input: 'ID: 3000000000000004', description: 'ID number as credit card' },
  { input: 'v1.2.3.4', description: 'Version string as IP' },
  { input: '192.168.1.1', description: 'Private IP address' },
  { input: '127.0.0.1', description: 'Localhost IP' },
  { input: 'From 2020-2025 the growth was 150%', description: 'Year range as date' },
  { input: 'No PII in this sentence about programming.', description: 'Clean text' },
  { input: 'The function returns 1234 as exit code.', description: 'Numeric exit code' },
  { input: 'Building 42, Floor 3, Room 101', description: 'Building notation' },
  { input: 'We scored 95-89 in the finals.', description: 'Sports score' },
];

function runAccuracyBenchmark() {
  const pipeline = new RedactionPipeline({ detectors: allDetectors });

  console.log('OpenRed Accuracy Benchmark\n');

  // True positive tests
  let tpPass = 0;
  let tpTotal = 0;
  const tpFailures: string[] = [];

  console.log('--- True Positive Detection ---');
  for (const tc of TRUE_POSITIVES) {
    const result = pipeline.redact(tc.input);
    for (const exp of tc.expected) {
      tpTotal++;
      const found = result.matches.some(
        (m) => m.type === exp.type && m.value === exp.value
      );
      if (found) {
        tpPass++;
      } else {
        tpFailures.push(`  MISS: "${exp.value}" (${exp.type}) in "${tc.input}"`);
      }
    }
  }

  const tpRate = ((tpPass / tpTotal) * 100).toFixed(1);
  console.log(`  Detection rate: ${tpPass}/${tpTotal} (${tpRate}%)`);
  if (tpFailures.length > 0) {
    console.log('  Failures:');
    tpFailures.forEach((f) => console.log(f));
  }

  // False positive tests
  let fpCount = 0;
  const fpDetails: string[] = [];

  console.log('\n--- False Positive Resistance ---');
  for (const tc of FALSE_POSITIVE_TESTS) {
    const result = pipeline.redact(tc.input);
    if (result.matches.length > 0) {
      fpCount++;
      const types = result.matches.map((m) => `${m.type}:${m.value}`).join(', ');
      fpDetails.push(`  FALSE POS: "${tc.description}" → detected ${types}`);
    }
  }

  const fpRate = ((fpCount / FALSE_POSITIVE_TESTS.length) * 100).toFixed(1);
  console.log(`  False positives: ${fpCount}/${FALSE_POSITIVE_TESTS.length} (${fpRate}%)`);
  if (fpDetails.length > 0) {
    console.log('  Details:');
    fpDetails.forEach((d) => console.log(d));
  }

  // Summary
  console.log('\n--- Summary ---');
  console.log(`  True positive rate:   ${tpRate}%`);
  console.log(`  False positive rate:  ${fpRate}%`);
  console.log(`  Precision estimate:   ${((tpPass / (tpPass + fpCount)) * 100).toFixed(1)}%`);
  console.log('\nDone.');
}

runAccuracyBenchmark();
