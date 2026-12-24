import { SeasonSiloMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toSeasonHead } from './toSeasonHead.ts';

const POSTER = '/img/seasons/000/257/490/posters/thumb/091450c60d.jpg.webp';

describe('toSeasonHead', () => {
  it("should head the page with the season's hero under the show's crumb", () => {
    const head = toSeasonHead({
      slug: 'silo',
      number: 1,
      show: ShowSiloMappedMock,
      season: SeasonSiloMappedMock,
      year: 2023,
      poster: POSTER,
    });

    expect(head.media).toMatchObject({
      type: 'season',
      id: SeasonSiloMappedMock.id,
    });
    expect(head.pageTitle).toBe('Silo Season 1');
    expect(head.hero).toEqual({
      backdrop: '/img/shows/000/180/770/fanarts/full/80d39f8578.jpg.webp',
      title: 'Season 1',
      year: 2023,
      yearZoned: true,
      certification: 'TV-MA',
      crumbs: [{ href: '/shows/silo', label: 'Silo' }],
    });
    expect(head.poster).toEqual({
      src: POSTER,
      title: 'Season 1 of Silo',
      href: '/shows/silo',
    });
    expect(head.links.map(({ href }) => href)).toContain(
      'https://www.imdb.com/title/tt14688458/episodes?season=1',
    );
  });
});
