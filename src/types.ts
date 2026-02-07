export type PIIType =
  | 'EMAIL'
  | 'PHONE'
  | 'SSN'
  | 'CREDIT_CARD'
  | 'IP_ADDRESS'
  | 'DATE_OF_BIRTH'
  | 'ADDRESS'
  | 'URL'
  | (string & {});  // extensible for custom types

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface PIIMatch {
  type: PIIType;
  value: string;
  start: number;
  end: number;
  confidence: number;   // 0-1
  detector: string;     // which detector found it
}

export interface PIIDetector {
  name: string;
  type: PIIType;
  confidence: ConfidenceLevel;
  detect(text: string, context?: DetectionContext): PIIMatch[];
}

export interface DetectionContext {
  locale?: string;
}

export type RedactorFn = (match: PIIMatch) => string;
export type RedactionStrategy = 'placeholder' | 'hash' | 'mask' | 'category' | RedactorFn;

export interface TokenMapping {
  original: string;
  replacement: string;
  type: PIIType;
  confidence: number;
}

export interface RedactionResult {
  text: string;
  matches: PIIMatch[];
  tokens: TokenMapping[];
  stats: {
    totalDetected: number;
    byType: Record<string, number>;
    processingTimeMs: number;
  };
}

export interface VaultEntry {
  original: string;
  replacement: string;
  type: PIIType;
}

export interface AggregatorConfig {
  overlapResolution: 'longest' | 'highest-confidence' | 'first';
  minConfidence: number;
  mergeAdjacent: boolean;
}

export interface PipelineConfig {
  // Detection
  detectors: PIIDetector[];
  locale?: string;
  minConfidence?: number;

  // Redaction
  strategy?: RedactionStrategy;

  // Vault
  vault?: boolean;
  vaultTTL?: number;

  // Behavior
  allowList?: string[];
  denyList?: string[];

  // Aggregation
  overlapResolution?: 'longest' | 'highest-confidence' | 'first';

  // Logging
  onDetection?: (match: PIIMatch) => void;
  onRedaction?: (result: RedactionResult) => void;
}
