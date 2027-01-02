import type { PersonalListRef } from '#lib/requests/models/ListRef.ts';
import { toPersonalListRef } from '#lib/requests/toPersonalListRef.ts';
import { SIGNED_IN_ALIAS } from '#lib/utils/url/SIGNED_IN_ALIAS.ts';
import { OWN_LIST_BY_ID } from '#mocks/data/lists/OWN_LIST_BY_ID.ts';
import { SHARED_LIST_BY_ID } from '#mocks/data/lists/SHARED_LIST_BY_ID.ts';
import { MATRIX } from '#mocks/data/media-actions/MATRIX.ts';
import { SILO } from '#mocks/data/media-actions/SILO.ts';
import { listItemsUrl } from '#mocks/data/users/listItemsUrl.ts';
import { SHARED_ITEMS_URL } from '#mocks/data/users/SHARED_ITEMS_URL.ts';
import { WATCH_NEXT_ITEMS_URL } from '#mocks/data/users/WATCH_NEXT_ITEMS_URL.ts';
import { WATCH_NEXT_LIST_ID } from '#mocks/data/users/WATCH_NEXT_LIST_ID.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { observeMutations } from '#test/beds/dom/observeMutations.ts';
import ListReaderHost from '#test/beds/lists/ListReaderHost.svelte';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdPost } from '#test/beds/request/holdPost.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { serveEmptyWatchNext } from '#test/beds/request/serveEmptyWatchNext.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { showListItem } from '#test/beds/request/showListItem.ts';
import { renderReads } from '#test/beds/store/renderReads.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { map, type Observable, tap } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  type ListMembership,
  useListMemberships,
} from './useListMemberships.ts';

type Memberships = ReadonlyMap<string, ListMembership>;

const WATCH_NEXT = toPersonalListRef(SIGNED_IN_ALIAS, WATCH_NEXT_LIST_ID);
const LISTS = [OWN_LIST_BY_ID, WATCH_NEXT, SHARED_LIST_BY_ID];

const toRows = (memberships: Memberships | undefined) =>
  Array.from(memberships ?? []).map(([id, { isListed, status }]) => [
    id,
    isListed,
    status.kind,
  ]);

