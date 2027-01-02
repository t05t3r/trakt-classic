import { mountElement } from '#test/beds/dom/mountElement.ts';
import { stubCutLine, stubOverflow } from '#test/beds/layout/stubOverflow.ts';
import { attachTo } from '#test/beds/svelte/attachTo.svelte.ts';
import { describe, expect, it } from 'vitest';
import { cutTextHint } from './cutTextHint.ts';
import { readHint } from './hint.svelte.ts';

const TITLE = 'The Marvelous Mrs. Maisel';
const TOOLTIP = { content: TITLE, isPassThrough: true, isOwnText: true };

function hinted(params?: Parameters<typeof cutTextHint>[0]) {
  const element = mountElement('p');
  element.textContent = ` ${TITLE} `;
  attachTo(element, cutTextHint(params));

  return element;
}

describe('util: cutTextHint', () => {
  describe('on one line', () => {
    it('should give the whole text while the line is cut, as it is resized', () => {
      const title = hinted();

      stubCutLine({ clientWidth: 600 });
      expect(readHint(title)).toBeUndefined();
      stubCutLine({ clientWidth: 599 });
      expect(readHint(title)).toEqual(TOOLTIP);
      stubCutLine({ clientWidth: 600 });
      expect(readHint(title)).toBeUndefined();
    });

    it('should give none for letters taller than the line', () => {
      const title = hinted();

      stubOverflow();

      expect(readHint(title)).toBeUndefined();
    });
  });

  describe('on clamped lines', () => {
    it('should give the whole text while a line is hidden, as the lines are resized', () => {
      const role = hinted({ isClamped: true });

      stubOverflow({ clientHeight: 600 });
      expect(readHint(role)).toBeUndefined();
      stubOverflow({ clientHeight: 300 });
      expect(readHint(role)).toEqual(TOOLTIP);
      stubOverflow({ clientHeight: 600 });
      expect(readHint(role)).toBeUndefined();
    });
  });
});
