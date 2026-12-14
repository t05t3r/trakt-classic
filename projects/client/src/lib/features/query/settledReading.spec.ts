import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { settledReading } from './settledReading.ts';

type Reading = Readonly<{ status: SectionStatus<ReadonlyArray<string>> }>;

const READY: Reading = { status: READY_STATUS };
const EMPTY: Reading = { status: EMPTY_STATUS };
const FAILED: Reading = { status: FAILED_STATUS };
const LOADING: Reading = { status: LOADING_STATUS };

describe('settledReading', () => {
  it.each([
    { name: 'ready', reading: READY },
    { name: 'empty', reading: EMPTY },
    { name: 'failed', reading: FAILED },
  ])('should give the reading once it is $name', ({ reading }) => {
    expect(settledReading(reading)).toBe(reading);
  });

  it('should give no reading while it loads', () => {
    expect(settledReading(LOADING)).toBeUndefined();
  });

  it('should give no reading for none', () => {
    expect(settledReading<Reading>(undefined)).toBeUndefined();
  });
});
