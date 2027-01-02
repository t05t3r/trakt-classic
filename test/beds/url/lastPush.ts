import { goto } from '$app/navigation';
import { expect, vi } from 'vitest';

// A string and only reset, since a replace passes a URL and also replace.
export function lastPush() {
  expect(goto).toHaveBeenLastCalledWith(expect.any(String), {
    reset: false,
  });
  return String(vi.mocked(goto).mock.lastCall?.at(0));
}
