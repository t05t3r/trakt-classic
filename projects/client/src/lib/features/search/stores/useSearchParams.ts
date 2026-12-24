import { ANY_VALUE } from '$lib/features/view-params/ANY_VALUE.ts';
import { pushKeepingSearch } from '$lib/features/view-params/pushKeepingSearch.ts';
import {
  type PageParam,
  usePageParam,
} from '$lib/features/view-params/stores/usePageParam.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import type { SearchType } from '$lib/requests/models/SearchType.ts';
import {
  type ApiListsType,
  ApiListsTypeSchema,
} from '$lib/requests/models/TitleListsType.ts';
import { DEFAULT_LISTS_TYPE } from '$lib/utils/url/DEFAULT_LISTS_TYPE.ts';
import { toTermSearch } from '$lib/utils/url/toTermSearch.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';
import { toTypeWrite } from '../_internal/toTypeWrite.ts';

const LISTS_TYPES = ApiListsTypeSchema.options;

const SPEC = {
  query: ANY_VALUE,
  type: { values: LISTS_TYPES, fallback: DEFAULT_LISTS_TYPE },
};

type SearchParams = PageParam & {
  query: Observable<string>;
  listsType: Observable<ApiListsType>;
  setQuery(term: string): Promise<void>;
  setListsType(listsType: ApiListsType): Promise<void>;
  setType(type: SearchType): Promise<void>;
};

function toListsType(type: string | null): ApiListsType {
  return LISTS_TYPES.find((value) => value === type) ?? DEFAULT_LISTS_TYPE;
}

export function useSearchParams(): SearchParams {
  const { page, replacePage, withPageDropped } = usePageParam();
  const { values, set } = useViewParam(SPEC);

  return {
    query: values.pipe(
      map(({ query }) => query?.trim() ?? ''),
      distinctUntilChanged(),
    ),
    listsType: values.pipe(
      map(({ type }) => toListsType(type)),
      distinctUntilChanged(),
    ),
    page,
    setQuery: (term) =>
      withPageDropped(
        set(({ type }) => toTermSearch(term, toListsType(type))),
      ),
    setListsType: (listsType) => withPageDropped(set({ type: listsType })),
    setType: (type) =>
      pushKeepingSearch(UrlBuilder.search({ type }), toTypeWrite(type)),
    replacePage,
  };
}
