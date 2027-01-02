import { clamp } from '#lib/utils/number/clamp.ts';

export type PaginationSlot = Readonly<
  { key: string } & ({ kind: 'page'; page: number } | { kind: 'gap' })
>;

export type PaginationWindow = Readonly<{
  current: number;
  slots: ReadonlyArray<PaginationSlot>;
}>;

type PaginationWindowParams = Readonly<{
  current: number;
  count: number;
  reach: number;
  edges: number;
}>;

function shownPages({
  current,
  count,
  reach,
  edges,
}: PaginationWindowParams): ReadonlyArray<number> {
  const width = reach * 2 + 1;
  const start = clamp({
    value: current - reach,
    min: 1,
    max: Math.max(1, count - width + 1),
  });

  return Array.from({ length: count }, (_, index) => index + 1).filter(
    (page) => page <= edges || page > count - edges || (page >= start && page < start + width),
  );
}

function pageSlot(page: number): PaginationSlot {
  return { key: `page-${page}`, kind: 'page', page };
}

function slotsBetween({
  previous,
  page,
}: {
  previous: number | undefined;
  page: number;
}): ReadonlyArray<PaginationSlot> {
  if (previous === undefined) return [];

  const skipped = page - previous - 1;
  if (skipped === 0) return [];
  if (skipped === 1) return [pageSlot(previous + 1)];

  return [{ key: `gap-${previous}`, kind: 'gap' }];
}

export function paginationWindow({
  current,
  count,
  reach,
  edges,
}: PaginationWindowParams): PaginationWindow {
  const clamped = clamp({ value: current, min: 1, max: count });
  const pages = shownPages({ current: clamped, count, reach, edges });
  const slots = pages.flatMap((page, index) => [
    ...slotsBetween({
      previous: index === 0 ? undefined : pages.at(index - 1),
      page,
    }),
    pageSlot(page),
  ]);

  return { current: clamped, slots };
}
