import type { EpisodeType } from '$lib/requests/models/EpisodeType.ts';
import { describe, expect, it } from 'vitest';
import { toEpisodeTypeTag } from './toEpisodeTypeTag.ts';

describe('toEpisodeTypeTag', () => {
  it.each<[EpisodeType, string]>([
    ['series_premiere', 'Series Premiere'],
    ['season_finale', 'Season Finale'],
  ])('should tag a %s by its name', (type, text) => {
    expect(toEpisodeTypeTag(type)).toEqual({ type, text });
  });

  it.each<EpisodeType>(['standard', 'unknown', 'full_season'])(
    'should tag no %s episode',
    (type) => {
      expect(toEpisodeTypeTag(type)).toBeUndefined();
    },
  );
});
