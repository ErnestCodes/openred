import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'middleware/express': 'src/middleware/express.ts',
    'middleware/fastify': 'src/middleware/fastify.ts',
    'integrations/openai': 'src/integrations/openai.ts',
    'integrations/anthropic': 'src/integrations/anthropic.ts',
    'integrations/langchain': 'src/integrations/langchain.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  splitting: true,
  treeshake: true,
});
