import { RedactionPipeline } from '../pipeline.js';
import type { PipelineConfig } from '../types.js';

interface TextBlock {
  type: 'text';
  text: string;
}

interface ContentBlock {
  type: string;
  text?: string;
  [key: string]: unknown;
}

interface Message {
  content: ContentBlock[];
  [key: string]: unknown;
}

interface MessageCreateParams {
  messages: { role: string; content: string | ContentBlock[] }[];
  model: string;
  max_tokens: number;
  [key: string]: unknown;
}

interface Messages {
  create(params: MessageCreateParams): Promise<Message>;
}

interface AnthropicLike {
  messages: Messages;
}

export interface WrapAnthropicOptions extends Partial<PipelineConfig> {
  autoRestore?: boolean;
}

export function wrapAnthropic<T extends AnthropicLike>(
  client: T,
  options: WrapAnthropicOptions = {},
): T & { pipeline: RedactionPipeline } {
  const autoRestore = options.autoRestore ?? true;
  const pipeline = new RedactionPipeline({
    ...options,
    vault: autoRestore ? true : (options.vault ?? false),
  });
  const vault = pipeline.getVault();
  const originalCreate = client.messages.create.bind(client.messages);

  const wrappedCreate = async (params: MessageCreateParams) => {
    const redactedMessages = params.messages.map((msg) => {
      if (typeof msg.content === 'string') {
        return { ...msg, content: pipeline.redact(msg.content).text };
      }
      if (Array.isArray(msg.content)) {
        return {
          ...msg,
          content: msg.content.map((block) => {
            if (block.type === 'text' && typeof block.text === 'string') {
              return { ...block, text: pipeline.redact(block.text).text };
            }
            return block;
          }),
        };
      }
      return msg;
    });

    const response = await originalCreate({
      ...params,
      messages: redactedMessages,
    });

    if (autoRestore && vault && response.content) {
      for (const block of response.content) {
        if (block.type === 'text' && typeof block.text === 'string') {
          block.text = vault.restore(block.text);
        }
      }
    }

    return response;
  };

  const proxy = Object.create(client) as T & { pipeline: RedactionPipeline };
  proxy.messages = Object.create(client.messages);
  proxy.messages.create = wrappedCreate as Messages['create'];
  proxy.pipeline = pipeline;

  return proxy;
}
