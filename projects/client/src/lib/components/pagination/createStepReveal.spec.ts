import { replaceState } from '$app/navigation';
import { page } from '$app/state';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { createStateWriter } from '$test/beds/svelte/createStateWriter.svelte.ts';
import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import { createStepReveal } from './createStepReveal.svelte.ts';

type Steps = { ends: ReadonlyArray<number>; resetOn: string };

const OPENED: Steps = { ends: [14, 28, 35], resetOn: 'cast' };

// `counts` holds each count the reveal gave; `change` moves it to the second steps.
// Each call is a new reveal, on the history entry the test stands on.
async function renderReveal(first: Steps = OPENED, second: Steps = first) {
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
    more: () => flushSync(() => reveal.foot.onmore()),
    less: () => flushSync(() => reveal.foot.onless()),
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

    more();
    expect(foot()).toEqual({ showLess: true, showMore: true });
    more();
    expect(foot()).toEqual({ showLess: true, showMore: false });
    less();
    less();

    expect(counts).toEqual([14, 28, 35, 28, 14]);
    expect(foot()).toEqual({ showLess: false, showMore: true });
  });

  it.each([
    { ends: [], count: 0 },
    { ends: [5], count: 5 },
  ])('should show no foot for the steps $ends', async ({ ends, count }) => {
    const { counts, foot } = await renderReveal({ ends, resetOn: 'cast' });

    expect(counts).toEqual([count]);
    expect(foot()).toEqual({ showLess: false, showMore: false });
  });

  it('should keep the open step when the steps end elsewhere', async () => {
    const { counts, more, change } = await renderReveal(OPENED, {
      ends: [18, 36, 54],
      resetOn: 'cast',
    });

    more();
    change();

    expect(counts).toEqual([14, 28, 36]);
  });

  it('should take back the last step shown when fewer steps are left than were open', async () => {
    const { counts, foot, more, less, change } = await renderReveal(OPENED, {
      ends: [20, 35],
      resetOn: 'cast',
    });

    more();
    more();
    change();
    expect(foot()).toEqual({ showLess: true, showMore: false });
    less();

    expect(counts).toEqual([14, 28, 35, 20]);
  });

  it('should go back to the first step when what it resets on changes', async () => {
    const { counts, foot, more, change } = await renderReveal(OPENED, {
      ...OPENED,
      resetOn: 'guest-stars',
    });

    more();
    change();

    expect(counts).toEqual([14, 28, 14]);
    expect(foot()).toEqual({ showLess: false, showMore: true });
  });

  it('should open where the last reveal on the history entry stood', async () => {
    const { more } = await renderReveal();
    more();

    const { counts, foot } = await renderReveal();

    expect(counts).toEqual([28]);
    expect(foot()).toEqual({ showLess: true, showMore: true });
  });

  it("should keep the history entry's other state", async () => {
    replaceState('', { preservedFilters: { hide: 'watched' } });
    const { more } = await renderReveal();

    more();

    expect(page.state).toMatchObject({ preservedFilters: { hide: 'watched' } });
  });
});
