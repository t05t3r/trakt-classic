import { OwnerlessListSummaryMappedMock } from '$mocks/data/lists/mapped/OwnerlessListSummaryMappedMock.ts';
import { OwnerlessListSummaryResponseMock } from '$mocks/data/lists/response/OwnerlessListSummaryResponseMock.ts';
import { COLLABORATIONS_URL } from '$mocks/data/users/COLLABORATIONS_URL.ts';
import { CollaborationListsMappedMock } from '$mocks/data/users/mapped/CollaborationListsMappedMock.ts';
import { PersonalListsMappedMock } from '$mocks/data/users/mapped/PersonalListsMappedMock.ts';
import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { describe, expect, it } from 'vitest';
import { useCollaborationLists } from './useCollaborationLists.ts';

describe('store: useCollaborationLists', () => {
  it("should read the other users' lists the viewer collaborates on", async () => {
    const { status } = await renderStore(useCollaborationLists);

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual(CollaborationListsMappedMock);
  });

  it("should keep a list whose owner has no slug, in the API's order", async () => {
    servePaged({
      url: COLLABORATIONS_URL,
      body: [OwnerlessListSummaryResponseMock, LIST_RESPONSE],
    });
    const { status } = await renderStore(useCollaborationLists);

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual([
      OwnerlessListSummaryMappedMock,
      ...PersonalListsMappedMock,
    ]);
  });

  it('should read empty when the viewer collaborates on no list', async () => {
    servePaged({ url: COLLABORATIONS_URL, body: [] });
    const { status } = await renderStore(useCollaborationLists);

    await expect(nextOf(status, 'empty')).resolves.toEqual({ kind: 'empty' });
  });

  it('should read as error when the read fails, and the lists after a retry', async () => {
    failOnce(COLLABORATIONS_URL);
    const { status } = await renderStore(useCollaborationLists);
    const failed = await nextOf(status, 'error');

    failed.retry();

    expect((await nextOf(status, 'ready')).data)
      .toEqual(CollaborationListsMappedMock);
  });
});
