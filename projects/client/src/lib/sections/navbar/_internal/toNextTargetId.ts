import { nextRowIndex } from '$lib/utils/events/nextRowIndex.ts';

type ToNextTargetIdParams = {
  key: string;
  highlighted: string | undefined;
  // Every id, in reading order.
  rows: ReadonlyArray<string>;
  // The ids of each section that shows as a column, two at most.
  columns: ReadonlyArray<ReadonlyArray<string>>;
};

function toNextRow(
  { key, highlighted, rows }: ToNextTargetIdParams,
): string | undefined {
  const next = nextRowIndex({
    key,
    index: rows.findIndex((id) => id === highlighted),
    count: rows.length,
  });

  return next === undefined ? undefined : rows.at(next);
}

function toOtherColumn(
  { highlighted, columns }: ToNextTargetIdParams,
): string | undefined {
  if (columns.length < 2 || highlighted === undefined) return undefined;

  const from = columns.findIndex((ids) => ids.includes(highlighted));
  if (from < 0) return undefined;

  const other = columns.at(1 - from);
  const place = columns.at(from)?.indexOf(highlighted) ?? 0;

  return other?.at(Math.min(place, other.length - 1));
}

// The id the highlight moves to, or undefined where the key stays the field's.
export function toNextTargetId(
  params: ToNextTargetIdParams,
): string | undefined {
  switch (params.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      return toNextRow(params);
    case 'ArrowLeft':
    case 'ArrowRight':
      return toOtherColumn(params);
    default:
      return undefined;
  }
}
