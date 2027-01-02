import { describe, expect, it } from 'vitest';
import { variables } from './env.ts';

describe('config: env', () => {
  describe.each(['ORIGIN', 'PUBLIC_TRAKT_CLIENT_ID'] as const)('%s', (name) => {
    const accepts = (value: string | undefined) =>
      variables[name].schema.safeParse(value).success;

    it('should accept a value', () => {
      expect(accepts('https://example.test')).toBe(true);
    });

    it.each([undefined, '', ' '])('should refuse %j', (value) => {
      expect(accepts(value)).toBe(false);
    });
  });
});
