import { toListLinks } from '$lib/features/lists/toListLinks.ts';
import { fetchPageQuery } from '$lib/features/query/fetchPageQuery.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { listSummaryQuery } from '$lib/requests/queries/lists/listSummaryQuery.ts';
import { toLocationKeepingSearch } from '$lib/utils/url/toLocationKeepingSearch.ts';
import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async (
  { parent, params, url, untrack, fetch },
) => {
  const { queryClient } = await parent();
  const list: ListRef = {
    kind: 'personal',
    user: params.user,
    slug: params.list,
  };

  const summary = await fetchPageQuery({
    queryClient,
    query: listSummaryQuery({ list, fetch }),
  });

  // A List reached by its id moves to its slug's page, so the address names it as its links do.
  const href = params.list === summary.slug
    ? undefined
    : toListLinks(summary)?.href;
  if (href) {
    redirect(
      307,
      toLocationKeepingSearch({ url, untrack, toPath: () => href }),
    );
  }

  return { list, summary };
};
