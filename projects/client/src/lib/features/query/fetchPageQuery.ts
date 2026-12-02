import { error } from '@sveltejs/kit';
import { queryOrFail, type QueryOrFailParams } from './queryOrFail.ts';

export async function fetchPageQuery<TOutput, TError extends Error>(
  params: QueryOrFailParams<TOutput, TError>,
): Promise<NonNullable<TOutput>> {
  const data = await queryOrFail(params);
  if (data != null) return data;

  // An answer with no body leaves nothing to render, and a cached one would 404 the next load.
  params.queryClient.removeQueries({
    queryKey: params.query.queryKey,
    exact: true,
  });
  error(404);
}
