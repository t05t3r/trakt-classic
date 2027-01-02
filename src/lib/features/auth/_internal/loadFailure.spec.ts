import { fetchError } from '$test/beds/query/fetchError.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { from } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { loadFailure, type LoadResult } from './loadFailure.ts';

const RATE_LIMITED = fetchError(429);
const NOT_FOUND = fetchError(404);
const SERVER_ERROR = fetchError(500);
const UNAUTHORIZED = fetchError(401);
const OFFLINE = new Error('offline');

const PENDING: LoadResult = {
  isPending: true,
  isLoadingError: false,
  error: null,
};
const LOADED: LoadResult = {
  isPending: false,
  isLoadingError: false,
  error: null,
};
const loadFailed = (error: Error): LoadResult => ({
  isPending: false,
  isLoadingError: true,
  error,
});
const refetchFailed = (error: Error): LoadResult => ({
  isPending: false,
  isLoadingError: false,
  error,
});

function failuresOf(results: ReadonlyArray<LoadResult>) {
  return collectStates(from(results).pipe(loadFailure()));
}

describe('loadFailure', () => {
  it('should emit no failure while the first load runs', () => {
    expect(failuresOf([PENDING])).toEqual([null]);
  });

  it('should emit the error of a load that failed', () => {
    expect(failuresOf([PENDING, loadFailed(RATE_LIMITED)]))
      .toEqual([null, RATE_LIMITED]);
  });

  it('should keep the failure while a refetch with no data runs', () => {
    expect(failuresOf([loadFailed(RATE_LIMITED), PENDING]))
      .toEqual([RATE_LIMITED]);
  });

  it('should emit the new error once a refetch fails again', () => {
    expect(
      failuresOf([loadFailed(RATE_LIMITED), PENDING, loadFailed(NOT_FOUND)]),
    ).toEqual([RATE_LIMITED, NOT_FOUND]);
  });

  it('should emit no failure once a refetch loads the user', () => {
    expect(failuresOf([loadFailed(RATE_LIMITED), PENDING, LOADED]))
      .toEqual([RATE_LIMITED, null]);
  });

  it.each([
    { failure: '429', error: RATE_LIMITED },
    { failure: '500', error: SERVER_ERROR },
    { failure: 'a network error', error: OFFLINE },
  ])(
    'should emit no failure when a refetch fails with $failure and the user loaded',
    ({ error }) => {
      expect(failuresOf([LOADED, refetchFailed(error)])).toEqual([null]);
    },
  );

  it('should emit the error of a refetch that fails with 401 and the user loaded', () => {
    expect(failuresOf([LOADED, refetchFailed(UNAUTHORIZED)]))
      .toEqual([null, UNAUTHORIZED]);
  });

  it('should emit the new 401 once a refetch with the user loaded fails again', () => {
    const again = fetchError(401);

    expect(
      failuresOf([LOADED, refetchFailed(UNAUTHORIZED), refetchFailed(again)]),
    ).toEqual([null, UNAUTHORIZED, again]);
  });

  it.each([
    { failure: '500', error: SERVER_ERROR },
    { failure: '429', error: RATE_LIMITED },
    { failure: 'a network error', error: OFFLINE },
  ])(
    'should emit the new error once a refetch after a 401 fails with $failure',
    ({ error }) => {
      expect(
        failuresOf([LOADED, refetchFailed(UNAUTHORIZED), refetchFailed(error)]),
      ).toEqual([null, UNAUTHORIZED, error]);
    },
  );

  it('should emit no failure once a refetch after a 401 loads the user', () => {
    expect(failuresOf([LOADED, refetchFailed(UNAUTHORIZED), LOADED]))
      .toEqual([null, UNAUTHORIZED, null]);
  });

  it('should not re-send a failure the read reports again', () => {
    const failed = loadFailed(RATE_LIMITED);

    expect(failuresOf([failed, { ...failed }])).toEqual([RATE_LIMITED]);
  });
});
