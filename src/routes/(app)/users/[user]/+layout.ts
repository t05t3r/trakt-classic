import { currentUserSettingsQuery } from '$lib/features/auth/queries/currentUserSettingsQuery.ts';
import { fetchPageQuery } from '$lib/features/query/fetchPageQuery.ts';
import { isTraktSlug } from '$lib/utils/url/isTraktSlug.ts';
import { SIGNED_IN_ALIAS } from '$lib/utils/url/SIGNED_IN_ALIAS.ts';
import { toLocationKeepingSearch } from '$lib/utils/url/toLocationKeepingSearch.ts';
import { USER_SEGMENT } from '$lib/utils/url/USER_SEGMENT.ts';
import { error, redirect } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';

// The settings read needs the browser's token, which the server never holds.
export const ssr = false;

export const load: LayoutLoad = async (
  { parent, params, url, untrack, fetch },
) => {
  const { queryClient } = await parent();
  const { slug } = await fetchPageQuery({
    queryClient,
    query: currentUserSettingsQuery({ fetch }),
  });

  if (params.user === slug) return;
  // Of another user's pages only a List loads, and only for a slug that is safe in an API path.
  const isForeignList = params.list != null &&
    params.user !== SIGNED_IN_ALIAS && isTraktSlug(params.user);
  if (isForeignList) return;
  if (params.user !== SIGNED_IN_ALIAS) error(404);

  const location = toLocationKeepingSearch({
    url,
    untrack,
    toPath: (pathname) => pathname.replace(USER_SEGMENT, `/users/${slug}`),
  });
  redirect(307, location);
};
