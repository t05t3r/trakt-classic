import { describe, expect, it } from 'vitest';
import { withKnownGenres } from './withKnownGenres.ts';

describe('withKnownGenres', () => {
  it('should drop a genre the API schema lacks from the value, keeping the known ones', () => {
    expect(
      withKnownGenres({
        title: 'The Age of the Medici',
        genres: ['history', 'tv-movie'],
      }),
    ).toEqual({ title: 'The Age of the Medici', genres: ['history'] });
  });

  it('should drop a genre the API schema lacks from its movie and show', () => {
    expect(
      withKnownGenres({
        type: 'episode',
        movie: { genres: ['tv-movie', 'drama'] },
        show: { title: 'Silo', genres: ['science-fiction', 'tv-movie'] },
      }),
    ).toEqual({
      type: 'episode',
      movie: { genres: ['drama'] },
      show: { title: 'Silo', genres: ['science-fiction'] },
    });
  });

  it('should leave a show whose genres are null as it is', () => {
    expect(
      withKnownGenres({
        type: 'episode',
        show: { title: 'Silo', genres: null },
      }),
    ).toEqual({ type: 'episode', show: { title: 'Silo', genres: null } });
  });

  it('should leave a null value as it is', () => {
    expect(withKnownGenres(null)).toBeNull();
  });
});
