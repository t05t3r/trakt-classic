const STEP_ROWS = 50;

// From the row count at which each group ends, as no step splits a group; a flat list's rows are groups of one.
export function toStepEnds(
  groupEnds: ReadonlyArray<number>,
): ReadonlyArray<number> {
  const steps = groupEnds.reduce<ReadonlyArray<number>>(
    (reached, end) =>
      end - (reached.at(-1) ?? 0) >= STEP_ROWS ? [...reached, end] : reached,
    [],
  );
  const total = groupEnds.at(-1) ?? 0;

  return total > (steps.at(-1) ?? 0) ? [...steps, total] : steps;
}
