import { describe, expect, it } from 'vitest';
import { ssr } from './+page.ts';

describe('page: requests', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });
});
