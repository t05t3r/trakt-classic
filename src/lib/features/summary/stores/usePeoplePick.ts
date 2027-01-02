import { useLatePick } from '#lib/features/view-params/stores/useLatePick.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';
import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { PeopleGroup } from '../PeopleGroup.ts';

type PeoplePick = Readonly<{ shown: PeopleGroup; isDefault: boolean }>;

export function usePeoplePick(
  // Undefined until the title's people have landed.
  groups: () => ReadonlyArray<PeopleGroup> | undefined,
): {
  pick: Observable<PeoplePick | undefined>;
  select(value: string): Promise<void>;
} {
  const { pick, select } = useLatePick<string>({
    param: 'department',
    offer: () => {
      const known = groups();
      const fallback = known?.find(({ members }) => !isEmpty(members));

      return (
        known &&
        fallback && {
          keys: known.map(({ value }) => value),
          fallback: fallback.value,
        }
      );
    },
  });

  return {
    pick: combineLatest([pick, fromRune(groups)]).pipe(
      map(([picked, known]) => {
        const shown = known?.find(({ value }) => value === picked?.shown);
        return picked && shown && { shown, isDefault: picked.isDefault };
      }),
    ),
    select,
  };
}
