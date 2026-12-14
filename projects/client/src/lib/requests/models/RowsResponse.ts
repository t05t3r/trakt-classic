import type { api } from '$lib/requests/api.ts';

// Read off one route, as the history and discover routes share these statuses.
type FailureStatus = Exclude<
  Awaited<ReturnType<ReturnType<typeof api>['users']['history']['all']>>[
    'status'
  ],
  200
>;

export type RowsResponse<TRow> =
  | { status: 200; body: TRow[]; headers: Headers }
  | { status: FailureStatus; body: unknown; headers: Headers };
