import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
import { BRAND_IMAGE_ORIGIN } from './BRAND_IMAGE_ORIGIN.ts';
import { isBrandPath } from './isBrandPath.ts';
import { isImagePath } from './isImagePath.ts';
import { isMediaRootPath } from './isMediaRootPath.ts';

// Trakt's `d` fallback redirects to a host img-src blocks. A transparent image shows our placeholder.
function toGravatarUrl(url: string): ImageUrl {
  const gravatar = new URL(url);
  gravatar.searchParams.set('d', 'blank');

  return gravatar.toString();
}

export function resolveImageUrl(url: string | Nil): ImageUrl | undefined {
  if (!url) return;
  if (url.startsWith('https://secure.gravatar.com/')) return toGravatarUrl(url);

  const brandPath = url.startsWith(`${BRAND_IMAGE_ORIGIN}/`)
    ? url.slice(BRAND_IMAGE_ORIGIN.length + 1)
    : undefined;
  if (brandPath && isBrandPath(brandPath)) return `/img/${brandPath}`;

  const candidate = url.replace(/^https?:\/\//, '');
  const mediaPath = candidate.match(/^media\.trakt\.tv\/(.+)$/)?.at(1);
  if (mediaPath && isMediaRootPath(mediaPath)) return `/img/${mediaPath}`;

  const path = candidate.match(/^[a-z0-9.-]+\.trakt\.tv\/images\/(.+)$/)?.at(1);

  // The origin answers 404 for a root path under images/, so it gets the placeholder.
  return path && isImagePath(path) && !isMediaRootPath(path)
    ? `/img/${path}`
    : undefined;
}
