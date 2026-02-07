import { aggregate } from './aggregator.js';
import { allDetectors } from './detectors/index.js';
import { resolveStrategy } from './strategies/index.js';
import { Vault } from './vault.js';
import type {
  PIIDetector,
  PIIMatch,
  PipelineConfig,
  RedactionResult,
  TokenMapping,
} from './types.js';

export class RedactionPipeline {
  private detectors: PIIDetector[];
  private strategyFn: (match: PIIMatch) => string;
  private vault: Vault | null;
  private config: PipelineConfig;

  constructor(config: Partial<PipelineConfig> = {}) {
    this.config = {
      detectors: config.detectors ?? allDetectors,
      ...config,
    };
    this.detectors = this.config.detectors;
    this.strategyFn = resolveStrategy(this.config.strategy);
    this.vault = this.config.vault
      ? new Vault({ ttl: this.config.vaultTTL })
      : null;
  }

  addDetector(detector: PIIDetector): void {
    this.detectors.push(detector);
  }

  redact(text: string): RedactionResult {
    const startTime = performance.now();

    // 1. Detect
    const context = { locale: this.config.locale };
    let rawMatches: PIIMatch[] = [];
    for (const detector of this.detectors) {
      rawMatches.push(...detector.detect(text, context));
    }

    // 2. Fire detection hooks
    if (this.config.onDetection) {
      for (const match of rawMatches) {
        this.config.onDetection(match);
      }
    }

    // 3. Aggregate (resolve overlaps, filter confidence)
    const matches = aggregate(rawMatches, {
      overlapResolution: this.config.overlapResolution ?? 'highest-confidence',
      minConfidence: this.config.minConfidence ?? 0,
      mergeAdjacent: false,
    });

    // 4. Apply allow/deny lists
    const finalMatches = this.applyLists(matches);

    // 5. Redact with strategy + vault
    const tokens: TokenMapping[] = [];
    let result = '';
    let cursor = 0;

    for (const match of finalMatches) {
      result += text.slice(cursor, match.start);

      let replacement: string;
      if (this.vault) {
        // Check if vault already has a token for this original value
        const existing = this.vault.getReplacementFor(match.value);
        if (existing) {
          replacement = existing;
        } else {
          replacement = this.strategyFn(match);
          this.vault.store(match.value, replacement, match.type);
        }
      } else {
        replacement = this.strategyFn(match);
      }

      result += replacement;
      tokens.push({
        original: match.value,
        replacement,
        type: match.type,
        confidence: match.confidence,
      });
      cursor = match.end;
    }

    result += text.slice(cursor);

    // 6. Build stats
    const byType: Record<string, number> = {};
    for (const match of finalMatches) {
      byType[match.type] = (byType[match.type] ?? 0) + 1;
    }

    const redactionResult: RedactionResult = {
      text: result,
      matches: finalMatches,
      tokens,
      stats: {
        totalDetected: finalMatches.length,
        byType,
        processingTimeMs: performance.now() - startTime,
      },
    };

    // 7. Fire redaction hook
    if (this.config.onRedaction) {
      this.config.onRedaction(redactionResult);
    }

    return redactionResult;
  }

  /** Get the vault instance (only available if vault: true). */
  getVault(): Vault | null {
    return this.vault;
  }

  private applyLists(matches: PIIMatch[]): PIIMatch[] {
    const allowList = this.config.allowList;
    const denyList = this.config.denyList;

    let result = matches;

    // Remove allow-listed values
    if (allowList && allowList.length > 0) {
      const allowSet = new Set(allowList.map((s) => s.toLowerCase()));
      result = result.filter((m) => !allowSet.has(m.value.toLowerCase()));
    }

    // Deny-list is handled at detection time — these are force-redacted
    // For now, deny list items that ARE in the text but weren't detected
    // would need a separate pass. This is a future enhancement.

    return result;
  }
}
