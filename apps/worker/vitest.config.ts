import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      // Tests read the rules engine from source, like the typecheck (customConditions).
      '@credit-analysis-engine/rules': fileURLToPath(
        new URL('../../packages/rules/src/index.ts', import.meta.url),
      ),
    },
  },
});
