import { defineConfig } from 'vitest/config'

export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    server: { deps: { inline: ['even-toolkit'] } },
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
    coverage: {
      provider: 'v8',
      thresholds: { lines: 89, statements: 85, functions: 86, branches: 77 },
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}', '**/*.d.ts'],
      reporter: ['text-summary', 'json-summary', 'lcovonly', 'html'],
    },
  },
})
