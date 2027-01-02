import { goto } from '$app/navigation';
import { page } from '$app/state';
import { pageState } from '#test/mocks/pageState.svelte.ts';
import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { createStateWriter } from '#test/beds/svelte/createStateWriter.svelte.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import { createStepReveal } from './createStepReveal.svelte.ts';

const ENDS: ReadonlyArray<number> = [14, 28, 35];

// The step lands once its navigation has.
async function step(press: () => void | Promise<void>) {
  await press();
  flushSync();
}

// `counts` holds each count the reveal gave; `change` moves it to the second ends.
// Each call is a new reveal, on the history entry the test stands on.
async function renderReveal(first = ENDS, second = first) {
  const writer = createStateWriter();
  const { reveal, count } = await renderStore(() => {
    const reveal = createStepReveal(() => writer.writes === 0 ? first : second);
    return { reveal, count: fromRune(() => reveal.count) };
  });

  return {
    counts: collectDistinctStates(count),
    foot: () => {
      const { showLess, showMore } = reveal.foot;
      return { showLess, showMore };
    },
    more: () => step(reveal.foot.onmore),
    less: () => step(reveal.foot.onless),
    change: () => flushSync(writer.write),
  };
}

describe('createStepReveal', () => {
  it('should open on the first step with more alone', async () => {
    const { counts, foot } = await renderReveal();

    expect(counts).toEqual([14]);
    expect(foot()).toEqual({ showLess: false, showMore: true });
  });

  it('should add a step with more and take the last one back with less', async () => {
    const { counts, foot, more, less } = await renderReveal();

    await more();
    expect(foot()).toEqual({ showLess: true, showMore: true });
    await more();
    expect(foot()).toEqual({ showLess: true, showMore: false });
    await less();
    await less();

    expect(counts).toEqual([14, 28, 35, 28, 14]);
    expect(foot()).toEqual({ showLess: false, showMore: true });
  });

  it.each([
    { ends: [], count: 0 },
    { ends: [5], count: 5 },
  ])('should show no foot for the steps $ends', async ({ ends, count }) => {
    const { counts, foot } = await renderReveal(ends);

    expect(counts).toEqual([count]);
    expect(foot()).toEqual({ showLess: false, showMore: false });
  });

  it('should keep the open step when the steps end elsewhere', async () => {
    const { counts, more, change } = await renderReveal(
      ENDS,
      [18, 36, 54],
    );

    await more();
    change();

    expect(counts).toEqual([14, 28, 36]);
  });

  it('should take back the last step shown when fewer steps are left than were open', async () => {
    const { counts, foot, more, less, change } = await renderReveal(
      ENDS,
      [20, 35],
    );

    await more();
    await more();
    change();
    expect(foot()).toEqual({ showLess: true, showMore: false });
    await less();

    expect(counts).toEqual([14, 28, 35, 20]);
  });

  it('should open where the last reveal on the history entry stood', async () => {
    const { more } = await renderReveal();
    await more();

    const { counts, foot } = await renderReveal();

    expect(counts).toEqual([28]);
    expect(foot()).toEqual({ showLess: true, showMore: true });
  });

  it('should open the next step once a navigation under way has ended', async () => {
    const { counts, more } = await renderReveal();
    const navigation = startNavigation();

    const pressed = more();
    await waitNegativeClaim();
    expect(goto).not.toHaveBeenCalled();
    navigation.cancel();
    await pressed;

    expect(counts).toEqual([14, 28]);
  });

  it('should leave the state of a page a link has landed on meanwhile', async () => {
    openAt('/people/tom-hanks');
    const { more } = await renderReveal();

    const pressed = more();
    openAt('/movies/heretic-2024');
    await pressed;

    expect(page.state).toEqual({});
  });

  it("should keep the history entry's other state", async () => {
    // Another state, which the type does not name: it has none but the step.
    const state = { stepReveal: { step: 1 }, other: 'kept' };
    pageState.current = state;
    const { more } = await renderReveal();

    await more();

    expect(page.state).toMatchObject({ ...state, stepReveal: { step: 2 } });
  });
});
