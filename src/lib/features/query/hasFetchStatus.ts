import { FetchError } from './_internal/FetchError.ts';

export function hasFetchStatus(error: unknown, status: number): boolean {
  return error instanceof FetchError && error.detail.status === status;
}
