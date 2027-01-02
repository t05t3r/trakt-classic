import { WATCH_NEXT_ITEMS_URL } from '$mocks/data/users/WATCH_NEXT_ITEMS_URL.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';

// The default handler lists the Matrix in every List; this empties "Watch next".
export function serveEmptyWatchNext(): void {
  servePaged({
    url: WATCH_NEXT_ITEMS_URL,
    body: [],
  });
}
