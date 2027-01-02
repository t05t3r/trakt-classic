import { findOfficialRouteRedirect } from '$lib/features/lists/findOfficialRouteRedirect.ts';
import { fetchPageQuery } from '$lib/features/query/fetchPageQuery.ts';
import { queryOrFail } from '$lib/features/query/queryOrFail.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { listSummaryQuery } from '$lib/requests/queries/lists/listSummaryQuery.ts';
import { officialListIdQuery } from '$lib/requests/queries/lists/officialListIdQuery.ts';
import { toLocationKeepingSearch } from '$lib/utils/url/toLocationKeepingSearch.ts';
import { error, redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

// The summary request sends the browser's token, so a server answer would not hydrate.
export const ssr = false;

export const load: PageLoad = async (
  { parent, params, url, untrack, fetch },
) => {
  const { queryClient } = await parent();
  const summaryQuery = listSummaryQuery({
    list: { kind: 'official', id: params.list },
    fetch,
  });
  const summary = await fetchPageQuery({ queryClient, query: summaryQuery });

  if (summary.type !== 'official') {
    const href = await findOfficialRouteRedirect({
      param: params.list,
      summary,
      findOfficialId: (slug) =>
        queryOrFail({
          queryClient,
          query: officialListIdQuery({ slug, fetch }),
        }),
    });
    if (!href) error(404);
    redirect(
      307,
      toLocationKeepingSearch({ url, untrack, toPath: () => href }),
    );
  }

  // The param may be a slug, while an official ListRef and its link take the numeric id.
  const list: ListRef = { kind: 'official', id: summary.id };
  // The page reads the summary by that id, so a slug's read lands there, aging from its fetch.
  queryClient.setQueryData(listSummaryQuery({ list }).queryKey, summary, {
    updatedAt: queryClient.getQueryState(summaryQuery.queryKey)?.dataUpdatedAt,
  });
  return { list, summary };
};
