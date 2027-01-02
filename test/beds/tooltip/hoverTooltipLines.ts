import { tooltipOf } from '#test/beds/tooltip/tooltipOf.ts';
import { waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';

// The title line, then each detail line, of the tooltip that describes `described`.
export async function hoverTooltipLines(
  trigger: Element,
  described: Element = trigger,
): Promise<ReadonlyArray<string>> {
  await userEvent.hover(trigger);
  const tooltip = await waitFor(() => tooltipOf(described));

  return [...tooltip.querySelectorAll('p')]
    .flatMap((line) => (line.textContent ?? '').split('\n'));
}
