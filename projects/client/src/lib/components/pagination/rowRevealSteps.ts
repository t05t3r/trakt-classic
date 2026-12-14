import type { LoadMoreProps } from './_internal/LoadMoreProps.ts';
import type { RowReveal } from './RowReveal.ts';

type RowRevealStepsProps = {
  reveal: RowReveal;
  setRowCount: (count: number) => void;
};

// Steps from the rows the grid opened, which can be fewer than the count set.
export function rowRevealSteps(
  { reveal, setRowCount }: RowRevealStepsProps,
): Omit<LoadMoreProps, 'variant'> {
  return {
    showLess: reveal.showLess,
    showMore: reveal.showMore,
    onless: () => setRowCount(reveal.openRows - 1),
    onmore: () => setRowCount(reveal.openRows + 1),
  };
}
