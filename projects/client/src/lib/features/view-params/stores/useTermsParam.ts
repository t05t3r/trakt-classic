import { ANY_VALUE } from '$lib/features/view-params/ANY_VALUE.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';
import { useViewParam } from './useViewParam.ts';

export function useTermsParam(): {
  term: Observable<string>;
  set(term: string): Promise<void>;
} {
  const { values, set } = useViewParam({ terms: ANY_VALUE });

  return {
    term: values.pipe(
      map(({ terms }) => terms?.trim() ?? ''),
      distinctUntilChanged(),
    ),
    set: (term) => set({ terms: term.trim() || null }),
  };
}
