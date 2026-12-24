import { mountElement } from '$test/beds/dom/mountElement.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { scrollIntoViewAfterTick } from './scrollIntoViewAfterTick.ts';

describe('util: scrollIntoViewAfterTick', () => {
  it('should bring the element to its nearest edge at once', async () => {
    const scroll = stubScrollIntoView();
    const element = mountElement('div');

    await scrollIntoViewAfterTick(element);

    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll.mock.contexts.at(0)).toBe(element);
    expect(scroll).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'instant',
    });
  });

  // A tick started first settles first, so it has settled by the scroll only when the scroll waits a tick too.
  it('should scroll only once a tick has applied the pending state', async () => {
    const ticked = vi.fn();
    const tickedAtScroll: Array<boolean> = [];
    stubScrollIntoView(() => tickedAtScroll.push(ticked.mock.calls.length > 0));
    void tick().then(ticked);

    await scrollIntoViewAfterTick(mountElement('div'));

    expect(tickedAtScroll).toEqual([true]);
  });

  it('should scroll nothing without an element', async () => {
    const scroll = stubScrollIntoView();

    await scrollIntoViewAfterTick(undefined);
    await waitNegativeClaim();

    expect(scroll).not.toHaveBeenCalled();
  });
});
