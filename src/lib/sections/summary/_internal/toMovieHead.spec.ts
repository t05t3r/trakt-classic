import { OFFICIAL_MEDIA_LIST } from '$mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toMovieHead } from './toMovieHead.ts';

describe('toMovieHead', () => {
  it("should head the page with the movie's hero, poster and links", () => {
    const head = toMovieHead({ movie: MovieHereticMappedMock });

    expect(head.media).toMatchObject({
      type: 'movie',
      id: MovieHereticMappedMock.id,
      title: 'Heretic',
    });
    expect(head.hero).toEqual({
      backdrop: '/img/movies/000/916/302/fanarts/full/626327d7b4.jpg.webp',
      title: 'Heretic',
      year: 2024,
      certification: 'R',
      crumbs: [],
      tag: undefined,
    });
    expect(head.poster).toEqual({
      src: '/img/movies/000/916/302/posters/thumb/db9d66deb8.jpg.webp',
      title: 'Heretic',
    });
    expect(head.links.map(({ key }) => key)).toEqual([
      'official',
      'imdb',
      'tmdb',
    ]);
  });

  it('should title the document with the title and its year', () => {
    expect(toMovieHead({ movie: MovieHereticMappedMock }).pageTitle)
      .toBe('Heretic (2024)');
  });

  it('should title the document with the title alone when it has no year', () => {
    const head = toMovieHead({
      movie: { ...MovieHereticMappedMock, year: null },
    });

    expect(head.pageTitle).toBe('Heretic');
  });

  it("should tag the movie's credit scenes", () => {
    const head = toMovieHead({
      movie: { ...MovieHereticMappedMock, postCredits: ['after'] },
    });

    expect(head.hero.tag).toEqual({
      type: 'credits',
      text: 'Post Credits',
      tooltip: 'A scene after the credits',
    });
  });

  it('should lead the breadcrumb to the collection', () => {
    const head = toMovieHead({
      movie: MovieHereticMappedMock,
      collection: OFFICIAL_MEDIA_LIST,
    });

    expect(head.hero.crumbs).toEqual([{
      href: `/lists/official/${OFFICIAL_MEDIA_LIST.id}`,
      label: OFFICIAL_MEDIA_LIST.name,
    }]);
  });
});
