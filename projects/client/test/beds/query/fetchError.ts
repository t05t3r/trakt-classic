import { FetchError } from '$lib/features/query/_internal/FetchError.ts';

// The error a query throws for a response of this status.
export function fetchError(status: number): Error {
  return new FetchError({ status }, `Failed to fetch data: ${status}`);
}
