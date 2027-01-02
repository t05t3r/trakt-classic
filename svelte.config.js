import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import process from 'node:process';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // Consult https://svelte.dev/docs/kit/integrations
  // for more information about preprocessors
  preprocess: vitePreprocess(),

  kit: {
    // See https://svelte.dev/docs/kit/adapters for more information about adapters.
    adapter: adapter({ out: 'build', precompress: true }),
    csp: {
      mode: 'auto',
      directives: {
        'default-src': ['self'],
        'script-src': ['self'],
        // inline style attributes, e.g. app.html and LazyImage
        'style-src': ['self', 'unsafe-inline'],
        'connect-src': ['self', 'https://api.trakt.tv'],
        'img-src': [
          'self',
          'https://secure.gravatar.com',
          'https://static.klipy.com',
        ],
        'font-src': ['self'],
        'form-action': ['self'],
        'object-src': ['none'],
        'base-uri': ['self'],
        'frame-ancestors': ['none'],
        // Vite's dev client polls for a restarted server from a blob: SharedWorker.
        ...(process.env.NODE_ENV === 'development'
          ? { 'worker-src': ['self', 'blob:'] }
          : {}),
      },
    },
    serviceWorker: {
      register: false,
    },
    paths: {
      relative: false,
    },
  },
};

export default config;
