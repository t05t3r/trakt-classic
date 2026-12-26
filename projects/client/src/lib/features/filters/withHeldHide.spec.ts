import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { HIDES_WATCHED } from '$mocks/data/filters/HIDES_WATCHED.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { BehaviorSubject } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { withHeldHide } from './withHeldHide.ts';

function readHeld(states: EyeStates) {
  const live = new BehaviorSubject<EyeStates>(states);
  const read = collectStates(
    withHeldHide({ states: live, ...HIDES_WATCHED }),
  );

  return { live, read };
}

describe('withHeldHide', () => {
  it('should keep the live fades beside the Hide it holds', () => {
    const { live, read } = readHeld({ watched: 'hide', rated: 'fade' });

    live.next({ watched: 'hide', dropped: 'fade' });

    expect(read).toEqual([
      { watched: 'hide', rated: 'fade' },
      { watched: 'hide', dropped: 'fade' },
    ]);
  });

  it('should emit nothing for a live Hide set, or the held one lifted', () => {
    const { live, read } = readHeld({ watched: 'hide' });

    live.next({ watched: 'hide', rated: 'hide' });
    live.next({});

    expect(read).toEqual([{ watched: 'hide' }]);
  });

  it('should hide a state it holds hidden while the live states fade it', () => {
    const { read } = readHeld({ watched: 'fade' });

    expect(read).toEqual([{ watched: 'hide' }]);
  });
});
