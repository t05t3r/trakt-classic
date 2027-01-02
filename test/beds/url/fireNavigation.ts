import type { RouteId } from '$app/types';
import {
  fireHook,
  type NavigationHook,
} from '#test/beds/url/_internal/fireHook.ts';
import { navigationTargetOf } from '#test/beds/url/_internal/navigationTargetOf.ts';
import { urlAt } from '#test/beds/url/urlAt.ts';
import type { NavigationTarget } from '$app/navigation';

type FiredType = 'goto' | 'link' | 'popstate';

type FiredNavigation = {
  type?: FiredType;
  from?: string;
  to?: string;
  // How far Back or Forward goes.
  delta?: number;
  // The scroll saved with the entry a history step goes to.
  scroll?: NavigationTarget['scroll'];
  // The route a path is on, for code that reads it.
  routeOf?: (url: URL) => RouteId;
};

const toNavigation = (type: FiredType, delta: number) => {
  if (type === 'goto') return { type } as const;
  if (type === 'link') {
    return { type, event: new PointerEvent('click') } as const;
  }
  return { type, delta, event: new PopStateEvent('popstate') } as const;
};

const toTarget = (
  path: string | undefined,
  routeOf: FiredNavigation['routeOf'],
): NavigationTarget | null => {
  if (path === undefined) return null;

  const url = urlAt(path);
  return navigationTargetOf(url, routeOf?.(url));
};

// Returns whether a callback cancelled the navigation.
export function fireNavigation(
  hook: NavigationHook,
  {
    type = 'goto',
    from,
    to,
    delta = -1,
    scroll = null,
    routeOf,
  }: FiredNavigation = {},
): boolean {
  // Each type fits every hook; only beforeNavigate's callback reads cancel.
  return fireHook(hook, (callback, ending) => {
    const target = toTarget(to, routeOf);
    const onUpdated = callback({
      ...toNavigation(type, delta),
      ...ending,
      from: toTarget(from, routeOf),
      to: target && { ...target, scroll },
      willUnload: false,
      shallow: false,
    });
    // SvelteKit runs what an onNavigate callback returns once the page has updated.
    if (typeof onUpdated === 'function') onUpdated();
  });
}
