import { countButtons } from '#test/beds/buttons/countButtons.ts';

// What each count button under `root` shows of its number, in order: '' while blank.
export function countFigures(root: ParentNode): ReadonlyArray<string> {
  return countButtons(root).map(
    (button) => button.querySelector('.count-button-figure')?.textContent?.trim() ?? '',
  );
}
