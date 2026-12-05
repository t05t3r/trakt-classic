import { episodeAt } from '$test/beds/calendar/episodeAt.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { describe, expect, it } from 'vitest';
import { toLineKey } from './toLineKey.ts';

describe('toLineKey', () => {
  it("should key an episode line by its episode's key", () => {
    const line = episodeAt({ id: 7, airsAt: '2026-07-08T01:00:00.000Z' });

    expect(toLineKey(line)).toBe('episode-7');
  });

  it("should key a movie line by its movie's key", () => {
    expect(toLineKey(movieOn(9, '2026-07-08'))).toBe('movie-9');
  });
});
