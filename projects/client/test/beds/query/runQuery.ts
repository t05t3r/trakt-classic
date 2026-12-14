import { render } from '@testing-library/svelte';
import type { Observable } from 'rxjs';
import QueryTestBed from '$test/beds/query/QueryTestBed.svelte';

type RunQueryProps<T> = {
  factory: () => Observable<T>;
  waitFor?: (response: T) => boolean;
};

export function runQuery<T>({
  factory,
  waitFor,
}: RunQueryProps<T>): Promise<T> {
  return new Promise((resolve) =>
    render(QueryTestBed, {
      props: {
        factory,
        waitFor: waitFor as ((response: unknown) => boolean) | undefined,
        output: (value: unknown) => resolve(value as T),
      },
    })
  );
}
