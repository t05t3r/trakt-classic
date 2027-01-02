import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';
import { join } from 'node:path';
import process from 'node:process';
import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import { csp } from './csp.config.ts';
import pkg from './package.json' with { type: 'json' };
const TRAKT_TARGET_ENVIRONMENT = 'https://api.trakt.tv';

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

  // The content security policy refuses a data: URL, for a font or an image.
  build: { assetsInlineLimit: 0 },

  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({ out: 'build', precompress: true }),
      csp,
      serviceWorker: { register: false },
      paths: { relative: false },
      // Its own folder, since a test run overwrites the environment a running dev server reads.
      outDir: process.env.VITEST ? '.svelte-kit/test' : '.svelte-kit',
    }),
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
      'i18n/**/*.{test,spec}.{js,ts}',
    ],
    environment: 'jsdom',
    // A worker and its jsdom serve many spec files, since starting both for each took most of a run.
    isolate: false,
    setupFiles: ['./test/setup/resetModules.ts', './vitest-setup.ts'],
    // Specs reach these without an import `--changed` can follow, so a change to one picks every spec.
    forceRerunTriggers: [
      ...configDefaults.forceRerunTriggers,
      '**/i18n/meta/**',
      '**/src/*.html',
      '**/src/**/*.{scss,svg}',
      '**/static/**',
    ],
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
