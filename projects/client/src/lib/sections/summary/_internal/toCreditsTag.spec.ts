import type { PostCredits } from '$lib/requests/models/PostCreditsSchema.ts';
import { describe, expect, it } from 'vitest';
import { toCreditsTag } from './toCreditsTag.ts';

describe('toCreditsTag', () => {
  it.each<[ReadonlyArray<PostCredits>, string, string]>([
    [['after'], 'Post Credits', 'A scene after the credits'],
    [['during'], 'During Credits', 'A scene during the credits'],
    [
      ['during', 'after'],
      'Post Credits ×2',
      'Scenes during and after the credits',
    ],
  ])('should tag a movie with scenes %j', (postCredits, text, tooltip) => {
    expect(toCreditsTag(postCredits))
      .toEqual({ type: 'credits', text, tooltip });
  });

  it('should tag no movie without credit scenes', () => {
    expect(toCreditsTag([])).toBeUndefined();
  });
});
