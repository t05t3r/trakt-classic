import { ANY_VALUE } from '#lib/features/view-params/ANY_VALUE.ts';
import { dropPageOnChange } from '#lib/features/view-params/dropPageOnChange.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';
import { useViewParam } from './useViewParam.ts';

export type TermsParam = {
  term: Observable<string>;
  // Drops `page` in the same replace when the term changes.
  set(term: string): Promise<void>;
};

const toTerm = (terms: string | null) => terms?.trim() ?? '';

export function useTermsParam(): TermsParam {
  const { values, set } = useViewParam({ terms: ANY_VALUE });

  return {
    term: values.pipe(
      map(({ terms }) => toTerm(terms)),
      distinctUntilChanged(),
    ),
    set: (term) =>
      set((current) => {
        const next = toTerm(term);

        return dropPageOnChange({
          write: { terms: next || null },
          isChanged: next !== toTerm(current.terms),
        });
      }),
  };
}
