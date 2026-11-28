import type { Session } from '$lib/features/auth/models/Session.ts';
import { serveImage } from './_internal/serveImage.ts';
import type { createImageCache } from './createImageCache.ts';

type CreateImageProxyParams = {
  readonly userAgent: string;
  readonly imageOrigin: string;
  readonly cache: ReturnType<typeof createImageCache>;
};

type ServeParams = {
  readonly path: string;
  readonly session: Session | Nil;
  readonly ifNoneMatch: string | Nil;
};

export function createImageProxy(
  { userAgent, imageOrigin, cache }: CreateImageProxyParams,
) {
  return {
    serve: ({ path, session, ifNoneMatch }: ServeParams) =>
      serveImage({ path, session, ifNoneMatch, cache, imageOrigin, userAgent }),
    startSweep: () => cache.startSweep(),
  } as const;
}
