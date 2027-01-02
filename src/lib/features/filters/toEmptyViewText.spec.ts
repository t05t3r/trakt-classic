import { describe, expect, it } from 'vitest';
import { toEmptyViewText } from './toEmptyViewText.ts';

const OWN = 'This list is empty.';
const VIEW = 'Nothing matches these filters.';
const PAGE = 'Nothing on this page matches these filters.';

describe('toEmptyViewText', () => {
  it.each([
    { name: 'no reading yet', reading: undefined, text: OWN },
    {
      name: 'a view no Hide emptied',
      reading: { isEmptiedByHide: false },
      text: OWN,
    },
    {
      name: 'a page of several that no Hide emptied',
      reading: { isEmptiedByHide: false, pages: { total: 3 } },
      text: OWN,
    },
    {
      name: 'an emptied view with no pages',
      reading: { isEmptiedByHide: true },
      text: VIEW,
    },
    {
      name: 'an emptied page while the total is not known',
      reading: { isEmptiedByHide: true, pages: { total: undefined } },
      text: VIEW,
    },
    {
      name: 'an emptied page that is the only one',
      reading: { isEmptiedByHide: true, pages: { total: 1 } },
      text: VIEW,
    },
    {
      name: 'an emptied page of several',
      reading: { isEmptiedByHide: true, pages: { total: 2 } },
      text: PAGE,
    },
  ])('should say "$text" for $name', ({ reading, text }) => {
    expect(toEmptyViewText({ reading, own: OWN })).toBe(text);
  });
});
