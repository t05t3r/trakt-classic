import { useWatchedFilter } from '#lib/features/filters/stores/useWatchedFilter.ts';
import { ITEM_ID } from '#lib/features/view-params/ITEM_ID.ts';
import { useLatePick } from '#lib/features/view-params/stores/useLatePick.ts';
import { useSortParam } from '#lib/features/view-params/stores/useSortParam.ts';
import { useTermsParam } from '#lib/features/view-params/stores/useTermsParam.ts';
import { useViewParam } from '#lib/features/view-params/stores/useViewParam.ts';
import { type MediaType, MediaTypeSchema } from '#lib/requests/models/MediaType.ts';
import { toTitleKey } from '#lib/requests/toTitleKey.ts';
import { distinctUntilChanged, map } from 'rxjs';
import { CREDIT_SORT } from '../CREDIT_SORT.ts';
import { type CreditPeriod, NO_PERIOD, toPeriodValue } from '../creditPeriods.ts';
import type { CreditDepartment } from '../toCreditBook.ts';

// Both undefined until the credits are known.
type PersonParamsSources = {
  // The person's own first.
  departments: () => ReadonlyArray<Pick<CreditDepartment, 'value'>> | undefined;
  periods: () => ReadonlyArray<Pick<CreditPeriod, 'start'>> | undefined;
};

export type PersonParams = ReturnType<typeof usePersonParams>;

export function usePersonParams({ departments, periods }: PersonParamsSources) {
  const titles = useViewParam({ movie: ITEM_ID, show: ITEM_ID });
  const media = useViewParam({
    display: { values: MediaTypeSchema.options, fallback: null },
  });

  return {
    // The key of the title the reader came from.
    origin: titles.values.pipe(
      map(({ movie, show }) => {
        if (movie) return toTitleKey({ type: 'movie', id: movie });

        return show ? toTitleKey({ type: 'show', id: show }) : undefined;
      }),
      distinctUntilChanged(),
    ),
    department: useLatePick<string>({
      param: 'department',
      offer: () => {
        const known = departments();
        const own = known?.at(0);

        return (
          known &&
          own && {
            keys: known.map(({ value }) => value),
            fallback: own.value,
          }
        );
      },
    }),
    display: {
      type: media.values.pipe(map(({ display }) => display)),
      set: (type: MediaType | null) => media.set({ display: type }),
    },
    period: useLatePick<string>({
      param: 'period',
      offer: () => {
        const known = periods();

        return (
          known && {
            keys: known.map(({ start }) => toPeriodValue(start)),
            fallback: NO_PERIOD,
          }
        );
      },
    }),
    sort: useSortParam(CREDIT_SORT),
    terms: useTermsParam(),
    eye: useWatchedFilter(),
  };
}
