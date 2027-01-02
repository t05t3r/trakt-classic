import { BehaviorSubject, combineLatest, distinctUntilChanged, map, type Observable } from 'rxjs';

// `from` is the count a read gave at a press, `to` the count shown after it.
type HeldStep = { from: number; to: number };

type CountStep<K> = { key: K; read: number; by: 1 | -1 };

// A read that still gives the count of the last press lags behind it.
const toShown = (read: number, step: HeldStep | undefined) =>
  step !== undefined && read === step.from ? step.to : read;

export function createCountSteps<K extends string | number>() {
  const steps = new BehaviorSubject<ReadonlyMap<K, HeldStep>>(new Map());

  // One emission for the whole list, and one for its undo, which a failed write
  // calls: it puts back each step it replaced while its own still stands.
  function step(changes: ReadonlyArray<CountStep<K>>): () => void {
    const replaced = steps.value;
    const stepped = new Map(
      changes.map(({ key, read, by }) => [
        key,
        {
          from: read,
          to: Math.max(0, toShown(read, replaced.get(key)) + by),
        },
      ]),
    );
    steps.next(new Map([...replaced, ...stepped]));

    return () => {
      const next = new Map(steps.value);
      stepped.forEach((own, key) => {
        if (next.get(key) !== own) return;

        const previous = replaced.get(key);
        if (previous === undefined) next.delete(key);
        else next.set(key, previous);
      });
      steps.next(next);
    };
  }

  const shownOf$: Observable<(key: K, read: number) => number> = steps.pipe(
    map((current) => (key, read) => toShown(read, current.get(key))),
  );

  function shown$(key: K, read$: Observable<number>): Observable<number> {
    return combineLatest([read$, shownOf$]).pipe(
      map(([read, shownOf]) => shownOf(key, read)),
      distinctUntilChanged(),
    );
  }

  function reset(): void {
    steps.next(new Map());
  }

  return { step, shownOf$, shown$, reset };
}
