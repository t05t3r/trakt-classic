import { collectStates } from '#test/beds/store/collectStates.ts';
import { BehaviorSubject, firstValueFrom, map, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { createCountSteps } from './createCountSteps.ts';

describe('util: createCountSteps', () => {
  it('should show the read count of a key with no step', async () => {
    const { step, shown$ } = createCountSteps<string>();

    step([{ key: 'love', read: 3, by: 1 }]);

    expect(await firstValueFrom(shown$('like', of(5)))).toBe(5);
  });

  it('should show the stepped count only while the read gives the count it stepped from', () => {
    const { step, shown$ } = createCountSteps<number>();
    const read = new BehaviorSubject(5);
    const shown = collectStates(shown$(7, read));

    step([{ key: 7, read: 5, by: 1 }]);
    read.next(8);

    expect(shown).toEqual([5, 6, 8]);
  });

  it('should step from the count shown', async () => {
    const { step, shown$ } = createCountSteps<number>();

    step([{ key: 7, read: 5, by: 1 }]);
    step([{ key: 7, read: 5, by: 1 }]);

    expect(await firstValueFrom(shown$(7, of(5)))).toBe(7);
  });

  it('should never step a count below 0', async () => {
    const { step, shown$ } = createCountSteps<number>();

    step([{ key: 7, read: 0, by: -1 }]);
    const afterFirst = await firstValueFrom(shown$(7, of(0)));
    step([{ key: 7, read: 0, by: 1 }]);

    expect(afterFirst).toBe(0);
    expect(await firstValueFrom(shown$(7, of(0)))).toBe(1);
  });

  it('should step every count of a list, and undo them, in one emission each', () => {
    const { step, shownOf$ } = createCountSteps<string>();
    const shown = collectStates(
      shownOf$.pipe(map((shownOf) => [shownOf('like', 5), shownOf('love', 2)])),
    );

    const undo = step([
      { key: 'like', read: 5, by: -1 },
      { key: 'love', read: 2, by: 1 },
    ]);
    undo();

    expect(shown).toEqual([
      [5, 2],
      [4, 3],
      [5, 2],
    ]);
  });

  it('should put back the step it replaced on an undo', async () => {
    const { step, shown$ } = createCountSteps<number>();
    step([{ key: 7, read: 5, by: 1 }]);

    const undo = step([{ key: 7, read: 5, by: -1 }]);
    undo();

    expect(await firstValueFrom(shown$(7, of(5)))).toBe(6);
  });

  it('should leave a count that a later step replaced on an undo', async () => {
    const { step, shown$ } = createCountSteps<string>();
    const undo = step([
      { key: 'like', read: 5, by: -1 },
      { key: 'love', read: 2, by: 1 },
    ]);
    step([{ key: 'love', read: 2, by: 1 }]);

    undo();

    expect(await firstValueFrom(shown$('like', of(5)))).toBe(5);
    expect(await firstValueFrom(shown$('love', of(2)))).toBe(4);
  });

  it('should show the read counts again after a reset, an undo of an earlier step included', async () => {
    const { step, shown$, reset } = createCountSteps<number>();
    step([{ key: 7, read: 5, by: 1 }]);
    const undo = step([{ key: 7, read: 5, by: 1 }]);

    reset();
    const afterReset = await firstValueFrom(shown$(7, of(5)));
    undo();

    expect(afterReset).toBe(5);
    expect(await firstValueFrom(shown$(7, of(5)))).toBe(5);
  });

  it('should keep the steps of two instances apart', async () => {
    const first = createCountSteps<number>();
    const second = createCountSteps<number>();

    first.step([{ key: 7, read: 5, by: 1 }]);

    expect(await firstValueFrom(second.shown$(7, of(5)))).toBe(5);
  });
});
