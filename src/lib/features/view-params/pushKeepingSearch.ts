import { goto } from '$app/navigation';
import { page, type ReadonlyURL } from '$app/state';
import { queueNavigation } from '#lib/utils/navigation/queueNavigation.svelte.ts';
import { toHrefKeepingSearch } from '#lib/utils/url/toHrefKeepingSearch.ts';
import { USER_SEGMENT } from '#lib/utils/url/USER_SEGMENT.ts';
import type { SearchParamWrite } from '#lib/utils/url/withSearchParams.ts';

type Path = `/${string}`;

// A function reads the path inside the queued step, from the state the steps before it left.
type PushPath = Path | (() => Promise<Path | undefined>);

// `/users/me` lands on the user's slug.
const toAddress = ({ pathname, search }: ReadonlyURL) =>
  `${pathname.replace(USER_SEGMENT, '/users')}${search}`;

export function pushKeepingSearch(
  path: PushPath,
  write: SearchParamWrite = {},
): Promise<void> {
  const { id } = page.route;

  return queueNavigation(async () => {
    // A late push would pull the user back to the route they left.
    if (page.route.id !== id) return;

    const target = typeof path === 'string' ? path : await path();
    if (target === undefined) return;

    const href = toHrefKeepingSearch({
      url: page.url,
      path: target,
      params: { ...write, page: null },
    });
    await goto(href, { reset: false });
    // A link or Back pressed meanwhile lands elsewhere and sets its own scroll.
    const pushed = new URL(href, page.url.href);
    if (toAddress(page.url) === toAddress(pushed)) window.scrollTo(0, 0);
  });
}
