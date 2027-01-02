import { render } from '@testing-library/svelte';
import type { Observable } from 'rxjs';
import QueryTestBed from '#test/beds/query/QueryTestBed.svelte';

type RunQueryProps<T> = {
  factory: () => Observable<T>;
  waitFor?: (response: T) => boolean;
};

export function runQuery<T>({
  factory,
  waitFor = (response) => !!response,
}: RunQueryProps<T>): Promise<T> {
  return new Promise((resolve) =>
    render(QueryTestBed, {
      props: {
        run: () =>
          factory().subscribe((result) => {
            if (!waitFor(result)) return;

            resolve(result);
          }),
      },
    }),
  );
}
