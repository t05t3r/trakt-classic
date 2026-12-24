import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toEpisodeHead } from './toEpisodeHead.ts';

const BACKDROP = '/img/episodes/backdrop.jpg.webp';
const POSTER = '/img/seasons/000/257/490/posters/thumb/091450c60d.jpg.webp';

const headOf = (episode: EpisodeEntry) =>
  toEpisodeHead({
    slug: 'silo',
    season: 1,
    show: ShowSiloMappedMock,
    episode,
    year: 2023,
    backdrop: BACKDROP,
    poster: POSTER,
  });

describe('toEpisodeHead', () => {
  it("should head the page with the episode's hero under the show's and the season's crumbs", () => {
    const head = headOf(EpisodeSiloMappedMock);

    expect(head.media).toMatchObject({
      type: 'episode',
      id: EpisodeSiloMappedMock.id,
    });
    expect(head.pageTitle).toBe('Silo 1x01 "Freedom Day"');
    expect(head.hero).toEqual({
      backdrop: BACKDROP,
      title: 'Freedom Day',
      sxe: '1x01',
      year: 2023,
      yearZoned: true,
      certification: 'TV-MA',
      crumbs: [
        { href: '/shows/silo', label: 'Silo' },
        { href: '/shows/silo/seasons/1', label: 'Season 1' },
      ],
      tag: { type: 'series_premiere', text: 'Series Premiere' },
    });
    expect(head.poster).toEqual({
      src: POSTER,
      title: 'Season 1 of Silo',
      href: '/shows/silo/seasons/1',
    });
    expect(head.links.map(({ key }) => key)).toEqual(['imdb', 'tmdb']);
  });

  it('should tag no regular episode', () => {
    expect(headOf({ ...EpisodeSiloMappedMock, type: 'standard' }).hero.tag)
      .toBeUndefined();
  });

  it('should title the document with no quotes for an untitled episode', () => {
    expect(headOf({ ...EpisodeSiloMappedMock, title: '' }).pageTitle)
      .toBe('Silo 1x01');
  });
});
