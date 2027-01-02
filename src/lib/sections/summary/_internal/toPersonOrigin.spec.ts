import { HERETIC_ACTIONS_TARGET } from '#mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { SILO_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { SILO_SEASON_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_SEASON_ACTIONS_TARGET.ts';
import { describe, expect, it } from 'vitest';
import { toPersonOrigin } from './toPersonOrigin.ts';

const SILO_ID = SILO_ACTIONS_TARGET.id;

describe('toPersonOrigin', () => {
  it('should start from a movie itself', () => {
    expect(toPersonOrigin(HERETIC_ACTIONS_TARGET)).toEqual({
      type: 'movie',
      id: HERETIC_ACTIONS_TARGET.id,
    });
  });

  it.each([SILO_ACTIONS_TARGET, SILO_SEASON_ACTIONS_TARGET, SILO_EPISODE_ACTIONS_TARGET])(
    'should start from the show for a $type',
    (target) => {
      expect(toPersonOrigin(target)).toEqual({ type: 'show', id: SILO_ID });
    },
  );
});
