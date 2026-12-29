import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { describe, expect, it } from 'vitest';
import { toCreditOrigin } from './toCreditOrigin.ts';

describe('toCreditOrigin', () => {
  it.each(
    [
      { kind: 'cast', value: 'guest-stars', department: 'acting' },
      { kind: 'crew', value: 'costume-make-up', department: 'costume-make-up' },
    ] as const,
  )(
    "should send a $kind group's people to $department, from the title",
    ({ kind, value, department }) => {
      const group = { kind, value, label: '', members: [] };

      expect(toCreditOrigin({ origin: SILO, group }))
        .toEqual({ ...SILO, department });
    },
  );
});
