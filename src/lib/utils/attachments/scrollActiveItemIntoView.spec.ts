import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { mountElement } from '#test/beds/dom/mountElement.ts';
import { stubRowLayout } from '#test/beds/layout/stubRowLayout.ts';
import { nextFrame } from '#test/beds/promise/nextFrame.ts';
import { attachTo } from '#test/beds/svelte/attachTo.svelte.ts';
import { flushSync } from 'svelte';
import { fromStore, writable } from 'svelte/store';
import { describe, expect, it } from 'vitest';
import { scrollActiveItemIntoView } from './scrollActiveItemIntoView.svelte.ts';

const setMotion = fakeLayouts({
  reduced: WELL_KNOWN_MEDIA_QUERY.reducedMotion,
  full: null,
});

// Ten items of 40 in a strip 100 wide, so the eighth starts out of view.
function renderStrip() {
  const scrollTo = stubRowLayout({ itemWidth: 40, viewWidth: 100 });
  const strip = mountElement('div');
  const items = Array.from({ length: 10 }, () => mountElement('div', strip));

  return { scrollTo, strip, eighth: assertDefined(items.at(7)) };
}

function attach(element: HTMLElement, active: boolean) {
  // A new object each time, as a page's update gives its items anew.
  const item = writable({ active });
  const rune = fromStore(item);
  attachTo(element, scrollActiveItemIntoView(() => rune.current.active));

  return {
    update(next: boolean) {
      item.set({ active: next });
      flushSync();
    },
  };
}

describe('attachment: scrollActiveItemIntoView', () => {
  it('should scroll the strip to the current item on the next frame', async () => {
    const { scrollTo, strip, eighth } = renderStrip();

    attach(eighth, true);
    await nextFrame();

    expect(scrollTo.mock.contexts).toEqual([strip]);
  });

  it('should not scroll the strip to an item that stopped being current before the frame', async () => {
    const { scrollTo, eighth } = renderStrip();

    const item = attach(eighth, true);
    item.update(false);
    await nextFrame();

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('should keep a scroll by hand when an update repeats the value', async () => {
    const { scrollTo, strip, eighth } = renderStrip();
    const item = attach(eighth, true);
    await nextFrame();
    strip.scrollLeft = 0;
    scrollTo.mockClear();

    item.update(true);
    await nextFrame();

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it.each(
    [
      ['smoothly', 'full', 'smooth'],
      ['instantly', 'reduced', 'instant'],
    ] as const,
  )(
    'should scroll the strip %s to an item that becomes current under %s motion',
    async (_, motion, behavior) => {
      setMotion(motion);
      const { scrollTo, eighth } = renderStrip();

      const item = attach(eighth, false);
      item.update(true);
      await nextFrame();

      expect(scrollTo.mock.calls).toEqual([[{ left: 272, behavior }]]);
    },
  );

  it('should scroll the strip instantly once motion becomes reduced', async () => {
    setMotion('full');
    const { scrollTo, eighth } = renderStrip();

    const item = attach(eighth, false);
    setMotion('reduced');
    item.update(true);
    await nextFrame();

    expect(scrollTo.mock.calls).toEqual([
      [{ left: 272, behavior: 'instant' }],
    ]);
  });
});
