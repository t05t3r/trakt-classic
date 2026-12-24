import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toShowHead } from './toShowHead.ts';

describe('toShowHead', () => {
  it("should head the page with the show's hero, poster and links", () => {
    const head = toShowHead({ show: ShowSiloMappedMock });

    expect(head.media).toMatchObject({
      type: 'show',
      id: ShowSiloMappedMock.id,
      title: 'Silo',
    });
    expect(head.pageTitle).toBe('Silo');
    expect(head.hero).toEqual({
      backdrop: '/img/shows/000/180/770/fanarts/full/80d39f8578.jpg.webp',
      title: 'Silo',
      year: 2023,
      certification: 'TV-MA',
      crumbs: [],
    });
    expect(head.poster).toEqual({
      src: '/img/shows/000/180/770/posters/thumb/5312f1d1cf.jpg.webp',
      title: 'Silo',
    });
    expect(head.links.map(({ href }) => href)).toContain(
      'https://www.imdb.com/title/tt14688458',
    );
  });
});
