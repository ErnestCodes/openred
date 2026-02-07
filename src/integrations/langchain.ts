import { RedactionPipeline } from '../pipeline.js';
import type { PipelineConfig } from '../types.js';

interface BaseLLM {
  invoke(input: string, options?: unknown): Promise<string>;
}

export interface WrapLangChainOptions extends Partial<PipelineConfig> {
  autoRestore?: boolean;
}

/**
 * Wraps a LangChain-compatible LLM with PII redaction.
 * Works with any object that has an invoke(string) method.
 */
export function wrapLangChain<T extends BaseLLM>(
  llm: T,
  options: WrapLangChainOptions = {},
): T & { pipeline: RedactionPipeline } {
  const autoRestore = options.autoRestore ?? true;
  const pipeline = new RedactionPipeline({
    ...options,
    vault: autoRestore ? true : (options.vault ?? false),
  });
  const vault = pipeline.getVault();
  const originalInvoke = llm.invoke.bind(llm);

  const wrappedInvoke = async (input: string, invokeOptions?: unknown) => {
    const redacted = pipeline.redact(input);
    let response = await originalInvoke(redacted.text, invokeOptions);

    if (autoRestore && vault && typeof response === 'string') {
      response = vault.restore(response);
    }

    return response;
  };

  const proxy = Object.create(llm) as T & { pipeline: RedactionPipeline };
  proxy.invoke = wrappedInvoke as T['invoke'];
  proxy.pipeline = pipeline;

  return proxy;
}
