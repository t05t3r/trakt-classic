import { SearchTypeSchema } from '$lib/requests/models/SearchType.ts';
import { ApiListsTypeSchema } from '$lib/requests/models/TitleListsType.ts';
import { describe, expect, it } from 'vitest';
import { toResultsValues } from './toResultsValues.ts';

const URL_STATE = {
  type: 'media',
  query: 'silo',
  listsType: 'all',
  page: 3,
} as const;

describe('util: toResultsValues', () => {
  it.each(['media', 'shows', 'movies'] as const)(
    'should search media for the type %s',
    (type) => {
      expect(toResultsValues({ ...URL_STATE, type })).toEqual({
        kind: 'media',
        type,
        term: 'silo',
        page: 3,
      });
    },
  );

  it.each(['people', 'lists'] as const)(
    'should search %s, whatever the lists type',
    (type) => {
      expect(toResultsValues({ ...URL_STATE, type, listsType: 'official' }))
        .toEqual({ kind: type, term: 'silo', page: 3 });
    },
  );

  it.each(ApiListsTypeSchema.options)(
    'should read the popular lists of the type %s without a term',
    (listsType) => {
      expect(
        toResultsValues({ ...URL_STATE, type: 'lists', query: '', listsType }),
      ).toEqual({ kind: 'lists', popular: listsType, page: 3 });
    },
  );

  it.each(SearchTypeSchema.exclude(['lists']).options)(
    'should read nothing for the type %s without a term',
    (type) => {
      expect(toResultsValues({ ...URL_STATE, type, query: '' }))
        .toBeUndefined();
    },
  );

  it.each(SearchTypeSchema.options)(
    'should read nothing for the type %s on a one-character term',
    (type) => {
      expect(toResultsValues({ ...URL_STATE, type, query: 's' }))
        .toBeUndefined();
    },
  );
});
