import { LIKED_LISTS_URL } from '$mocks/data/users/LIKED_LISTS_URL.ts';
import { LikedListsResponseMock } from '$mocks/data/users/response/LikedListsResponseMock.ts';
import { likedNamedList } from '$test/beds/request/likedNamedList.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';

type LikedListsChange = { added: number } | { removed: number };

// The default liked Lists read, with a personal List of id `added` liked too, or the List of id `removed` left out.
export function serveLikedLists(change: LikedListsChange): void {
  servePaged({
    url: LIKED_LISTS_URL,
    body: 'added' in change
      ? [
        ...LikedListsResponseMock,
        likedNamedList(change.added, `List ${change.added}`),
      ]
      : LikedListsResponseMock.filter(({ list }) =>
        list.ids.trakt !== change.removed
      ),
  });
}
