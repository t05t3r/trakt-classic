import type { ProgressListFilter } from '$lib/features/lists/ProgressListFilter.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { toProgressList } from './toProgressList.ts';

const listParamOf = (list: ProgressListFilter) =>
  urlAt(UrlBuilder.progress({ list })).searchParams.get('list') ?? '';

describe('util: toProgressList', () => {
  it.each<ProgressListFilter>([
    'watchlist',
    'favorites',
    { kind: 'personal', user: 'harry_du_bois', slug: '5678' },
    { kind: 'official', id: 2345 },
  ])('should read the param UrlBuilder.progress wrote for %o', (list) => {
    expect(toProgressList(listParamOf(list))).toEqual(list);
  });

  it.each([
    '',
    'me',
    'me/history',
    'someone/watchlist',
    'harry_du_bois',
    'harry_du_bois/',
    'harry_du_bois/0',
    'harry_du_bois/56a',
    'Harry/5678',
    'harry_du_bois/5678/items',
    '/5678',
    '0',
    '-1',
    '2345a',
    '99999999999999999999',
    'toString',
  ])('should read %o as no list', (text) => {
    expect(toProgressList(text)).toBeNull();
  });
});
