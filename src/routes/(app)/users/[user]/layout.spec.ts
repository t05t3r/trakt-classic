import { FOREIGN_LIST } from '#mocks/data/lists/FOREIGN_LIST.ts';
import { FOREIGN_LIST_PAGE_PATH } from '#mocks/data/lists/FOREIGN_LIST_PAGE_PATH.ts';
import { ExtendedUserSettingsMappedMock } from '#mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { httpErrorStatus } from '#test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '#test/beds/request/mockLoadEvent.ts';
import { urlAt } from '#test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { load } from './+layout.ts';

const SLUG = ExtendedUserSettingsMappedMock.slug;

// The params SvelteKit decodes from a path, `list` being the segment after `lists/`.
const eventFor = (path: string) => {
  const url = urlAt(path);
  const [, , user, tab, list] = url.pathname.split('/');
  const { event } = mockLoadEvent({
    load,
    url: url.href,
    params: {
      user: user && decodeURIComponent(user),
      list: tab === 'lists' ? list : undefined,
    },
  });

  return event;
};

describe('load: users layout', () => {
  it("should redirect me to the signed-in user's slug, keeping the rest of the path and the search", async () => {
    await expect(
      load(eventFor(`/users/me/lists/${FOREIGN_LIST.slug}?sort=rank,asc`)),
    ).rejects.toMatchObject({
      status: 307,
      location: `/users/${SLUG}/lists/${FOREIGN_LIST.slug}?sort=rank,asc`,
    });
  });

  it('should read no URL property that reruns it on a client navigation', async () => {
    const event = eventFor('/users/me/lists?sort=rank,asc');

    await expect(load(event)).rejects.toMatchObject({ status: 307 });

    expect(event.trackedUrlReads).toEqual([]);
  });

  it("should pass the signed-in user's own slug", async () => {
    await expect(load(eventFor(`/users/${SLUG}/lists`))).resolves
      .toBeUndefined();
  });

  it("should pass another user's List", async () => {
    await expect(load(eventFor(FOREIGN_LIST_PAGE_PATH))).resolves
      .toBeUndefined();
  });

  it("should raise a 404 for a List of a user outside the slug's charset", async () => {
    expect(
      await httpErrorStatus(async () =>
        load(eventFor(`/users/a%2Fb/lists/${FOREIGN_LIST.slug}`))
      ),
    ).toBe(404);
  });

  it.each(['collaborations', 'liked-lists', 'liked-lists/official'])(
    "should redirect me's %s to the signed-in user's slug",
    async (tab) => {
      await expect(load(eventFor(`/users/me/${tab}`))).rejects
        .toMatchObject({ status: 307, location: `/users/${SLUG}/${tab}` });
    },
  );

  it.each(['collaborations', 'liked-lists', 'liked-lists/official'])(
    "should pass the signed-in user's own %s",
    async (tab) => {
      await expect(load(eventFor(`/users/${SLUG}/${tab}`))).resolves
        .toBeUndefined();
    },
  );

  it.each([
    'collaborations',
    'liked-lists',
    'liked-lists/official',
    'watchlist',
    'favorites',
    'history',
    'ratings',
    'progress',
    'lists',
  ])("should raise a 404 for another user's %s", async (tab) => {
    expect(
      await httpErrorStatus(async () =>
        load(eventFor(`/users/${FOREIGN_LIST.user}/${tab}`))
      ),
    ).toBe(404);
  });
});
