import type { afterNavigate, beforeNavigate } from '$app/navigation';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { vi } from 'vitest';

type NavigationHook = typeof beforeNavigate | typeof afterNavigate;

// The mock keeps no registry, so a component unmounted since its call still hears it.
export function fireNavigation(hook: NavigationHook): void {
  const callbacks = vi.mocked(hook).mock.calls.map(([callback]) => callback);
  if (callbacks.length === 0) {
    throw new Error('No navigation callback is registered');
  }

  // A 'goto' fits either hook; only beforeNavigate's callback reads cancel.
  callbacks.forEach((callback) =>
    callback({
      type: 'goto',
      from: null,
      to: null,
      willUnload: false,
      complete: Promise.resolve(),
      cancel: NOOP_FN,
    })
  );
}
