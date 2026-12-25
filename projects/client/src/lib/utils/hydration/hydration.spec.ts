import { emulateHydrated } from '$test/beds/hydration/emulateHydrated.ts';
import { describe, expect, it } from 'vitest';
import { isHydrated } from './hydration.ts';

describe('util: hydration', () => {
  it('should read as not hydrated until the app is', () => {
    expect(isHydrated()).toBe(false);
  });

  it('should read as hydrated once the app is', () => {
    emulateHydrated();

    expect(isHydrated()).toBe(true);
  });
});
