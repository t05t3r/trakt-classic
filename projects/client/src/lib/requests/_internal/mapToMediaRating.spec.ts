import type { RatingsResponse } from '@trakt/api';
import { describe, expect, it } from 'vitest';
import { mapToMediaRating } from './mapToMediaRating.ts';

const baseResponse: RatingsResponse = {
  trakt: {
    rating: 8,
    votes: 100,
    distribution: {
      '1': 0,
      '2': 0,
      '3': 0,
      '4': 0,
      '5': 0,
      '6': 0,
      '7': 0,
      '8': 50,
      '9': 30,
      '10': 20,
    },
  },
  metascore: { rating: null, link: null },
};

describe('util: mapToMediaRating', () => {
  it('should map the MyAnimeList block when a rating is present', () => {
    const result = mapToMediaRating({
      ...baseResponse,
      mal: {
        rating: 8.8,
        votes: 421000,
        link: 'myanimelist.net/anime/199',
      },
    });

    expect(result.mal).to.deep.equal({
      rating: 8.8,
      votes: 421000,
      url: 'https://myanimelist.net/anime/199',
    });
  });

  it('should map the Letterboxd block when a rating is present', () => {
    const result = mapToMediaRating({
      ...baseResponse,
      letterboxd: {
        rating: 4.4,
        votes: 89000,
        link: 'letterboxd.com/film/spirited-away',
      },
    });

    expect(result.letterboxd).to.deep.equal({
      rating: 4.4,
      votes: 89000,
      url: 'https://letterboxd.com/film/spirited-away',
    });
  });

  it('should leave MAL and Letterboxd undefined when absent', () => {
    const result = mapToMediaRating(baseResponse);

    expect(result.mal).to.equal(undefined);
    expect(result.letterboxd).to.equal(undefined);
  });

  it('should map the metascore when it has a rating', () => {
    const result = mapToMediaRating({
      ...baseResponse,
      metascore: {
        rating: 78,
        link: 'www.metacritic.com/movie/top-gun-maverick',
      },
    });

    expect(result.metascore).to.deep.equal({
      rating: 78,
      url: 'https://www.metacritic.com/movie/top-gun-maverick',
    });
  });

  it('should leave the metascore undefined when its rating is null', () => {
    const result = mapToMediaRating(baseResponse);

    expect(result.metascore).to.equal(undefined);
  });

  it('should leave the metascore undefined when its block is null', () => {
    const result = mapToMediaRating({ ...baseResponse, metascore: null });

    expect(result.metascore).to.equal(undefined);
  });

  it('should leave the Trakt rating undefined when its block is null', () => {
    const result = mapToMediaRating({ ...baseResponse, trakt: null });

    expect(result.trakt).to.equal(undefined);
  });

  describe('Rotten Tomatoes', () => {
    const RT_URL = 'https://www.rottentomatoes.com/m/gotti_2018';

    const rottenOf = (rating: number | null, userRating: number) =>
      mapToMediaRating({
        ...baseResponse,
        rotten_tomatoes: { rating, user_rating: userRating, link: RT_URL },
      }).rotten;

    it('should map a 0% critic score as a score', () => {
      expect(rottenOf(0, 45)).to.deep.equal({
        critic: 0,
        audience: 0.45,
        url: RT_URL,
      });
    });

    it('should leave out an audience score of 0, which the API sends when there is none', () => {
      expect(rottenOf(92, 0)).to.deep.equal({
        critic: 0.92,
        audience: undefined,
        url: RT_URL,
      });
    });

    it('should keep the audience score when there is no critic score', () => {
      expect(rottenOf(null, 70)).to.deep.equal({
        critic: undefined,
        audience: 0.7,
        url: RT_URL,
      });
    });

    it('should drop the block when both scores are missing', () => {
      expect(rottenOf(null, 0)).to.equal(undefined);
    });
  });

  it('should treat a null MAL rating as absent (non-anime)', () => {
    const result = mapToMediaRating({
      ...baseResponse,
      mal: { rating: null, votes: null, link: null },
    });

    expect(result.mal).to.equal(undefined);
  });
});
