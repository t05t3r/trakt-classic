import { POSTER_GRID_CELLS } from '$lib/components/media/POSTER_GRID_CELLS.ts';
import { firstTabbable } from '$lib/utils/focus/firstTabbable.ts';
import type { Attachment } from 'svelte/attachments';
import { createFlyoutRetention } from './createFlyoutRetention.ts';

export type CellRetentionOptions = {
  // The cells' selector, read at each update; a PosterGrid's cells when it gives none or an empty one.
  cellSelector?: () => string | undefined;
  // The element the cells sit in.
  body: () => HTMLElement | undefined;
  // Holds the focus when no cell can; the body when it gives none.
  fallback?: () => HTMLElement | undefined;
  // Read so that each change of it is an update the cells are kept across.
  update: () => unknown;
};

export function createCellRetention(
  { cellSelector, body, fallback, update }: CellRetentionOptions,
): Attachment<HTMLElement> {
  const selector = () => cellSelector?.() || POSTER_GRID_CELLS;

  // The cells as they stood before the update, so a cell that left keeps its place.
  let cells: ReadonlyArray<HTMLElement> = [];

  const cellOf = (control: HTMLElement) =>
    control.closest<HTMLElement>(selector()) ?? control;

  const isConnected = (cell: HTMLElement) => cell.isConnected;

  const neighbourOf = (index: number) =>
    cells.slice(index + 1).find(isConnected) ??
      cells.slice(0, index).filter(isConnected).at(-1);

  // A control that cannot take the focus leaves it to the retention's fallback.
  const focusOn = (
    control: HTMLElement | undefined,
    options?: FocusOptions,
  ) => {
    if (!control) return false;
    control.focus(options);
    return document.activeElement === control;
  };

  // A card that stays keeps the focus, on its first tabbable control; one that left
  // hands it to the next card, or the previous one at the end.
  const refocusCell = (
    { region, active }: { region: HTMLElement; active: Element | null },
  ) => {
    const index = cells.indexOf(region);
    if (index === -1) return false;
    // Focus moved elsewhere was moved on purpose.
    if (active !== document.body && !region.contains(active)) return false;

    // The page keeps its scroll, since the user may have scrolled on meanwhile.
    if (region.isConnected) {
      return focusOn(firstTabbable(region), { preventScroll: true });
    }

    const neighbour = neighbourOf(index);
    return focusOn(neighbour && firstTabbable(neighbour));
  };

  const retention = createFlyoutRetention({
    regionOf: cellOf,
    claim: refocusCell,
  });

  $effect.pre(() => {
    void update();
    const element = body();
    cells = element
      ? [...element.querySelectorAll<HTMLElement>(selector())]
      : [];
  });

  $effect(() => {
    void update();
    retention.settle(fallback?.() ?? body());
  });

  return retention.track;
}
