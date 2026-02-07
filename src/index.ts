// Core
export { RedactionPipeline } from './pipeline.js';
export { Vault } from './vault.js';
export { aggregate } from './aggregator.js';

// Detectors
export {
  EmailDetector,
  PhoneDetector,
  SSNDetector,
  CreditCardDetector,
  IPAddressDetector,
  URLDetector,
  DateOfBirthDetector,
  AddressDetector,
  allDetectors,
} from './detectors/index.js';

// Strategies
export { createPlaceholderStrategy } from './strategies/placeholder.js';
export { hashStrategy } from './strategies/hash.js';
export { maskStrategy } from './strategies/mask.js';
export { categoryStrategy } from './strategies/category.js';
export { resolveStrategy } from './strategies/index.js';

// Locales
export { enUS } from './locales/en-US.js';
export { enGB } from './locales/en-GB.js';
export { deDE } from './locales/de-DE.js';

// Types
export type {
  PIIType,
  PIIMatch,
  PIIDetector,
  ConfidenceLevel,
  DetectionContext,
  RedactorFn,
  RedactionStrategy,
  RedactionResult,
  TokenMapping,
  VaultEntry,
  AggregatorConfig,
  PipelineConfig,
} from './types.js';
