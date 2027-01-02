import type { RowRevealCellsProps } from './RowRevealCellsProps.ts';

export type RowRevealGridProps<T> = Omit<
  RowRevealCellsProps<T>,
  'reveal' | 'rowColumns' | 'trailing'
>;
