import { SIGNED_IN_ALIAS } from '$lib/utils/url/SIGNED_IN_ALIAS.ts';
import { USER_SEGMENT } from '$lib/utils/url/USER_SEGMENT.ts';
import type { NavItem } from './topNavItems.ts';

type SelectedNavItemParams<K extends string> = {
  pathname: string;
  hasError: boolean;
  items: ReadonlyArray<NavItem<K>>;
  slug?: string;
};

const isInFamily = (pathname: string, match: string) =>
  pathname === match || pathname.startsWith(`${match}/`);

// `me` redirects to the signed-in user's slug, so only that slug's pages are theirs;
// the pathname is percent-encoded, the settings' slug is not.
const asSignedInUser = (pathname: string, slug: string | undefined) => {
  if (!slug) return pathname;
  if (!isInFamily(pathname, `/users/${encodeURIComponent(slug)}`)) {
    return pathname;
  }

  return pathname.replace(USER_SEGMENT, `/users/${SIGNED_IN_ALIAS}`);
};

// An error render keeps the requested URL, so a 404 under a family must not
// select that family's link.
export function selectedNavItem<K extends string>(
  { pathname, hasError, items, slug }: SelectedNavItemParams<K>,
): K | undefined {
  if (hasError) return undefined;

  const path = asSignedInUser(pathname, slug);

  return items.find((item) =>
    [item.match].flat().some((match) => isInFamily(path, match))
  )?.key;
}
