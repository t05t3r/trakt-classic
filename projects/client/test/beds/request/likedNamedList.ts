import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { likedList } from '$test/beds/request/likedList.ts';

// A like of a personal list named `name`, with ids of its own.
export function likedNamedList(id: number, name: string) {
  return likedList({
    ...ForeignListSummaryResponseMock,
    name,
    ids: { trakt: id, slug: `list-${id}` },
  });
}
