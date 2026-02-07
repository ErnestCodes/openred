import type { AggregatorConfig, PIIMatch } from './types.js';

const DEFAULT_CONFIG: AggregatorConfig = {
  overlapResolution: 'highest-confidence',
  minConfidence: 0,
  mergeAdjacent: false,
};

export function aggregate(
  matches: PIIMatch[],
  config: Partial<AggregatorConfig> = {},
): PIIMatch[] {
  const { overlapResolution, minConfidence, mergeAdjacent } = {
    ...DEFAULT_CONFIG,
    ...config,
  };

  // Filter by minimum confidence
  let filtered = minConfidence > 0
    ? matches.filter((m) => m.confidence >= minConfidence)
    : [...matches];

  // Sort by start position, then by confidence (desc) for tie-breaking
  filtered.sort((a, b) => a.start - b.start || b.confidence - a.confidence);

  // Resolve overlaps
  const resolved: PIIMatch[] = [];
  for (const match of filtered) {
    const prev = resolved[resolved.length - 1];
    if (prev && match.start < prev.end) {
      // Overlapping — pick winner based on strategy
      const winner = pickWinner(prev, match, overlapResolution);
      resolved[resolved.length - 1] = winner;
      continue;
    }
    resolved.push(match);
  }

  // Optionally merge adjacent matches of the same type
  if (mergeAdjacent) {
    return mergeAdjacentMatches(resolved);
  }

  return resolved;
}

function pickWinner(
  a: PIIMatch,
  b: PIIMatch,
  strategy: AggregatorConfig['overlapResolution'],
): PIIMatch {
  switch (strategy) {
    case 'longest': {
      const lenA = a.end - a.start;
      const lenB = b.end - b.start;
      return lenB > lenA ? b : a;
    }
    case 'highest-confidence':
      return b.confidence > a.confidence ? b : a;
    case 'first':
      return a;
  }
}

function mergeAdjacentMatches(matches: PIIMatch[]): PIIMatch[] {
  if (matches.length <= 1) return matches;

  const merged: PIIMatch[] = [matches[0]];
  for (let i = 1; i < matches.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = matches[i];

    // Merge if same type and separated by only whitespace (1-2 chars)
    if (prev.type === curr.type && curr.start - prev.end <= 2) {
      merged[merged.length - 1] = {
        ...prev,
        end: curr.end,
        value: prev.value + ' ' + curr.value, // approximate
        confidence: Math.min(prev.confidence, curr.confidence),
      };
    } else {
      merged.push(curr);
    }
  }

  return merged;
}
