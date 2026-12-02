import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { error, type NumericRange } from '@sveltejs/kit';
import type { QueryClient } from '@tanstack/query-core';
import { FetchError } from './_internal/FetchError.ts';

type ErrorStatus = NumericRange<400, 599>;

export type QueryOrFailParams<TOutput, TError extends Error> = {
  queryClient: QueryClient;
  query: CreateQueryOptions<TOutput, TError>;
};

const FALLBACK_STATUS: ErrorStatus = 500;

function isErrorStatus(status: number): status is ErrorStatus {
  return status >= 400 && status <= 599;
}

function toErrorStatus(failure: unknown): ErrorStatus {
  if (!(failure instanceof FetchError)) return FALLBACK_STATUS;

  const status = failure.detail.status;
  return isErrorStatus(status) ? status : FALLBACK_STATUS;
}

export async function queryOrFail<TOutput, TError extends Error>(
  { queryClient, query }: QueryOrFailParams<TOutput, TError>,
): Promise<TOutput> {
  try {
    // A page load must fail offline rather than wait for a reconnect.
    return await queryClient.query({ ...query, networkMode: 'always' });
  } catch (failure) {
    error(toErrorStatus(failure));
  }
}
