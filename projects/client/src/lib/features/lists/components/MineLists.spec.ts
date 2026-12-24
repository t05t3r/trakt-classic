import { MATRIX } from '$mocks/data/media-actions/MATRIX.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { listItemsUrl } from '$mocks/data/users/listItemsUrl.ts';
import { LISTS_EXACT_URL } from '$mocks/data/users/LISTS_EXACT_URL.ts';
import { SECOND_LIST_RESPONSE } from '$mocks/data/users/SECOND_LIST_RESPONSE.ts';
import { WATCH_NEXT_LIST_RESPONSE } from '$mocks/data/users/WATCH_NEXT_LIST_RESPONSE.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import MineListsHost from '$test/beds/lists/MineListsHost.svelte';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { serveEmptyWatchNext } from '$test/beds/request/serveEmptyWatchNext.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { screen } from '@testing-library/svelte';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

const UNLISTED_ID = WATCH_NEXT_LIST_RESPONSE.ids.trakt;
const UNLISTED_ITEMS_URL = `${listItemsUrl(UNLISTED_ID)}*`;

function serveThreeLists() {
  servePaged({
    url: LISTS_EXACT_URL,
    body: [LIST_RESPONSE, WATCH_NEXT_LIST_RESPONSE, SECOND_LIST_RESPONSE],
  });
  serveEmptyWatchNext();
}

const mineKind = () => screen.getByRole('status', { name: 'Mine' });

const settledKind = async (kind: string) =>
  expect(await screen.findByText(kind, { selector: 'output' }))
    .toBeInTheDocument();

const listNames = () =>
  screen.queryAllByRole('listitem').map(({ textContent }) => textContent);

describe('component: MineLists', () => {
  it("should hand its children the viewer's Lists that hold the target, in the viewer's order", async () => {
    serveThreeLists();
    renderComponent(MineListsHost, { props: { target: MATRIX } });

    await settledKind('ready');

    expect(listNames()).toEqual([
      LIST_RESPONSE.name,
      SECOND_LIST_RESPONSE.name,
    ]);
  });

  it('should read as empty when none of the Lists holds the target', async () => {
    serveThreeLists();
    renderComponent(MineListsHost, { props: { target: SILO } });

    await settledKind('empty');
  });

  it('should read as empty when the viewer has no Lists', async () => {
    servePaged({ url: LISTS_EXACT_URL, body: [] });
    renderComponent(MineListsHost, { props: { target: MATRIX } });

    await settledKind('empty');
  });

  it('should read as loading while the Lists load', () => {
    holdRequest({ method: 'get', url: LISTS_EXACT_URL });
    renderComponent(MineListsHost, { props: { target: MATRIX } });

    expect(mineKind()).toHaveTextContent('loading');
  });

  it("should read as loading while a List's items load", async () => {
    serveThreeLists();
    const held = holdRequest({ method: 'get', url: UNLISTED_ITEMS_URL });
    renderComponent(MineListsHost, { props: { target: MATRIX } });

    await held.requested;

    expect(mineKind()).toHaveTextContent('loading');
  });

  it("should read as error when a List's items fail, and retry them", async () => {
    serveThreeLists();
    server.use(http.get(UNLISTED_ITEMS_URL, notFound));
    renderComponent(MineListsHost, { props: { target: MATRIX } });

    const retry = await screen.findByRole('button', { name: 'Retry' });
    serveEmptyWatchNext();
    retry.click();

    await settledKind('ready');
    expect(listNames()).toEqual([
      LIST_RESPONSE.name,
      SECOND_LIST_RESPONSE.name,
    ]);
  });

  it("should show a refetch's Lists without reading their items again", async () => {
    serveThreeLists();
    renderComponent(MineListsHost, { props: { target: MATRIX } });
    await settledKind('ready');
    servePaged({
      url: LISTS_EXACT_URL,
      body: [
        { ...LIST_RESPONSE, name: 'Renamed' },
        WATCH_NEXT_LIST_RESPONSE,
        SECOND_LIST_RESPONSE,
      ],
    });

    const requests = await captureRequests(async () => {
      screen.getByRole('button', { name: 'Refetch the Lists' }).click();
      expect(await screen.findByText('Renamed')).toBeInTheDocument();
    }, { pathIncludes: '/items' });

    expect(listNames()).toEqual(['Renamed', SECOND_LIST_RESPONSE.name]);
    expect(requests).toEqual([]);
  });

  // A failed read stands in for any: a new read of it asks again, one of loaded items does not.
  it('should start no new read when only another field of the target changes', async () => {
    const retitled = { ...MATRIX, title: 'The Matrix' };
    serveThreeLists();
    server.use(http.get(UNLISTED_ITEMS_URL, notFound));
    const { rerender } = renderComponent(MineListsHost, {
      props: { target: MATRIX },
    });
    await settledKind('error');

    const requests = await captureRequests(async () => {
      await rerender({ target: retitled });
      await waitNegativeClaim();
    }, { pathIncludes: '/items' });

    expect(requests).toEqual([]);
    expect(mineKind()).toHaveTextContent('error');
  });
});
