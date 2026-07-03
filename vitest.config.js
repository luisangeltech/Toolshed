import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      // Only the compiled .js is ever executed by tests (imports use the
      // .js extension by TS convention, see ROADMAP.md §8.3/§8.4). The
      // sibling .ts sources and ambient .d.ts shims are never loaded at
      // runtime, so including them here just double-counts each module
      // as a permanently-uncovered file and halves the real percentage.
      include: ['src/**/*.js'],
      exclude: ['src/internal/**'],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 70,
      },
    },
  },
});
