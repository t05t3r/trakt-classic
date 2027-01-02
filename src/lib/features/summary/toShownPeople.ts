import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { sortByValue } from '$lib/utils/sort/sortByValue.ts';
import { matchesTerm } from '$lib/utils/string/matchesTerm.ts';
import type { PeopleSortBy } from './PEOPLE_SORT.ts';
import type { TitlePerson } from './PeopleGroup.ts';

type ShownPeopleParams = {
  members: ReadonlyArray<TitlePerson>;
  sort: SortParam<PeopleSortBy>;
  term: string;
};

export function toShownPeople(
  { members, sort, term }: ShownPeopleParams,
): ReadonlyArray<TitlePerson> {
  const places = new Map(members.map((person, place) => [person, place]));

  return sortByValue({
    items: members.filter(({ name, role }) =>
      matchesTerm(name, term) || matchesTerm(role, term)
    ),
    sort,
    valueOf: (person, by) => {
      if (by === 'billing') return places.get(person) ?? null;

      return person[by] || null;
    },
  });
}
