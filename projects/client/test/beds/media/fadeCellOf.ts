import { fadeCells } from '$test/beds/media/fadeCells.ts';

// The watched-fade wrapper whose h3 reads `title`, trimmed; throws when there is none.
export function fadeCellOf(container: ParentNode, title: string): HTMLElement {
  const cell = fadeCells(container).find((found) =>
    found.querySelector('h3')?.textContent?.trim() === title
  );
  if (!cell) throw new Error(`No fade cell titled ${title}`);
  return cell;
}
