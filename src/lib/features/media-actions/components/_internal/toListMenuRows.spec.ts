import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { OwnerlessListSummaryMappedMock } from '#mocks/data/lists/mapped/OwnerlessListSummaryMappedMock.ts';
import { PersonalListsMappedMock } from '#mocks/data/users/mapped/PersonalListsMappedMock.ts';
import { SHARED_MEDIA_LIST } from '#mocks/data/users/SHARED_MEDIA_LIST.ts';
import IconBookmark from '@tabler/icons-svelte/icons/bookmark';
import IconList from '@tabler/icons-svelte/icons/list';
import IconLock from '@tabler/icons-svelte/icons/lock';
import IconUsers from '@tabler/icons-svelte/icons/users';
import { describe, expect, it } from 'vitest';
import { toListMenuRows } from './toListMenuRows.ts';

const OWN_LIST = assertDefined(PersonalListsMappedMock.at(0));

const WATCHLIST_ROW = {
  key: 'watchlist',
  name: 'Watchlist',
  icon: IconBookmark,
  href: '/users/me/watchlist',
};

describe('util: toListMenuRows', () => {
  it('should put Watchlist alone, with no ref, while no List is known', () => {
    expect(toListMenuRows({ own: [], collaborating: [] })).toEqual({
      own: [WATCHLIST_ROW],
      collaborating: [],
    });
  });

  it("should name the viewer's own List by me and its id, and link it by its slug", () => {
    const { own } = toListMenuRows({ own: [OWN_LIST], collaborating: [] });

    expect(own).toEqual([
      WATCHLIST_ROW,
      {
        key: '5678',
        ref: { kind: 'personal', user: 'me', slug: '5678' },
        name: 'My personal list',
        icon: IconList,
        href: '/users/me/lists/my-personal-list',
      },
    ]);
  });

  it.each([
    { privacy: 'private', what: 'a lock', icon: IconLock },
    { privacy: 'friends', what: 'the list icon', icon: IconList },
    { privacy: 'public', what: 'the list icon', icon: IconList },
  ] as const)("should give the viewer's $privacy List $what", ({ privacy, icon }) => {
    const { own } = toListMenuRows({
      own: [{ ...OWN_LIST, privacy }],
      collaborating: [],
    });

    expect(own.at(1)?.icon).toBe(icon);
  });

  it('should name a collaborating List by its owner, with the users icon even if private', () => {
    const { own, collaborating } = toListMenuRows({
      own: [],
      collaborating: [{ ...SHARED_MEDIA_LIST, privacy: 'private' }],
    });

    expect(own).toEqual([WATCHLIST_ROW]);
    expect(collaborating).toEqual([
      {
        key: '97531',
        ref: { kind: 'personal', user: 'harry_du_bois', slug: '97531' },
        name: 'Precinct 41 Movie Nights',
        icon: IconUsers,
        href: '/users/harry_du_bois/lists/precinct-41-movie-nights',
      },
    ]);
  });

  it('should drop a collaborating List whose owner has no slug', () => {
    const { collaborating } = toListMenuRows({
      own: [],
      collaborating: [OwnerlessListSummaryMappedMock, SHARED_MEDIA_LIST],
    });

    expect(collaborating.map(({ name }) => name)).toEqual(['Precinct 41 Movie Nights']);
  });
});
