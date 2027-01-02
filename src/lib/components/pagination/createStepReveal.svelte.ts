import { goto } from '$app/navigation';
import { page } from '$app/state';
import { queueNavigation } from '#lib/utils/navigation/queueNavigation.svelte.ts';
import type { LoadMoreSteps } from './_internal/LoadMoreSteps.ts';
import { rowRevealSteps } from './rowRevealSteps.ts';

type StepReveal = Readonly<{
  count: number;
  foot: LoadMoreSteps;
}>;

export function createStepReveal(
  // The item count at which each step ends.
  readEnds: () => ReadonlyArray<number>,
): StepReveal {
  const ends = $derived(readEnds());
  // Kept on the history entry, so Back finds the list as long as it was left.
  // A navigation that drops the entry's state sends the reveal back to its first step.
  const step = $derived(page.state.stepReveal?.step ?? 1);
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
        setRowCount: (count) => {
          const { href } = page.url;

          return queueNavigation(async () => {
            // A link pressed meanwhile has left the list.
            if (page.url.href !== href) return;

            await goto('', {
              shallow: true,
              replace: true,
              state: { ...page.state, stepReveal: { step: count } },
            });
          });
        },
      });
    },
  };
}
