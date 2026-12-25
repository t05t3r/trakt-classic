import type { afterNavigate, beforeNavigate } from '$app/navigation';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { urlAt } from '$test/beds/url/urlAt.ts';
import type { NavigationTarget } from '@sveltejs/kit';
import { vi } from 'vitest';

type NavigationHook = typeof beforeNavigate | typeof afterNavigate;

type FiredType = 'goto' | 'link' | 'popstate';

type FiredNavigation = {
  type?: FiredType;
  from?: string;
  to?: string;
};

const toNavigation = (type: FiredType) => {
  if (type === 'goto') return { type } as const;
  if (type === 'link') {
    return { type, event: new PointerEvent('click') } as const;
  }
  return { type, delta: -1, event: new PopStateEvent('popstate') } as const;
};

const toTarget = (path: string | undefined): NavigationTarget | null =>
  path === undefined
    ? null
    : { params: null, route: { id: null }, url: urlAt(path), scroll: null };

// The mock keeps no registry, so a component unmounted since its call still hears it.
export function fireNavigation(
  hook: NavigationHook,
  { type = 'goto', from, to }: FiredNavigation = {},
): void {
  const callbacks = vi.mocked(hook).mock.calls.map(([callback]) => callback);
  if (callbacks.length === 0) {
    throw new Error('No navigation callback is registered');
  }

  // Each type fits either hook; only beforeNavigate's callback reads cancel.
  callbacks.forEach((callback) =>
    callback({
      ...toNavigation(type),
      from: toTarget(from),
      to: toTarget(to),
      willUnload: false,
      complete: Promise.resolve(),
      cancel: NOOP_FN,
    })
  );
}
