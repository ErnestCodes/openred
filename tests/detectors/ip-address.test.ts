import { describe, it, expect } from 'vitest';
import { IPAddressDetector } from '../../src/detectors/ip-address.js';

describe('IPAddressDetector', () => {
  it('detects a public IPv4 address', () => {
    const matches = IPAddressDetector.detect('Server IP is 203.0.113.1 for reference.');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('IP_ADDRESS');
    expect(matches[0].value).toBe('203.0.113.1');
    expect(matches[0].confidence).toBeGreaterThan(0);
    expect(matches[0].detector).toBe('ip-address');
  });

  it('skips private 10.x.x.x range', () => {
    const matches = IPAddressDetector.detect('Internal: 10.0.0.1');
    expect(matches).toHaveLength(0);
  });

  it('skips private 172.16-31.x.x range', () => {
    const matches = IPAddressDetector.detect('Network: 172.16.0.1');
    expect(matches).toHaveLength(0);
  });

  it('skips private 192.168.x.x range', () => {
    const matches = IPAddressDetector.detect('Router: 192.168.1.1');
    expect(matches).toHaveLength(0);
  });

  it('skips localhost 127.0.0.1', () => {
    const matches = IPAddressDetector.detect('Localhost: 127.0.0.1');
    expect(matches).toHaveLength(0);
  });

  it('detects a full IPv6 address', () => {
    const matches = IPAddressDetector.detect('IPv6: 2001:0db8:85a3:0000:0000:8a2e:0370:7334');
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe('IP_ADDRESS');
    expect(matches[0].value).toBe('2001:0db8:85a3:0000:0000:8a2e:0370:7334');
  });

  it('rejects invalid IPv4 octets (e.g., 999.999.999.999)', () => {
    const matches = IPAddressDetector.detect('Bad IP: 999.999.999.999');
    expect(matches).toHaveLength(0);
  });

  it('detects multiple public IPs', () => {
    const text = 'Servers: 203.0.113.1 and 198.51.100.42';
    const matches = IPAddressDetector.detect(text);
    expect(matches).toHaveLength(2);
    expect(matches[0].value).toBe('203.0.113.1');
    expect(matches[1].value).toBe('198.51.100.42');
  });

  it('reports correct start and end positions for IPv4', () => {
    const text = 'IP: 203.0.113.1 end';
    const matches = IPAddressDetector.detect(text);
    expect(matches).toHaveLength(1);
    expect(text.slice(matches[0].start, matches[0].end)).toBe('203.0.113.1');
  });

  it('has confidence > 0 and detector === "ip-address" for every match', () => {
    const matches = IPAddressDetector.detect('IP 8.8.8.8 and 2001:0db8:85a3:0000:0000:8a2e:0370:7334');
    for (const m of matches) {
      expect(m.confidence).toBeGreaterThan(0);
      expect(m.detector).toBe('ip-address');
    }
  });
});
