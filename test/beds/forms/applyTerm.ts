import { openDialogByClick } from '#test/beds/menus/openDialogByClick.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';

export async function applyTerm(label: string, term: string): Promise<void> {
  await openDialogByClick(/^Filter by/, label);
  const field = screen.getByRole('textbox', { name: 'Search terms' });
  await userEvent.clear(field);
  await userEvent.type(field, `${term}{Enter}`);
}
