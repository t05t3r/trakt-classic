import { describe, expect, it } from 'vitest';
import { getGlobalFilterDependencies } from './getGlobalFilterDependencies.ts';

describe('getGlobalFilterDependencies', () => {
  it('should return no dependencies without params', () => {
    expect(getGlobalFilterDependencies(null)).toEqual([]);
    expect(getGlobalFilterDependencies(undefined)).toEqual([]);
  });

  it('should list each set filter as key=value in param order', () => {
    expect(
      getGlobalFilterDependencies({
        years: '1990-1999',
        genres: 'action,drama',
        ignore_watched: true,
        runtimes: 90,
      }),
    ).toEqual(['years=1990-1999', 'genres=action,drama', 'ignore_watched=true', 'runtimes=90']);
  });

  it('should skip params that are not filters', () => {
    expect(
      getGlobalFilterDependencies({
        page: 2,
        limit: 10,
        genres: 'action',
      }),
    ).toEqual(['genres=action']);
  });

  it('should skip filters without a value', () => {
    expect(
      getGlobalFilterDependencies({
        genres: '',
        ignore_watched: false,
        runtimes: 0,
        years: '2000-2009',
      }),
    ).toEqual(['years=2000-2009']);
  });
});
