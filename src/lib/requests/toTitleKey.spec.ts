import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toTitleKey } from './toTitleKey.ts';

describe('toTitleKey', () => {
  it.each([MovieHereticMappedMock, ShowSiloMappedMock])(
    "should give the key of the $type's entry, $key",
    ({ type, id, key }) => {
      expect(toTitleKey({ type, id })).toBe(key);
      expect(toTitleKey({ type, id: String(id) })).toBe(key);
    },
  );
});
