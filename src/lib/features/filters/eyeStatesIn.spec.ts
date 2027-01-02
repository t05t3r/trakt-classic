import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { describe, expect, it } from 'vitest';
import { eyeStatesIn } from './eyeStatesIn.ts';

const STATES: EyeStates = {
  rated: 'hide',
  dropped: 'fade',
  watched: 'hide',
};

describe('util: eyeStatesIn', () => {
  it.each(
    [
      { mode: 'hide', expected: { watched: 'hide', rated: 'hide' } },
      { mode: 'fade', expected: { dropped: 'fade' } },
    ] as const,
  )(
    'should keep the states set to $mode',
    ({ mode, expected }) => {
      expect(eyeStatesIn({ states: STATES, mode })).toEqual(expected);
    },
  );

  it("should list them in the menu's order", () => {
    expect(Object.keys(eyeStatesIn({ states: STATES, mode: 'hide' })))
      .toEqual(['watched', 'rated']);
  });

  it('should keep only the states it is asked about', () => {
    expect(
      eyeStatesIn({
        states: STATES,
        mode: 'hide',
        among: ['watched', 'dropped'],
      }),
    ).toEqual({ watched: 'hide' });
  });
});
