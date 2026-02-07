import { RedactionPipeline } from '../pipeline.js';
import { Vault } from '../vault.js';
import type { PipelineConfig } from '../types.js';
import { transformStrings } from '../utils/text.js';

export interface PiiFastifyOptions extends Partial<PipelineConfig> {
  passVault?: boolean;
}

interface FastifyRequest {
  body?: unknown;
  openredVault?: Vault;
}

interface FastifyReply {
  [key: string]: unknown;
}

/**
 * Fastify plugin-style hook for PII redaction.
 *
 * @example
 * ```ts
 * import Fastify from 'fastify';
 * import { piiFastifyHook } from 'openred/middleware/fastify';
 *
 * const app = Fastify();
 * app.addHook('preHandler', piiFastifyHook({ strategy: 'placeholder' }));
 * ```
 */
export function piiFastifyHook(options: PiiFastifyOptions = {}) {
  const pipeline = new RedactionPipeline({
    ...options,
    vault: options.passVault ? true : (options.vault ?? false),
  });

  return (req: FastifyRequest, _reply: FastifyReply, done: () => void) => {
    if (options.passVault) {
      req.openredVault = pipeline.getVault() ?? undefined;
    }

    if (req.body) {
      transformStrings(req.body, (s) => pipeline.redact(s).text);
    }

    done();
  };
}
