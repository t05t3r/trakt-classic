import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import {
  type TitleListsType,
  TitleListsTypeSchema,
} from '$lib/requests/models/TitleListsType.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

export type BlockListsType = Exclude<TitleListsType, 'all'>;

const TYPES: ReadonlyArray<BlockListsType> = TitleListsTypeSchema
  .exclude(['all']).options;

const SPEC = {
  lists: { values: TYPES, fallback: null },
};

export function useListsType(): {
  types: ReadonlyArray<BlockListsType>;
  pick: Observable<BlockListsType | null>;
  select(type: BlockListsType, fallback: BlockListsType): Promise<void>;
} {
  const { values, set } = useViewParam(SPEC);

  return {
    types: TYPES,
    pick: values.pipe(
      map(({ lists }) => TYPES.find((type) => type === lists) ?? null),
      distinctUntilChanged(),
    ),
    // The title's default never reaches the URL.
    select: (type, fallback) => set({ lists: type === fallback ? null : type }),
  };
}
