import { HERETIC_OFFICIAL_LISTS_URL } from '#mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { HereticCollectionListsResponseMock } from '#mocks/data/summary/movies/heretic/response/HereticCollectionListsResponseMock.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';

export function serveHereticCollection(): void {
  servePaged({
    url: HERETIC_OFFICIAL_LISTS_URL,
    body: HereticCollectionListsResponseMock,
  });
}
