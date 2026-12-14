import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';

// The first page is the bare URL, so null clears the param there.
export function toPageSearch(
  page: number | Nil,
): Readonly<{ page: string | null }> {
  return { page: (page ?? FIRST_PAGE) > FIRST_PAGE ? String(page) : null };
}
