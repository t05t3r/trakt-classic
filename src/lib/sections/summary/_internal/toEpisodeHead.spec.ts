import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toEpisodeHead } from './toEpisodeHead.ts';

const POSTER = '/img/seasons/000/257/490/posters/thumb/091450c60d.jpg.webp';

const headOf = (changes: Partial<EpisodeEntry> = {}) =>
  toEpisodeHead({
    slug: 'silo',
    season: 1,
    show: ShowSiloMappedMock,
    episode: { ...EpisodeSiloMappedMock, ...changes },
    poster: POSTER,
  });

describe('toEpisodeHead', () => {
  it("should head the page with the episode's hero under the show's and the season's crumbs", () => {
    const head = headOf();

    expect(head.media).toMatchObject({
      type: 'episode',
      id: EpisodeSiloMappedMock.id,
    });
    expect(head.pageTitle).toBe('Silo 1x01 "Freedom Day"');
    expect(head.hero).toEqual({
      backdrop: EpisodeSiloMappedMock.cover.url.full,
      title: 'Freedom Day',
      sxe: '1x01',
      year: 2023,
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
    expect(headOf({ type: 'standard' }).hero.tag)
      .toBeUndefined();
  });

  it('should title the document with no quotes for an untitled episode', () => {
    expect(headOf({ title: '' }).pageTitle)
      .toBe('Silo 1x01');
  });

  it("should be the show's full fanart when the screenshot is a Placeholder", () => {
    const { fanart } = PLACEHOLDERS;
    const { hero } = headOf({
      cover: { url: { medium: fanart, thumb: fanart, full: fanart } },
    });

    expect(hero.backdrop).toBe(ShowSiloMappedMock.cover.url.full);
  });

  it('should read the year it first aired', () => {
    const { hero } = headOf({
      airDate: new Date('2022-12-31T23:00:00.000Z'),
      effectiveReleaseDate: new Date('2023-01-01T01:00:00.000Z'),
      year: 2023,
    });

    expect(hero.year).toBe(2022);
  });

  it('should read no year for an episode with no air date', () => {
    expect(headOf({ airDate: MAX_DATE }).hero.year).toBeUndefined();
  });
});
