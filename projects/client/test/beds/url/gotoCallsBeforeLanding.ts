import { goto } from '$app/navigation';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { startNavigation } from '$test/beds/url/startNavigation.ts';
import { vi } from 'vitest';

// Runs `act` during a navigation in flight and resolves, once it settles, to the `goto` calls it made before the landing.
export async function gotoCallsBeforeLanding(act: () => Promise<unknown>) {
  const navigation = startNavigation();
  const acted = act();
  await waitNegativeClaim();
  const calls = vi.mocked(goto).mock.calls.length;
  navigation.land();
  await acted;

  return calls;
}
