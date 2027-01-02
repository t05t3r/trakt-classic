import { mountElement } from '#test/beds/dom/mountElement.ts';
import { placeElement } from '#test/beds/menus/placeElement.ts';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { toShownAnchor } from './toShownAnchor.ts';

// A card from 100 to 150, in a list in a row that ends inside it.
function mountCard({ overflowX }: { overflowX: string }) {
  const row = mountElement('div');
  const card = mountElement('a', mountElement('ul', row));
  row.style.overflowX = overflowX;
  placeElement(row, { left: 0, width: 112 });
  placeElement(card, { left: 100, width: 50 });

  return { row, card };
}

const shownOf = (anchor: ReturnType<typeof toShownAnchor>) => {
  const { left, width } = anchor.getBoundingClientRect();
  return { left, width };
};

describe('util: toShownAnchor', () => {
  it.each(['auto', 'hidden', 'clip'])(
    'should cut the box to an ancestor whose overflow is %s',
    (overflowX) => {
      const { card } = mountCard({ overflowX });

      expect(shownOf(toShownAnchor(card))).toEqual({ left: 100, width: 12 });
    },
  );

  it('should keep the whole box in an ancestor that shows what leaves it', () => {
    const { card } = mountCard({ overflowX: 'visible' });
    const anchor = toShownAnchor(card);

    expect(anchor).toBe(card);
    expect(shownOf(anchor)).toEqual({ left: 100, width: 50 });
  });

  it.each([document.body, document.documentElement])(
    'should not cut the box to the $localName of the page',
    (page) => {
      const { card } = mountCard({ overflowX: 'visible' });
      page.style.overflowX = 'hidden';
      placeElement(page, { left: 0, width: 112 });
      onTestFinished(() => {
        page.removeAttribute('style');
        vi.restoreAllMocks();
      });

      expect(shownOf(toShownAnchor(card))).toEqual({ left: 100, width: 50 });
    },
  );

  it('should follow the element as its row scrolls', () => {
    const { card } = mountCard({ overflowX: 'auto' });
    const anchor = toShownAnchor(card);
    expect(anchor).toHaveProperty('contextElement', card);

    placeElement(card, { left: 80, width: 50 });

    expect(shownOf(anchor)).toEqual({ left: 80, width: 32 });
  });
});
