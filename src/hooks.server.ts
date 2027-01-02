import { building } from '$app/env';
import {
  IMAGE_CACHE_DIR,
  IMAGE_CACHE_MAX_BYTES,
  IMAGE_FETCH_CONCURRENCY,
  IMAGE_ORIGIN,
  ORIGIN,
} from '$app/env/private';
import { PUBLIC_TRAKT_CLIENT_ID } from '$app/env/public';
import { createOAuthApp } from '#lib/features/auth/createOAuthApp.ts';
import { createSessionRotator } from '#lib/features/auth/createSessionRotator.ts';
import { handle as handleAuth } from '#lib/features/auth/handle.ts';
import { handle as handleI18n } from '#lib/features/i18n/handle.ts';
import { handle as handleReferrerPolicy } from '#lib/features/referrer-policy/handle.ts';
import { handle as handleTheme } from '#lib/features/theme/handle.ts';
import { createImageCache } from '#lib/features/image/createImageCache.ts';
import { createImageProxy } from '#lib/features/image/createImageProxy.ts';
import { error } from '@sveltejs/kit';
import { type Handle, sequence } from '@sveltejs/kit/hooks';

function createRuntime() {
  const oauthApp = createOAuthApp({
    origin: ORIGIN,
    clientId: PUBLIC_TRAKT_CLIENT_ID,
  });

  const sessionRotator = createSessionRotator({
    app: oauthApp,
    fetch: globalThis.fetch,
  });

  const imageProxy = createImageProxy({
    userAgent: oauthApp.userAgent,
    imageOrigin: IMAGE_ORIGIN,
    cache: createImageCache({
      dir: IMAGE_CACHE_DIR,
      maxBytes: IMAGE_CACHE_MAX_BYTES,
      concurrency: IMAGE_FETCH_CONCURRENCY,
    }),
  });

  return { oauthApp, imageProxy, sessionRotator } as const;
}

const runtime = building ? null : createRuntime();

export const init = () => {
  runtime?.imageProxy.startSweep();
};

// The one place the build-time null is guarded: no request is served while prerendering.
const handleRuntime: Handle = ({ event, resolve }) => {
  if (!runtime) error(500);
  event.locals.oauthApp = runtime.oauthApp;
  event.locals.imageProxy = runtime.imageProxy;
  event.locals.sessionRotator = runtime.sessionRotator;
  event.locals.sessionEnded = false;
  return resolve(event);
};

export const handle = sequence(
  handleRuntime,
  handleReferrerPolicy,
  handleI18n,
  handleTheme,
  handleAuth,
);
