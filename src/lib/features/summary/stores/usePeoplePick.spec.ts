import type { PeopleGroup } from '#lib/features/summary/PeopleGroup.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { SHOW_PATH } from '#mocks/data/navigation/SHOW_PATH.ts';
import { SILO_PEOPLE_GROUPS } from '#mocks/data/summary/shows/silo/SILO_PEOPLE_GROUPS.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { createStateWriter } from '#test/beds/svelte/createStateWriter.svelte.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import { usePeoplePick } from './usePeoplePick.ts';

const groupOf = (value: string) =>
  assertDefined(SILO_PEOPLE_GROUPS.find((group) => group.value === value));

const without = (
  ...values: ReadonlyArray<string>
): ReadonlyArray<PeopleGroup> =>
  SILO_PEOPLE_GROUPS.map((group) =>
    values.includes(group.value) ? { ...group, members: [] } : group
  );

const renderPick = (groups: ReadonlyArray<PeopleGroup> = SILO_PEOPLE_GROUPS) =>
  renderStore(() => usePeoplePick(() => groups));

describe('store: usePeoplePick', () => {
  it.each([
    { search: '', shown: 'series-regulars', isDefault: true },
    {
      search: '?department=guest-stars',
      shown: 'guest-stars',
      isDefault: false,
    },
    { search: '?department=created-by', shown: 'created-by', isDefault: false },
    {
      search: '?department=lighting',
      shown: 'series-regulars',
      isDefault: true,
    },
    {
      search: '?department=nonsense',
      shown: 'series-regulars',
      isDefault: true,
    },
    { search: '?actors=guest', shown: 'series-regulars', isDefault: true },
  ])(
    'should read $search as the group $shown',
    async ({ search, shown, isDefault }) => {
      openAt(`${SHOW_PATH}${search}`);
      const { pick } = await renderPick();

      expect(await readKnown(pick)).toEqual({
        shown: groupOf(shown),
        isDefault,
      });
    },
  );

  it.each([
    { name: 'no regulars', empty: ['series-regulars'], shown: 'guest-stars' },
    {
      name: 'no cast',
      empty: ['series-regulars', 'guest-stars'],
      shown: 'created-by',
    },
  ])(
    'should default to $shown, the first group with people, when there are $name',
    async ({ empty, shown }) => {
      openAt(SHOW_PATH);
      const { pick } = await renderPick(without(...empty));

      expect(await readKnown(pick)).toEqual({
        shown: groupOf(shown),
        isDefault: true,
      });
    },
  );

  it('should show a picked group that has nobody', async () => {
    openAt(`${SHOW_PATH}?department=guest-stars`);
    const { pick } = await renderPick(without('guest-stars'));

    expect(await readKnown(pick)).toEqual({
      shown: { ...groupOf('guest-stars'), members: [] },
      isDefault: false,
    });
  });

  it('should show nothing until the groups land, then nothing again once they leave', async () => {
    openAt(SHOW_PATH);
    const writer = createStateWriter();
    const { pick } = await renderStore(() =>
      usePeoplePick(() => writer.writes === 1 ? SILO_PEOPLE_GROUPS : undefined)
    );
    const picks = collectDistinctStates(pick);

    flushSync(writer.write);
    flushSync(writer.write);

    expect(picks).toEqual([
      undefined,
      { shown: groupOf('series-regulars'), isDefault: true },
      undefined,
    ]);
  });

  it('should show nothing when no group has people', async () => {
    openAt(SHOW_PATH);
    const { pick } = await renderPick(
      SILO_PEOPLE_GROUPS.map((group) => ({ ...group, members: [] })),
    );
    const picks = collectDistinctStates(pick);

    expect(picks).toEqual([undefined]);
  });

  it('should show the new members of the group it shows', async () => {
    openAt(SHOW_PATH);
    const regulars = groupOf('series-regulars');
    const fewer = { ...regulars, members: regulars.members.slice(0, 3) };
    const writer = createStateWriter();
    const { pick } = await renderStore(() =>
      usePeoplePick(() => writer.writes === 0 ? SILO_PEOPLE_GROUPS : [fewer])
    );
    const picks = collectDistinctStates(pick);

    flushSync(writer.write);

    expect(picks).toEqual([
      { shown: regulars, isDefault: true },
      { shown: fewer, isDefault: true },
    ]);
  });

  it('should put a pick in the URL in one replace that keeps the rest', async () => {
    openAt(`${SHOW_PATH}?fade=watched#people`);
    const { select } = await renderPick();

    await select('guest-stars');

    expectOneReplace();
    expect(lastReplace()).toBe(
      `${SHOW_PATH}?fade=watched&department=guest-stars#people`,
    );
  });

  it('should take the param out of the URL when the default is picked', async () => {
    openAt(`${SHOW_PATH}?department=guest-stars&fade=watched`);
    const { select } = await renderPick();

    await select('series-regulars');

    expect(lastReplace()).toBe(`${SHOW_PATH}?fade=watched`);
  });
});
