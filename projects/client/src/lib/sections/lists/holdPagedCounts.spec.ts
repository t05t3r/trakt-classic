import { pageMetaOf } from '$test/beds/lists/pageMetaOf.ts';
import { describe, expect, it } from 'vitest';
import { holdPagedCounts } from './holdPagedCounts.ts';

const PAGE_1 = { page: 1, sort: 'added' };
const PAGE_1_BY_TITLE = { page: 1, sort: 'title' };
const PAGE_2 = { page: 2, sort: 'added' };
const PAGE_2_BY_TITLE = { page: 2, sort: 'title' };

const HELD = {
  values: PAGE_1,
  counts: { pages: { current: 1, total: 3 }, meta: pageMetaOf(1234) },
};

describe('holdPagedCounts', () => {
  it.each([
    { name: 'only the page changed', values: PAGE_2, current: 2 },
    { name: 'nothing changed', values: PAGE_1, current: 1 },
  ])(
    'should hold the total and the meta under the live page when $name',
    ({ values, current }) => {
      expect(holdPagedCounts({ held: HELD, live: undefined, values }))
        .toEqual({ pages: { current, total: 3 }, meta: pageMetaOf(1234) });
    },
  );

  it.each([
    {
      name: 'the page and another value changed',
      held: HELD,
      values: PAGE_2_BY_TITLE,
      current: 2,
    },
    {
      name: 'another value alone changed',
      held: HELD,
      values: PAGE_1_BY_TITLE,
      current: 1,
    },
    {
      name: 'nothing is held',
      held: undefined,
      values: PAGE_2_BY_TITLE,
      current: 2,
    },
  ])(
    'should leave the total and the meta unknown when $name',
    ({ held, values, current }) => {
      expect(holdPagedCounts({ held, live: undefined, values }))
        .toEqual({ pages: { current, total: undefined }, meta: undefined });
    },
  );

  it('should take the live page over the held counts', () => {
    const live = { pages: { current: 1, total: undefined } };

    expect(holdPagedCounts({ held: HELD, live, values: PAGE_2 }))
      .toEqual({ pages: { current: 1, total: 3 }, meta: pageMetaOf(1234) });
  });

  it('should take the live total and meta once the live counts know them', () => {
    const live = { pages: { current: 2, total: 5 }, meta: pageMetaOf(99) };

    expect(holdPagedCounts({ held: HELD, live, values: PAGE_2 })).toEqual(live);
  });
});
