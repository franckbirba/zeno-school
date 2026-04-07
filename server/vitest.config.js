import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    testTimeout: 30000,
    hookTimeout: 60000,
    fileParallelism: false, // Run test files sequentially to share one MongoDB
    coverage: {
      provider: '@vitest/coverage-v8',
      include: ['src/routes/**'],
    },
  },
});
