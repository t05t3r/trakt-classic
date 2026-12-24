import { describe, expect, it } from 'vitest';
import { valuesKey } from './valuesKey.ts';

describe('valuesKey', () => {
  it('should key values by their JSON', () => {
    expect(valuesKey({ page: 2, sort: 'added' })).toBe(
      '{"page":2,"sort":"added"}',
    );
  });

  it('should key undefined values with an empty string', () => {
    expect(valuesKey(undefined)).toBe('');
  });
});
