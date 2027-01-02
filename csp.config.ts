import type { Config } from '@sveltejs/kit/vite';
import process from 'node:process';

export const csp: Config['csp'] = {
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
};
