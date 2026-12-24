import { listItemsUrl } from '$mocks/data/users/listItemsUrl.ts';
import { WATCH_NEXT_LIST_RESPONSE } from '$mocks/data/users/WATCH_NEXT_LIST_RESPONSE.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';

// The default handler lists the Matrix in every List; this empties "Watch next".
export function serveEmptyWatchNext(): void {
  servePaged({
    url: `${listItemsUrl(WATCH_NEXT_LIST_RESPONSE.ids.trakt)}*`,
    body: [],
  });
}