describe('store: useListMemberships', () => {
  beforeEach(serveEmptyWatchNext);

  it("should read the title's state in each List, by the List's id", async () => {
    const { reads, waitForLateRequests } = await renderReads(() =>
      useListMemberships({ lists: LISTS, ...MATRIX })
    );
    await waitForLateRequests();

    expect(toRows(reads.at(-1))).toEqual([
      ['5678', true, 'ready'],
      [String(WATCH_NEXT_LIST_ID), false, 'ready'],
      ['97531', true, 'ready'],
    ]);
  });

  it('should read no memberships, and send no request, for no Lists', async () => {
    const requests = await captureRequests(async () => {
      const { reads, waitForLateRequests } = await renderReads(() =>
        useListMemberships({ lists: [], ...MATRIX })
      );
      await waitForLateRequests();

      expect(reads).toEqual([new Map()]);
    }, { pathIncludes: '/lists/' });

    expect(requests).toEqual([]);
  });

  it('should give the Lists already known while another still loads', async () => {
    const held = holdRequest({ method: 'get', url: WATCH_NEXT_ITEMS_URL });
    const { reads, waitForLateRequests } = await renderReads(() =>
      useListMemberships({ lists: [OWN_LIST_BY_ID, WATCH_NEXT], ...MATRIX })
    );
    await held.requested;

    await waitFor(() =>
      expect(toRows(reads.at(-1))).toEqual([
        ['5678', true, 'ready'],
        [String(WATCH_NEXT_LIST_ID), undefined, 'loading'],
      ])
    );
    held.release();
    await waitForLateRequests();

    expect(toRows(reads.at(-1)).at(1)).toEqual([
      String(WATCH_NEXT_LIST_ID),
      false,
      'ready',
    ]);
  });

  it('should keep a failed read to its own List, whose retry reads it alone', async () => {
    failOnce(WATCH_NEXT_ITEMS_URL);
    const { reads, waitForLateRequests } = await renderReads(() =>
      useListMemberships({ lists: [OWN_LIST_BY_ID, WATCH_NEXT], ...MATRIX })
    );
    await waitForLateRequests();
    const failed = reads.at(-1);

    const requests = await captureRequests(async () => {
      const status = failed?.get(WATCH_NEXT.slug)?.status;
      if (status?.kind === 'error') status.retry();
      await waitForLateRequests();
    });

    expect(toRows(failed)).toEqual([
      ['5678', true, 'ready'],
      [String(WATCH_NEXT_LIST_ID), undefined, 'error'],
    ]);
    expect(requests).toEqual([
      `GET /users/me/lists/${WATCH_NEXT.slug}/items/movie,show,season,episode`,
    ]);
    expect(toRows(reads.at(-1)).at(1)?.at(2)).toBe('ready');
  });

  it("should show a write in its own List alone, sent to the List's owner", async () => {
    const { reads } = await renderReads(() =>
      useListMemberships({ lists: LISTS, ...SILO })
    );
    await waitFor(() =>
      expect(toRows(reads.at(-1)).map(([, , kind]) => kind))
        .toEqual(['ready', 'ready', 'ready'])
    );
    const post = holdPost(SHARED_ITEMS_URL);

    const adding = reads.at(-1)?.get('97531')?.add();
    await post.requested;
    const whilePosting = toRows(reads.at(-1)).map(([, isListed]) => isListed);
    post.release();

    expect(await adding).toBe(true);
    expect(whilePosting).toEqual([false, false, true]);
  });

  // The Lists change as the collaborations land after the viewer's own.
  describe('read again for a longer set of Lists', () => {
    const OWN = { key: 'own' };
    const ALL = { key: 'all' };
    const LISTS_OF: Readonly<Record<string, ReadonlyArray<PersonalListRef>>> = {
      own: [OWN_LIST_BY_ID],
      all: [OWN_LIST_BY_ID, SHARED_LIST_BY_ID],
    };

    async function renderReader() {
      const latest: { memberships?: Memberships } = {};
      const read = ({ key }: { key: string }): Observable<string> =>
        useListMemberships({ lists: LISTS_OF[key] ?? [], ...SILO }).pipe(
          tap((memberships) => {
            latest.memberships = memberships;
          }),
          map((memberships) =>
            toRows(memberships).map((row) => row.join(' ')).join(', ')
          ),
        );
      const { rerender, hooks } = renderComponent(ListReaderHost, {
        props: { values: OWN, read },
        factory: useWaitForLateRequests,
      });
      const reading = screen.getByRole('status', { name: 'Reading' });
      await waitFor(() =>
        expect(reading).toHaveTextContent('5678 false ready')
      );
      const replaced: Array<string | null> = [];
      observeMutations((records) =>
        replaced.push(
          ...records
            .filter(({ target }) => reading.contains(target))
            .map(({ oldValue }) => oldValue),
        )
      );

      return {
        // Every text the reading held, a blank one between two reads included.
        drawn: () => [...replaced, reading.textContent],
        readAll: () => rerender({ values: ALL, read }),
        waitForLateRequests: await hooks,
        add: () => latest.memberships?.get(OWN_LIST_BY_ID.slug)?.add(),
      };
    }

    it('should keep the Lists already known through the change', async () => {
      const shared = holdRequest({
        method: 'get',
        url: `${SHARED_ITEMS_URL}*`,
      });
      const { drawn, readAll, waitForLateRequests } = await renderReader();

      await readAll();
      await shared.requested;
      shared.release();
      await waitForLateRequests();

      expect(drawn()).toEqual([
        '5678 false ready',
        '5678 false ready, 97531  loading',
        '5678 false ready, 97531 false ready',
      ]);
    });

    it('should keep a pending write shown through the change, until its own refetch', async () => {
      const items: unknown[] = [];
      servePaged({ url: `${listItemsUrl(OWN_LIST_BY_ID.slug)}*`, body: items });
      const post = holdPost(listItemsUrl(OWN_LIST_BY_ID.slug));
      const { add, drawn, readAll, waitForLateRequests } = await renderReader();

      const adding = add();
      await post.requested;
      await readAll();
      await waitForLateRequests();
      items.push(showListItem(SILO.id));
      post.release();

      expect(await adding).toBe(true);
      await waitForLateRequests();
      expect(drawn()).toEqual([
        '5678 false ready',
        '5678 true ready',
        '5678 true ready, 97531  loading',
        '5678 true ready, 97531 false ready',
      ]);
    });
  });
});
