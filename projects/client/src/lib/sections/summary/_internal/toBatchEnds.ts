// A batch is as few whole rows as hold this many people.
const BATCH_PEOPLE = 63;

type BatchEndsParams = {
  count: number;
  columns: number;
};

export function toBatchEnds(
  { count, columns }: BatchEndsParams,
): ReadonlyArray<number> {
  const batch = Math.ceil(BATCH_PEOPLE / columns) * columns;

  return Array.from(
    { length: Math.ceil(count / batch) },
    (_, index) => Math.min((index + 1) * batch, count),
  );
}
