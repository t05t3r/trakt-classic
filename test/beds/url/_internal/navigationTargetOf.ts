import type { RouteId } from '$app/types';
import type { NavigationTarget } from '$app/navigation';

// `null` for a spec whose code reads no route.
export function navigationTargetOf(
  url: URL,
  routeId: RouteId | null = null,
): NavigationTarget {
  return { params: null, route: { id: routeId }, url, scroll: null };
}
