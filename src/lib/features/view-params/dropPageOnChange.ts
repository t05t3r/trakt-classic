import { FIRST_PAGE } from '#lib/utils/FIRST_PAGE.ts';
import { toPageSearch } from '#lib/utils/url/toPageSearch.ts';
import type { SearchParamWrite } from '#lib/utils/url/withSearchParams.ts';

type DropPageOnChangeParams<W> = {
  write: W;
  // Whether the write changes which rows a page holds.
  isChanged: boolean;
};

// For a `useViewParam` updater, so `page` leaves in the replace the write makes.
export function dropPageOnChange<W extends SearchParamWrite>({
  write,
  isChanged,
}: DropPageOnChangeParams<W>): W | (W & ReturnType<typeof toPageSearch>) {
  return isChanged ? { ...write, ...toPageSearch(FIRST_PAGE) } : write;
}
