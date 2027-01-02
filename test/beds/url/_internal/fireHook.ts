import type {
  afterNavigate,
  beforeNavigate,
  onNavigate,
} from '$app/navigation';
import { vi } from 'vitest';

export type NavigationHook =
  | typeof beforeNavigate
  | typeof onNavigate
  | typeof afterNavigate;

type Ending = { complete: Promise<void>; cancel: () => void };

// The mock keeps no registry, so a component unmounted since its call still hears it.
// Returns whether a callback cancelled the navigation.
export function fireHook<Hook extends NavigationHook>(
  hook: Hook,
  call: (callback: Parameters<Hook>[0], ending: Ending) => void,
): boolean {
  const callbacks = vi.mocked(hook).mock.calls.map(([callback]) => callback);
  if (callbacks.length === 0) {
    throw new Error('No navigation callback is registered');
  }
  const cancel = vi.fn();

  callbacks.forEach((callback) =>
    call(callback, { complete: Promise.resolve(), cancel })
  );

  return cancel.mock.calls.length > 0;
}
