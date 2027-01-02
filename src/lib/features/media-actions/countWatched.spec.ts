import { DEVS_ACTIONS_TARGET } from '#mocks/data/media-actions/DEVS_ACTIONS_TARGET.ts';
import { HERETIC_ACTIONS_TARGET } from '#mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { MATRIX_ACTIONS_TARGET } from '#mocks/data/media-actions/MATRIX_ACTIONS_TARGET.ts';
import { SILO_ACTIONS_TARGET } from '#mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { USER_HISTORY } from '#mocks/data/users/USER_HISTORY.ts';
import { describe, expect, it } from 'vitest';
import { countWatched } from './countWatched.ts';

describe('countWatched', () => {
  it('should count the movies with a Play and the shows with every aired episode played', () => {
    const targets = [
      HERETIC_ACTIONS_TARGET,
      MATRIX_ACTIONS_TARGET,
      SILO_ACTIONS_TARGET,
      DEVS_ACTIONS_TARGET,
    ];

    expect(countWatched({ targets, history: USER_HISTORY })).toBe(2);
  });

  it('should count none of no titles', () => {
    expect(countWatched({ targets: [], history: USER_HISTORY })).toBe(0);
  });
});
