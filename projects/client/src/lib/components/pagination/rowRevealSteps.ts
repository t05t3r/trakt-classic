import type { LoadMoreSteps } from './_internal/LoadMoreSteps.ts';
import type { RowReveal } from './RowReveal.ts';

type RowRevealStepsProps = {
  reveal: RowReveal;
  setRowCount: (count: number) => void;
};

// Steps from the rows the grid opened, which can be fewer than the count set.
export function rowRevealSteps(
  { reveal, setRowCount }: RowRevealStepsProps,
): LoadMoreSteps {
  return {
    showLess: reveal.showLess,
    showMore: reveal.showMore,
    onless: () => setRowCount(reveal.openRows - 1),
    onmore: () => setRowCount(reveal.openRows + 1),
  };
}
