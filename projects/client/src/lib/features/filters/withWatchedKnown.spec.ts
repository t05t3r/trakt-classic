import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { withWatchedKnown } from './withWatchedKnown.ts';

const READY: SectionStatus<ReadonlyArray<string>> = {
  kind: 'ready',
  data: ['Beta', 'Gamma'],
};
const KNOWN = { kind: 'ready', data: new Set(['Beta']) } as const;

describe('withWatchedKnown', () => {
  it.each(['fade', 'hide'] as const)(
    'should read loading under %s while the watched data loads',
    (filter) => {
      expect(withWatchedKnown({ status: READY, filter, known: LOADING_STATUS }))
        .toBe(LOADING_STATUS);
    },
  );

  it.each(['fade', 'hide'] as const)(
    "should read the watched data's error, with its retry, under %s",
    (filter) => {
      expect(withWatchedKnown({ status: READY, filter, known: FAILED_STATUS }))
        .toBe(FAILED_STATUS);
    },
  );

  it('should read the status once the watched data is known', () => {
    expect(withWatchedKnown({ status: READY, filter: 'hide', known: KNOWN }))
      .toBe(READY);
  });

  it.each([LOADING_STATUS, FAILED_STATUS])(
    'should read the status without a filter, whatever the watched data reads',
    (known) => {
      expect(withWatchedKnown({ status: READY, filter: null, known }))
        .toBe(READY);
    },
  );

  it('should keep a never-empty status never empty', () => {
    const read = (status: NeverEmptyStatus<ReadonlyArray<string>>) =>
      withWatchedKnown({ status, filter: 'hide', known: KNOWN });

    expectTypeOf(read).returns.toEqualTypeOf<
      NeverEmptyStatus<ReadonlyArray<string>>
    >();
  });
});
