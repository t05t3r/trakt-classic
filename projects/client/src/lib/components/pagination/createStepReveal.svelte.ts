import { replaceState } from '$app/navigation';
import { page } from '$app/state';
import type { LoadMoreSteps } from './_internal/LoadMoreSteps.ts';
import { rowRevealSteps } from './rowRevealSteps.ts';

type StepRevealSource = Readonly<{
  // The item count at which each step ends.
  ends: ReadonlyArray<number>;
  // The reveal goes back to its first step when this changes.
  resetOn: string;
}>;

type StepReveal = Readonly<{
  count: number;
  foot: LoadMoreSteps;
}>;

export function createStepReveal(read: () => StepRevealSource): StepReveal {
  const { ends, resetOn } = $derived(read());
  // Kept on the history entry, so Back finds the list as long as it was left.
  const step = $derived.by(() => {
    const { stepReveal } = page.state;
    return stepReveal?.resetOn === resetOn ? stepReveal.step : 1;
  });
  // Fewer steps may be left than were opened.
  const open = $derived(Math.min(step, ends.length));

  return {
    get count() {
      return ends.at(open - 1) ?? 0;
    },
    get foot() {
      return rowRevealSteps({
        reveal: {
          openRows: open,
          showLess: open > 1,
          showMore: open < ends.length,
        },
        setRowCount: (count) =>
          replaceState('', {
            ...page.state,
            stepReveal: { step: count, resetOn },
          }),
      });
    },
  };
}
