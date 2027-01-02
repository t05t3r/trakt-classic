import { fetchPageQuery } from '#lib/features/query/fetchPageQuery.ts';
import { watchlistPreviewQuery } from '#lib/requests/queries/sync/watchlistPreviewQuery.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent, fetch }) => {
  const { queryClient } = await parent();
  const { order } = await fetchPageQuery({
    queryClient,
    query: watchlistPreviewQuery({ fetch }),
  });

  return { defaultSort: order };
};
