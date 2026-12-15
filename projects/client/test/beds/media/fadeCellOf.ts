import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { fadeCells } from '$test/beds/media/fadeCells.ts';

// The watched-fade wrapper whose h3 reads `title`, trimmed; throws when there is none.
export function fadeCellOf(container: ParentNode, title: string): HTMLElement {
  return assertDefined(
    fadeCells(container).find((found) =>
      found.querySelector('h3')?.textContent?.trim() === title
    ),
    `No fade cell titled ${title}`,
  );
}
