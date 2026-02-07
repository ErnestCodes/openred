import { RedactionPipeline } from '../pipeline.js';
import { Vault } from '../vault.js';
import type { PipelineConfig } from '../types.js';
import { getNestedValue, setNestedValue, transformStrings } from '../utils/text.js';

export interface PiiMiddlewareOptions extends Partial<PipelineConfig> {
  /** Specific dot-notation field paths to redact. If not set, redacts all string values in body. */
  fields?: string[];
  /** Attach vault to req.openredVault for de-redaction in response handlers. */
  passVault?: boolean;
}

interface OpenredRequest {
  body?: unknown;
  query?: unknown;
  openredVault?: Vault;
}

export function piiMiddleware(options: PiiMiddlewareOptions = {}) {
  const pipeline = new RedactionPipeline({
    ...options,
    vault: options.passVault ? true : (options.vault ?? false),
  });

  return (req: OpenredRequest, _res: unknown, next: () => void) => {
    if (options.passVault) {
      req.openredVault = pipeline.getVault() ?? undefined;
    }

    if (options.fields && options.fields.length > 0) {
      // Redact specific fields only
      for (const fieldPath of options.fields) {
        const value = getNestedValue(req, fieldPath);
        if (typeof value === 'string') {
          setNestedValue(req, fieldPath, pipeline.redact(value).text);
        }
      }
    } else if (req.body) {
      // Redact all strings in body
      transformStrings(req.body, (s) => pipeline.redact(s).text);
    }

    next();
  };
}
