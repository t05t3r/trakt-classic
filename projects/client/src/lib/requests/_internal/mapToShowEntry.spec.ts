import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToShowEntry } from './mapToShowEntry.ts';

describe('mapToShowEntry', () => {
  it('should proxy a thumb at the media host at the size it arrives in', () => {
    const show = mapToShowEntry({
      ...ShowSiloResponseMock,
      images: {
        ...assertDefined(ShowSiloResponseMock.images),
        thumb: ['media.trakt.tv/shows/180770/medium/thumb.webp'],
      },
    });

    expect(show.thumb.url).toBe('/img/shows/180770/medium/thumb.webp');
  });

  it('should drop a genre the API schema lacks, keeping the known ones', () => {
    const show = mapToShowEntry({
      ...ShowSiloResponseMock,
      genres: ['history', 'tv-movie'],
    });

    expect(show.genres).toEqual(['history']);
  });

  it('should map a missing overview to an empty one', () => {
    const show = mapToShowEntry({
      ...ShowSiloResponseMock,
      overview: null,
    });

    expect(show.overview).toBe('');
  });
});
