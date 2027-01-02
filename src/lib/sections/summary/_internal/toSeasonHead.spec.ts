import type { Season } from '$lib/requests/models/Season.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { SeasonSiloMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toSeasonHead } from './toSeasonHead.ts';

const headOf = (changes: Partial<Season> = {}) =>
  toSeasonHead({
    slug: 'silo',
    number: 1,
    show: ShowSiloMappedMock,
    season: { ...SeasonSiloMappedMock, ...changes },
  });

describe('toSeasonHead', () => {
  it("should head the page with the season's hero under the show's crumb", () => {
    const head = headOf();

    expect(head.media).toMatchObject({
      type: 'season',
      id: SeasonSiloMappedMock.id,
    });
    expect(head.pageTitle).toBe('Silo Season 1');
    expect(head.hero).toEqual({
      backdrop: '/img/shows/000/180/770/fanarts/full/80d39f8578.jpg.webp',
      title: 'Season 1',
      year: 2023,
      certification: 'TV-MA',
      crumbs: [{ href: '/shows/silo', label: 'Silo' }],
    });
    expect(head.poster).toEqual({
      src: SeasonSiloMappedMock.poster?.url.thumb,
      title: 'Season 1 of Silo',
      href: '/shows/silo',
    });
    expect(head.links.map(({ href }) => href)).toContain(
      'https://www.imdb.com/title/tt14688458/episodes?season=1',
    );
  });

  it("should be the show's poster when the season has none", () => {
    expect(headOf({ poster: undefined }).poster.src)
      .toBe(ShowSiloMappedMock.poster.url.thumb);
  });

  it('should read the year it first aired', () => {
    const { hero } = headOf({ airDate: new Date('2022-12-31T23:00:00.000Z') });

    expect(hero.year).toBe(2022);
  });

  it('should read no year for a season with no air date', () => {
    expect(headOf({ airDate: MAX_DATE }).hero.year).toBeUndefined();
  });
});
