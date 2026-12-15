import { buildParamString } from '$lib/utils/url/buildParamString.ts';
import type { FilterParam } from '../models/FilterParams.ts';
import type { LimitParams } from '../models/LimitParams.ts';

type RecommendedProps = LimitParams & {
  filterParams: DeepPartial<FilterParam> | undefined;
};

export function getRecommendedSearchParams(
  { limit, filterParams }: RecommendedProps,
) {
  return buildParamString({
    extended: 'full,images',
    limit,
    ...filterParams,
    ignore_watchlisted: true,
  });
}
