import { createImageCache } from '$lib/features/image/createImageCache.ts';
import { createImageProxy } from '$lib/features/image/createImageProxy.ts';
import { OAuthAppMappedMock } from '$mocks/data/auth/mapped/OAuthAppMappedMock.ts';
import { IMAGE_ORIGIN } from '$mocks/data/images/IMAGE_ORIGIN.ts';

type BuildImageProxyParams = { dir: string; imageOrigin?: string };

export function buildImageProxy(
  { dir, imageOrigin = IMAGE_ORIGIN }: BuildImageProxyParams,
): ReturnType<typeof createImageProxy> {
  return createImageProxy({
    userAgent: OAuthAppMappedMock.userAgent,
    imageOrigin,
    cache: createImageCache({ dir, maxBytes: 0, concurrency: 6 }),
  });
}
