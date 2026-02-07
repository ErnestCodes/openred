import { RedactionPipeline } from '../pipeline.js';
import type { PipelineConfig } from '../types.js';

interface ChatMessage {
  role: string;
  content: string | null;
}

interface Choice {
  message?: { content?: string | null };
  [key: string]: unknown;
}

interface ChatCompletion {
  choices: Choice[];
  [key: string]: unknown;
}

interface CreateParams {
  messages: ChatMessage[];
  [key: string]: unknown;
}

interface ChatCompletions {
  create(params: CreateParams): Promise<ChatCompletion>;
}

interface Chat {
  completions: ChatCompletions;
}

interface OpenAILike {
  chat: Chat;
}

export interface WrapOpenAIOptions extends Partial<PipelineConfig> {
  autoRestore?: boolean;
}

export function wrapOpenAI<T extends OpenAILike>(
  client: T,
  options: WrapOpenAIOptions = {},
): T & { pipeline: RedactionPipeline } {
  const autoRestore = options.autoRestore ?? true;
  const pipeline = new RedactionPipeline({
    ...options,
    vault: autoRestore ? true : (options.vault ?? false),
  });
  const vault = pipeline.getVault();
  const originalCreate = client.chat.completions.create.bind(client.chat.completions);

  const wrappedCreate = async (params: CreateParams) => {
    const redactedMessages = params.messages.map((msg) => ({
      ...msg,
      content: typeof msg.content === 'string'
        ? pipeline.redact(msg.content).text
        : msg.content,
    }));

    const response = await originalCreate({
      ...params,
      messages: redactedMessages,
    });

    if (autoRestore && vault && response.choices) {
      for (const choice of response.choices) {
        if (choice.message && typeof choice.message.content === 'string') {
          choice.message.content = vault.restore(choice.message.content);
        }
      }
    }

    return response;
  };

  const proxy = Object.create(client) as T & { pipeline: RedactionPipeline };
  proxy.chat = Object.create(client.chat);
  proxy.chat.completions = Object.create(client.chat.completions);
  proxy.chat.completions.create = wrappedCreate as ChatCompletions['create'];
  proxy.pipeline = pipeline;

  return proxy;
}
