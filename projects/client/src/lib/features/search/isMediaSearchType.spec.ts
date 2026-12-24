import type { MediaSearchType } from '$lib/requests/models/SearchType.ts';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { isMediaSearchType } from './isMediaSearchType.ts';

describe('util: isMediaSearchType', () => {
  it.each(
    [
      { type: 'media', isMedia: true },
      { type: 'shows', isMedia: true },
      { type: 'movies', isMedia: true },
      { type: 'people', isMedia: false },
      { type: 'lists', isMedia: false },
    ] as const,
  )('should read $type as $isMedia', ({ type, isMedia }) => {
    expect(isMediaSearchType(type)).toBe(isMedia);
  });

  it('should narrow the type to the media types', () => {
    expectTypeOf(isMediaSearchType).guards.toEqualTypeOf<MediaSearchType>();
  });
});
