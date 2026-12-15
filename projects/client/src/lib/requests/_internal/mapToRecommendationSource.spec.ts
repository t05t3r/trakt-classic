import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToRecommendationSource } from './mapToRecommendationSource.ts';

describe('mapToRecommendationSource', () => {
  it('should keep the first subgenre of each slug, in order', () => {
    const source = mapToRecommendationSource({
      id: 1,
      type: 'subgenre',
      stars: null,
      movie: MovieHereticResponseMock,
      subgenres: [
        { id: 1, name: 'Folk Horror', slug: 'folk-horror' },
        { id: 2, name: 'Cult', slug: 'cult' },
        { id: 3, name: 'Folk Horror (again)', slug: 'folk-horror' },
      ],
    });

    expect(source).toMatchObject({
      subgenres: [
        { id: 1, name: 'Folk Horror', slug: 'folk-horror' },
        { id: 2, name: 'Cult', slug: 'cult' },
      ],
    });
  });
});
