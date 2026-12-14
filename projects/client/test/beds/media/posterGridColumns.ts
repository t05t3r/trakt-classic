const COLUMN_PROPERTIES = [
  '--poster-grid-columns-desktop',
  '--poster-grid-columns-tablet-lg',
  '--poster-grid-columns-tablet-sm',
  '--poster-grid-columns-mobile',
];

// A poster grid's column counts, desktop to mobile; '' where none is set.
export function posterGridColumns(grid: HTMLElement): ReadonlyArray<string> {
  return COLUMN_PROPERTIES.map((name) => grid.style.getPropertyValue(name));
}
