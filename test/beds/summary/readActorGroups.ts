import { openMenuByClick } from '#test/beds/menus/openMenuByClick.ts';
import { readMenuRows } from '#test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { screen, within } from '@testing-library/svelte';

// The rows under Actors in the People block's Department menu, whose trigger is named `trigger`.
export async function readActorGroups(
  trigger: string,
): Promise<ReadonlyArray<string | undefined>> {
  stubClientRects();
  await screen.findByRole('button', { name: trigger });
  const menu = await openMenuByClick(trigger, 'Department');

  return readMenuRows(
    'menuitemradio',
    within(menu).getByRole('group', { name: 'Actors' }),
  );
}
