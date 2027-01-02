import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { Environment } from '@trakt/api';
import { join } from 'node:path';
import process from 'node:process';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };
const TRAKT_TARGET_ENVIRONMENT = Environment.production;

export default defineConfig(({ mode }) => ({
  define: {
    'TRAKT_MODE': `"${mode}"`,
    'TRAKT_TARGET_ENVIRONMENT': `"${TRAKT_TARGET_ENVIRONMENT}"`,
    'APP_NAME': `"${pkg.name}"`,
    'APP_VERSION': `"${pkg.version}"`,
  },

  server: {
    proxy: {
      '/api/trakt': {
        target: TRAKT_TARGET_ENVIRONMENT,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/trakt/, ''),
      },
    },
    host: '0.0.0.0',
    // The dev origin's reverse proxy reaches the default port only.
    strictPort: true,
    // Folders of many thousands of files, none of them source.
    watch: {
      ignored: ['tmp', '.cache', '.playwright-cli'].map((folder) =>
        join(import.meta.dirname, folder, '**')
      ),
    },
  },

  plugins: [
    sveltekit(),
    paraglideVitePlugin({
      project: './i18n/project.inlang',
      outdir: './src/lib/paraglide',
    }),
    svelteTesting(),
  ],

  //TODO enable globals when typings are fixed
  test: {
    include: [
      'src/**/*.{test,spec}.{js,ts}',
      '.scripts/**/*.{test,spec}.{js,ts}',
      'i18n/**/*.{test,spec}.{js,ts}',
    ],
    environment: 'jsdom',
    setupFiles: ['./vitest-setup.ts'],
    coverage: {
      provider: 'istanbul',
      reporter: ['clover', 'lcov'],
      exclude: [
        '.svelte-kit/**',
        'test/**',
        'static/**',
        'src/mocks/**',
        'src/lib/paraglide/**',
      ],
    },
    reporters: process.env.GITHUB_ACTIONS ? ['dot', 'github-actions'] : ['dot'],
  },

  resolve: process.env.VITEST
    ? {
      conditions: ['browser'],
    }
    : undefined,
}));
