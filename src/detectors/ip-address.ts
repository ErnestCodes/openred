import type { PIIDetector, PIIMatch } from '../types.js';

const IPV4_RE = /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g;
const IPV6_RE = /\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b|(?:[0-9a-fA-F]{1,4}:){1,7}:|(?:[0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|::(?:[0-9a-fA-F]{1,4}:){0,5}[0-9a-fA-F]{1,4}/g;

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts[0] === 127) return true;
  if (parts[0] === 10) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  if (parts[0] === 192 && parts[1] === 168) return true;
  return false;
}

export const IPAddressDetector: PIIDetector = {
  name: 'ip-address',
  type: 'IP_ADDRESS',
  confidence: 'high',

  detect(text: string): PIIMatch[] {
    const matches: PIIMatch[] = [];
    let match: RegExpExecArray | null;

    IPV4_RE.lastIndex = 0;
    while ((match = IPV4_RE.exec(text)) !== null) {
      if (isPrivateIPv4(match[0])) continue;
      matches.push({
        type: 'IP_ADDRESS',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.9,
        detector: 'ip-address',
      });
    }

    IPV6_RE.lastIndex = 0;
    while ((match = IPV6_RE.exec(text)) !== null) {
      if (match[0] === '::1') continue;
      matches.push({
        type: 'IP_ADDRESS',
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
        confidence: 0.9,
        detector: 'ip-address',
      });
    }

    return matches;
  },
};
