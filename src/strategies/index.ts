import type { RedactorFn, RedactionStrategy } from '../types.js';
import { createPlaceholderStrategy } from './placeholder.js';
import { hashStrategy } from './hash.js';
import { maskStrategy } from './mask.js';
import { categoryStrategy } from './category.js';

export function resolveStrategy(strategy: RedactionStrategy | undefined): RedactorFn {
  if (typeof strategy === 'function') return strategy;

  switch (strategy ?? 'placeholder') {
    case 'placeholder':
      return createPlaceholderStrategy();
    case 'hash':
      return hashStrategy;
    case 'mask':
      return maskStrategy;
    case 'category':
      return categoryStrategy;
    default:
      throw new Error(`Unknown strategy: ${strategy}`);
  }
}
