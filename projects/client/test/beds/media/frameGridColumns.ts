import { posterGridColumns } from './posterGridColumns.ts';

// A frame grid's column counts, from 1600 down to mobile; '' where none is set.
export function frameGridColumns(grid: HTMLElement): ReadonlyArray<string> {
  return [
    grid.style.getPropertyValue('--poster-grid-columns-desktop-xl'),
    ...posterGridColumns(grid),
  ];
}
