import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';

// `from` is the count a List's read gave at a press, `to` the count shown after it.
type LikeCountStep = { from: number; to: number };

// Module state, so every stat of one List shows the same count.
const steps = new BehaviorSubject<ReadonlyMap<number, LikeCountStep>>(
  new Map(),
);

// A read that still gives the count of the last press lags behind it.
const toShown = (read: number, step: LikeCountStep | undefined) =>
  step !== undefined && read === step.from ? step.to : read;

function put(id: number, step: LikeCountStep | undefined): void {
  const next = new Map(steps.value);
  if (step === undefined) next.delete(id);
  else next.set(id, step);
  steps.next(next);
}

type StepParams = { id: number; read: number; by: 1 | -1 };

// Returns the undo of a failed write: it puts back the step it replaced while its own still stands.
function step({ id, read, by }: StepParams): () => void {
  const replaced = steps.value.get(id);
  const stepped = { from: read, to: toShown(read, replaced) + by };
  put(id, stepped);

  return () => {
    if (steps.value.get(id) === stepped) put(id, replaced);
  };
}

function shown$(id: number, read$: Observable<number>): Observable<number> {
  return combineLatest([read$, steps]).pipe(
    map(([read, current]) => toShown(read, current.get(id))),
    distinctUntilChanged(),
  );
}

function reset(): void {
  steps.next(new Map());
}

export const listLikeCounts = { step, shown$, reset };
